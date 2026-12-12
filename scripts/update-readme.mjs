import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, recipes, software, totals } from './catalog.mjs';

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
  for (const { group, title: name, zh: translation } of software) {
    const first = group[0];
    const title = escapeText(name);
    const project = first.repo ? 'https://github.com/' + first.repo : first.path;
    let initial = true;
    for (const r of group) {
      const { platform: os, cpu, install } = r;
      const target = install ? 'install-' + r.type.toLowerCase() + '-' + r.token : '';
      const platform = [os || unknown, cpu || unknown].join(' · ');
      const version = r.version ? escapeText(r.version) : unknown;
      table.push(`| ${initial ? '[' + title + '](' + project + ')' : ''} | ${version} | ${target ? '[' + platform + '](#' + target + ')' : platform} | [${r.type}](${r.path}) |`);
      initial = false;
      if (!target) continue;
      const desc = (zh && translation) || r.desc || first.desc || unknown;
      const links = [`[${zh ? '项目' : 'Project'}](${project})`];
      if (r.homepage && r.homepage.replace(/\/$/, '') !== project) links.push(`[${zh ? '主页' : 'Homepage'}](${r.homepage})`);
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
