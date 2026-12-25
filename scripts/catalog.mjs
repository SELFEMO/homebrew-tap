import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const systems = { macos: 'macOS', linux: 'Linux' };

function cpuName(os, arch) {
  if (os === 'macOS') return arch === 'arm64' ? 'Apple Silicon' : 'Intel';
  if (arch === 'arm64') return 'ARM64';
  return os === 'Windows' ? 'x64' : 'x86_64';
}

function readRecipe(path, type) {
  const token = basename(path, '.rb');
  const blocks = new Map();
  const common = readFileSync(join(root, path), 'utf8')
    .replace(/\r\n/g, '\n')
    .split(/^  (?:def |zap |postflight|preflight|bottle do|resource |livecheck do)/m)[0]
    .replace(/,\s*\n\s*(?=(?:arm|intel|arm64_linux|x86_64_linux):)/g, ', ')
    .replace(/^  on_(macos|linux|arm|intel) do\n([\s\S]*?)^  end$/gm, (_, scope, body) => {
      blocks.set(scope, body.replace(/^  /gm, ''));
      return '';
    });
  const field = (key, source = common) => source.match(new RegExp('^  ' + key + '\\s+([\'"])(.+?)\\1\\s*(?:#.*)?$', 'm'))?.[2];
  const valueFor = (line, key) => line?.match(new RegExp('\\b' + key + ':\\s*["\']([^"\']+)["\']'))?.[1];
  const byArch = blocks.has('arm') || blocks.has('intel');
  const revision = common.match(/^  revision (\d+)$/m)?.[1];
  const install = 'brew install --' + type.toLowerCase() + ' selfemo/tap/' + token;
  const installs = [];
  let repo;

  if (type === 'Cask' && common.match(/^cask ["']([^"']+)["'] do$/m)?.[1] !== token) {
    throw new Error(path + ': Cask token must match the filename');
  }
  for (const [system, os] of Object.entries(systems)) {
    if (!blocks.has(system) && !new RegExp('^  depends_on :' + system + '$', 'm').test(common)) continue;
    const source = (blocks.get(system) || '') + '\n' + common;
    const required = source.match(/^  depends_on arch:\s*(.+)$/m)?.[1];
    const hashes = source.match(/^  sha256 (.+)$/m)?.[1];
    const variants = source.match(/^  arch (.+)$/m)?.[1];
    const targets = [];
    for (const [arch, key] of [['arm64', 'arm'], ['x86_64', 'intel']]) {
      if (byArch && !blocks.has(key)) continue;
      if (required && !required.includes(':' + arch) && !required.includes(':' + key)) continue;
      const spec = byArch ? blocks.get(key) + '\n' + source : source;
      const checksumKey = system === 'linux' ? arch + '_linux' : key;
      const sha256 = byArch || required ? field('sha256', spec) : valueFor(hashes, checksumKey);
      if (!sha256 && !byArch && !required) continue;
      const version = field('version', spec);
      if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(path + ': expected a stable version for ' + os + ' ' + arch);
      const tag = 'release-v' + version;
      const url = field('url', spec)?.replaceAll('#{version}', version);
      const match = url?.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/releases\/download\/([^/]+)\/([^/]+)$/);
      if (!match || match[2] !== tag || (repo && repo !== match[1])) {
        throw new Error(path + ': expected a GitHub release URL for ' + os + ' ' + arch + ' ' + tag);
      }
      repo = match[1];
      const value = valueFor(variants, key);
      const asset = value ? url.replaceAll('#{arch}', value) : url;
      if (!/^[0-9a-f]{64}$/.test(sha256) || asset.includes('#{')) {
        throw new Error(path + ': invalid asset or SHA-256 for ' + os + ' ' + arch);
      }
      targets.push({ arch, cpu: cpuName(os, arch), asset, sha256, tag, version: revision ? version + '_' + revision : version });
    }
    if (!targets.length) throw new Error(path + ': no explicit architecture and SHA-256 for ' + os);
    installs.push({ os, targets, install, type });
  }
  if (!installs.length) throw new Error(path + ': no supported system declaration');
  return { token, path, repo, name: field('name'), homepage: field('homepage'), desc: field('desc'), installs };
}

const groups = new Map();
for (const [dir, type] of [['Casks', 'Cask'], ['Formula', 'Formula']]) {
  const base = join(root, dir);
  if (!existsSync(base)) continue;
  for (const file of readdirSync(base, { recursive: true }).sort()) {
    if (!file.endsWith('.rb')) continue;
    const recipe = readRecipe(dir + '/' + file.replaceAll('\\', '/'), type);
    const key = recipe.token + '/' + recipe.repo.toLowerCase();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(recipe);
  }
}

const software = [...groups.keys()].sort().map(key => {
  const group = groups.get(key);
  const first = group[0];
  const repoName = first.repo.split('/')[1];
  const title = first.name || (repoName.toLowerCase() === first.token ? repoName : first.token);
  return { title, group };
});

export { root, software, cpuName };
