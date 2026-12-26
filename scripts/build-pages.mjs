import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, software, cpuName } from './catalog.mjs';

const offline = process.argv.includes('--offline');
const products = {
  'SELFEMO/ClipAnchor': {
    icon: 'clipanchor-icon.png',
    website: 'https://selfemo.github.io/ClipAnchor/',
    en: 'Pin text, images and files above other windows and find them again in your clipboard history.',
    zh: '将文本、图片和文件置顶于其他窗口之上，随时从剪贴板历史中找回。',
  },
  'SELFEMO/privacy_watermark_codec': {
    icon: 'privacy-watermark-icon.png',
    website: 'https://selfemo.github.io/privacy_watermark_codec/',
    en: 'Embed and recover encrypted, invisible watermarks in photos and videos. Inspect changes locally.',
    zh: '在图片和视频中嵌入、提取加密隐形水印，并在本地检查内容变化。',
  },
};
const systems = { exe: 'Windows', msi: 'Windows', dmg: 'macOS', pkg: 'macOS', deb: 'Linux', rpm: 'Linux', appimage: 'Linux' };

async function releaseRows(repo, tag, targets) {
  const api = 'https://api.github.com/repos/' + repo + '/releases/tags/' + tag;
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
  const response = await fetch(api, { headers, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(api + ': HTTP ' + response.status);
  const release = await response.json();
  if (release.draft || release.prerelease || release.tag_name !== tag) throw new Error(api + ': expected a stable release');

  const rows = [];
  const assets = new Map();
  for (const { name, state, digest, browser_download_url: url } of release.assets) {
    if (state !== 'uploaded') continue;
    const ext = name.match(/\.(exe|msi|dmg|pkg|deb|rpm|appimage)$/i)?.[1].toLowerCase();
    const cpu = name.match(/(?:^|[-_.])(arm64|aarch64|x64|x86_64|amd64)(?=[-_.])/i)?.[1];
    if (!ext || !cpu) continue;
    const os = systems[ext];
    const arch = /^(arm64|aarch64)$/i.test(cpu) ? 'arm64' : 'x86_64';
    const sha256 = digest?.match(/^sha256:([0-9a-f]{64})$/i)?.[1].toLowerCase();
    if (!sha256) throw new Error(repo + ' ' + tag + ': missing SHA-256 for ' + name);
    assets.set(url, { os, arch, sha256 });
    const locale = name.match(/(?:^|[_.-])([a-z]{2}-[A-Z]{2})(?=[_.-])/)?.[1];
    const format = (ext === 'appimage' ? 'AppImage' : ext.toUpperCase()) + (locale ? ' (' + locale + ')' : '');
    let row = rows.find(item => item.os === os && item.arch === arch);
    if (!row) {
      row = { os, arch, cpu: cpuName(os, arch), files: [] };
      rows.push(row);
    }
    row.files.push({ format, url });
  }
  for (const { path, os, arch, asset, sha256 } of targets) {
    const file = assets.get(asset);
    if (!file || file.os !== os || file.arch !== arch || file.sha256 !== sha256) {
      throw new Error(path + ': missing asset or platform/SHA-256 mismatch for ' + asset);
    }
  }
  return rows;
}

const apps = [];
const expected = [];
for (const { title, group } of software) {
  const { repo, homepage, desc } = group[0];
  const product = products[repo];
  const source = 'https://github.com/' + repo;
  const website = product?.website || (homepage?.startsWith('https://') && homepage !== source ? homepage : undefined);
  const installs = [];
  const byTag = new Map();
  for (const { path, installs: entries } of group) {
    for (const { os, targets, type, install } of entries) {
      for (const { arch, cpu, asset, sha256, tag, version } of targets) {
        if (!byTag.has(tag)) byTag.set(tag, []);
        byTag.get(tag).push({ path, os, arch, asset, sha256 });
        let entry = installs.find(item => item.os === os && item.install === install && item.tag === tag);
        if (!entry) {
          entry = { os, cpus: [], type, install, version, tag };
          installs.push(entry);
        }
        entry.cpus.push({ arch, cpu });
        console.log(title, version, os, cpu, install);
      }
      if (offline) {
        const platform = os + ' · ' + targets.map(item => item.cpu).join(' / ');
        expected.push('| [' + title + '](' + source + ') | ' + platform + ' | [' + type + '](./' + path + ') | `' + install + '` |');
      }
    }
  }
  const releases = [];
  for (const [tag, targets] of byTag) {
    const assets = offline ? [] : await releaseRows(repo, tag, targets);
    const rows = assets.filter(row => {
      const matching = installs.filter(item => item.os === row.os && item.cpus.some(c => c.arch === row.arch));
      return !matching.length || matching.some(item => item.tag === tag);
    });
    releases.push({ tag, url: source + '/releases/tag/' + tag, rows });
  }
  apps.push({
    title, source, website, icon: product?.icon,
    guide: product ? source + '/blob/main/' : undefined,
    en: product?.en || desc, zh: product?.zh || desc,
    installs, releases,
  });
}

if (offline) {
  const cells = row => row?.trim().replace(/^\||\|$/g, '').split('|');
  for (const file of ['README.md', 'README.zh-CN.md']) {
    const text = readFileSync(join(root, file), 'utf8');
    const table = text.match(/<!-- catalog:start -->([\s\S]*?)<!-- catalog:end -->/)?.[1];
    const [header, separator, ...actual] = table?.trim().split(/\r?\n/) || [];
    if (cells(header)?.length !== 4) {
      console.error(file + ' — catalog header must have four columns');
      process.exitCode = 1;
    }
    const dividers = cells(separator);
    if (dividers?.length !== 4 || !dividers.every(cell => /^\s*:?-+:?\s*$/.test(cell))) {
      console.error(file + ' — catalog separator must have four Markdown dividers');
      process.exitCode = 1;
    }
    for (let i = 0; i < Math.max(expected.length, actual.length); i++) {
      if (actual[i] === expected[i]) continue;
      console.error(file + ' — catalog row ' + (i + 1));
      if (actual[i]) console.error('- ' + actual[i]);
      if (expected[i]) console.error('+ ' + expected[i]);
      process.exitCode = 1;
    }
  }
  if (!process.exitCode) console.log('Both README catalogs match the recipes.');
}

writeFileSync(join(root, 'docs/catalog.js'), 'window.catalog = ' + JSON.stringify(apps, null, 2) + ';\n');
if (offline) console.log(apps.length, 'apps,', expected.length, 'Homebrew entries.');
else console.log(apps.length, 'apps.');
