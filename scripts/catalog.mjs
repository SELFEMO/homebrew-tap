import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const translations = {
  clipanchor: '将剪贴板内容置顶，方便随时查看。',
  'privacy-watermark-codec': '在图片和视频中嵌入或提取加密水印。',
};

function readRecipe(path, type) {
  const ruby = readFileSync(join(root, path), 'utf8').split(/^\s*(?:def |postflight|preflight|zap |bottle do|resource |livecheck do)/m)[0];
  const token = ruby.match(/^\s*cask\s+["']([^"']+)["']\s+do/m)?.[1] || basename(path, '.rb');
  const field = key => ruby.match(new RegExp('^\\s*' + key + '\\s+(["\\x27])(.+?)\\1\\s*(?:#.*)?$', 'm'))?.[2];
  const homepage = field('homepage');
  const version = field('version');
  const parts = version?.split(',');
  const url = (field('url') || '').replace(/#\{version(?:\.csv\.(first|second))?\}/g, (expr, part) =>
    (part ? parts?.[part === 'first' ? 0 : 1] : version) ?? expr);
  const repo = [url, homepage].map(s => s?.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)(?:\/|$)/)?.[1]).find(Boolean);
  const revision = ruby.match(/^\s*revision\s+(\d+)/m)?.[1];
  const name = field('name') || ruby.match(/^class\s+(\w+)\s*<\s*Formula\b/m)?.[1];
  const conditional = /^\s*(?:on_(?!macos\b|linux\b)\w+\b|if |unless |case )/m.test(ruby);
  const os = new Set();
  const cpus = new Set();
  if (!conditional) {
    if (/^\s*on_macos do$/m.test(ruby)) os.add('macOS');
    if (/^\s*on_linux do$/m.test(ruby)) os.add('Linux');
    if (/^\s*depends_on\s+(?::macos\b|(?:maximum_)?macos:)/m.test(ruby)) os.add('macOS');
    if (/^\s*depends_on\s+:linux\b/m.test(ruby)) os.add('Linux');
    if (!os.size && type === 'Cask' && /[-_]macos[-_].*\.dmg$/i.test(url) && field('app')?.endsWith('.app')) os.add('macOS');
    const arch = ruby.match(/^\s*depends_on\s+arch:\s*(\[[^\]]+\]|:\w+)/m)?.[1];
    const declarations = ruby.replace(/,\s*\n\s*(?=(?:arm|intel):)/g, ', ');
    const variants = declarations.match(/^\s*arch\s+((?:arm|intel):.*)$/m)?.[1];
    if (arch) {
      if (/:arm64\b/.test(arch)) cpus.add('arm64');
      if (/:(?:intel|x86_64)\b/.test(arch)) cpus.add('x86_64');
    } else if (url.includes('#{arch}') && variants) {
      if (/\barm:\s*["'](?:arm64|aarch64)["']/.test(variants)) cpus.add('arm64');
      if (/\bintel:\s*["'](?:x64|x86_64|amd64)["']/.test(variants)) cpus.add('x86_64');
    }
  }
  let displayVersion;
  if (!conditional && version && !version.includes('#{')) {
    displayVersion = revision ? version + '_' + revision : version;
    if (parts.length === 2 && /^(pre-release|release)$/.test(parts[1]) && url.includes('/' + parts[1] + '-v' + parts[0] + '/')) {
      displayVersion = parts[0] + ' (' + parts[1] + ')';
    }
  }
  const tag = url.match(/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/download\/([^/#]+)\//)?.[1];
  const install = 'brew install ' + (type === 'Cask' && os.size === 1 ? '--cask ' : '') + 'selfemo/tap/' + token;
  const installs = cpus.size ? [...os].map(platform => ({
    os: platform, type, install, version: displayVersion,
    cpu: [...cpus].map(c => platform === 'macOS' ? (c === 'arm64' ? 'Apple Silicon' : 'Intel') : c).join(' / '),
  })) : [];
  return { tag, installs, token, path, type, name, homepage, repo, desc: field('desc'), os, cpus, version: displayVersion };
}

const recipes = [];
for (const [dir, type] of [['Casks', 'Cask'], ['Formula', 'Formula']]) {
  const base = join(root, dir);
  if (!existsSync(base)) continue;
  for (const file of readdirSync(base, { recursive: true }).sort()) {
    if (file.endsWith('.rb')) recipes.push(readRecipe(dir + '/' + file.replaceAll('\\', '/'), type));
  }
}
const groups = new Map();
for (const recipe of recipes) {
  const key = recipe.token + '/' + (recipe.repo || '').toLowerCase();
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(recipe);
}
const software = [...groups.keys()].sort().map(key => {
  const group = groups.get(key);
  const first = group[0];
  const repoName = first.repo?.split('/')[1];
  const title = repoName?.toLowerCase() === first.token ? repoName : first.name || first.token;
  const zh = Object.hasOwn(translations, first.token) ? translations[first.token] : undefined;
  return { title, zh, group };
});
for (const r of recipes) console.log(r.type, r.token, r.version, ...r.os, ...r.cpus);
const casks = recipes.filter(r => r.type === 'Cask').length;
const totals = { Software: groups.size, Casks: casks, Formulae: recipes.length - casks };

export { root, recipes, software, totals };
