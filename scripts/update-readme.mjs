import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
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
  const conditional = /^\s*(?:on_\w+\b|if |unless |case )/m.test(ruby);
  const os = new Set();
  const cpus = new Set();
  if (!conditional) {
    if (/^\s*depends_on\s+(?::macos\b|(?:maximum_)?macos:)/m.test(ruby)) os.add('macOS');
    if (/^\s*depends_on\s+:linux\b/m.test(ruby)) os.add('Linux');
    if (!os.size && type === 'Cask' && /[-_]macos[-_].*\.dmg$/i.test(url) && field('app')?.endsWith('.app')) os.add('macOS');
    const arch = ruby.match(/^\s*depends_on\s+arch:\s*(\[[^\]]+\]|:\w+)/m)?.[1];
    const declarations = ruby.replace(/,\s*\n\s*(?=(?:arm|intel):)/g, ', ');
    const variants = declarations.match(/^\s*arch\s+((?:arm|intel):.*)$/m)?.[1];
    const checksums = declarations.match(/^\s*sha256\s+((?:arm|intel):.*)$/m)?.[1];
    if (arch) {
      if (/:arm64\b/.test(arch)) cpus.add('arm64');
      if (/:(?:intel|x86_64)\b/.test(arch)) cpus.add('x86_64');
    } else if (url.includes('#{arch}') && variants && checksums) {
      if (/\barm:\s*["'](?:arm64|aarch64)["']/.test(variants) && /\barm:/.test(checksums)) cpus.add('arm64');
      if (/\bintel:\s*["'](?:x64|x86_64|amd64)["']/.test(variants) && /\bintel:/.test(checksums)) cpus.add('x86_64');
    }
  }
  let displayVersion;
  if (!conditional && version && !version.includes('#{')) {
    displayVersion = revision ? version + '_' + revision : version;
    if (parts.length === 2 && /^(pre-release|release)$/.test(parts[1]) && url.includes('/' + parts[1] + '-v' + parts[0] + '/')) {
      displayVersion = parts[0] + ' (' + parts[1] + ')';
    }
  }
  return { token, path, type, name, homepage, repo, desc: field('desc'), os, cpus, version: displayVersion };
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
const software = [...groups.keys()].sort().map(key => groups.get(key));
for (const r of recipes) console.log(r.type, r.token, r.version, ...r.os, ...r.cpus);
const casks = recipes.filter(r => r.type === 'Cask').length;
const totals = { Software: groups.size, Casks: casks, Formulae: recipes.length - casks };
const platforms = ['macOS', 'Linux'];
const escapeText = s => s.replace(/[\\`*_[\]<>|]/g, '\\$&');

function render(zh) {
  const unknown = zh ? '未识别' : 'Unknown';
  const badges = ['[![Homebrew](https://img.shields.io/badge/Homebrew-selfemo%2Ftap-805324?style=flat-square&logo=homebrew)](https://brew.sh/)'];
  for (const os of platforms) {
    if (recipes.some(r => r.os.has(os))) badges.push(`[![${os}](https://img.shields.io/badge/${os}-24465C?style=flat-square)](#${os.toLowerCase()})`);
  }
  for (const [label, count] of Object.entries(totals)) {
    badges.push(`[![${label} ${count}](https://img.shields.io/badge/${label}-${count}-087E78?style=flat-square)](#catalog)`);
  }
  const table = [zh ? '| 软件 | Homebrew 版本 | 平台与架构 | 类型 |' : '| Software | Tap version | Platform & CPU | Type |', '| --- | --- | --- | --- |'];
  const installs = { macOS: [], Linux: [] };
  for (const group of software) {
    const first = group[0];
    const repoName = first.repo?.split('/')[1];
    const title = escapeText(repoName?.toLowerCase() === first.token ? repoName : first.name || first.token);
    const project = first.repo ? 'https://github.com/' + first.repo : first.path;
    let initial = true;
    for (const r of group) {
      const os = r.os.size === 1 ? [...r.os][0] : undefined;
      const cpu = [...r.cpus].map(c => os === 'macOS' ? (c === 'arm64' ? 'Apple Silicon' : 'Intel') : c).join(' / ') || unknown;
      const target = os && r.cpus.size ? 'install-' + r.type.toLowerCase() + '-' + r.token : '';
      const platform = [os || unknown, cpu].join(' · ');
      const version = r.version ? escapeText(r.version) : unknown;
      table.push(`| ${initial ? '[' + title + '](' + project + ')' : ''} | ${version} | ${target ? '[' + platform + '](#' + target + ')' : platform} | [${r.type}](${r.path}) |`);
      initial = false;
      if (!target) continue;
      const desc = (zh && Object.hasOwn(translations, r.token) && translations[r.token]) || r.desc || first.desc || unknown;
      const links = [`[${zh ? '项目' : 'Project'}](${project})`];
      if (r.homepage && r.homepage.replace(/\/$/, '') !== project) links.push(`[${zh ? '主页' : 'Homepage'}](${r.homepage})`);
      const install = 'brew install ' + (r.type === 'Cask' ? '--cask ' : '') + 'selfemo/tap/' + r.token;
      const note = os === 'Linux' && r.repo === 'SELFEMO/ClipAnchor' && r.token === 'clipanchor'
        ? (zh ? '\n\n请先安装 GTK 3、WebKitGTK 4.1 和 Ayatana AppIndicator，再在桌面终端运行 `clipanchor`。'
          : '\n\nInstall GTK 3, WebKitGTK 4.1 and Ayatana AppIndicator, then run `clipanchor` in a desktop terminal.')
        : '';
      installs[os].push(`<a name="${target}"></a>\n\n### ${title}\n\n**${cpu}** · ${links.join(' · ')}\n\n${escapeText(desc)}\n\n` + '```sh\n' + install + '\n```' + note);
    }
  }
  const section = os => installs[os].join('\n\n') || (zh ? '暂时没有可确认兼容的 ' + os + ' 安装项。' : 'No confirmed installs for ' + os + ' yet.');
  return {
    'TAP-BADGES': badges.join(' '),
    'SOFTWARE-LIST': software.length ? table.join('\n') : (zh ? '尚未收录软件。首份配方发布后，目录会自动更新。' : 'The catalog will appear here when the first recipe is published.'),
    'MACOS-INSTALL': section('macOS'),
    'LINUX-INSTALL': section('Linux'),
  };
}

const documents = ['README.md', 'README.zh-CN.md'].map(file => {
  const path = join(root, file);
  const before = readFileSync(path, 'utf8');
  let after = before;
  for (const [id, content] of Object.entries(render(file !== 'README.md'))) {
    const start = `<!-- ${id}:START -->`;
    const end = `<!-- ${id}:END -->`;
    const a = after.indexOf(start);
    const b = after.indexOf(end);
    if (a < 0 || b < a || a !== after.lastIndexOf(start) || b !== after.lastIndexOf(end)) {
      throw new Error(file + ' invalid markers for ' + id);
    }
    after = after.slice(0, a + start.length) + '\n\n' + content + '\n\n' + after.slice(b);
  }
  return { path, before, after };
});
for (const { path, before, after } of documents) {
  if (before !== after) writeFileSync(path, after);
}
console.log(totals);
