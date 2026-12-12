import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, software, totals } from './catalog.mjs';

const offline = process.argv.includes('--offline');
const desktopPlatforms = ['Windows', 'macOS', 'Linux'];
const products = {
  'SELFEMO/ClipAnchor': {
    platforms: desktopPlatforms,
    icon: 'clipanchor-icon.png',
    website: 'https://selfemo.github.io/ClipAnchor/',
    en: 'Pin text, images and files above other windows and find them again in your clipboard history.',
    zh: '将文本、图片和文件置顶于其他窗口之上，随时从剪贴板历史中找回。',
  },
  'SELFEMO/privacy_watermark_codec': {
    platforms: desktopPlatforms,
    icon: 'privacy-watermark-icon.png',
    website: 'https://selfemo.github.io/privacy_watermark_codec/',
    en: 'Embed and recover encrypted, invisible watermarks in photos and videos. Inspect changes locally.',
    zh: '在图片和视频中嵌入、提取加密隐形水印，并在本地检查内容变化。',
  },
};
const systems = { exe: 'Windows', msi: 'Windows', dmg: 'macOS', pkg: 'macOS', deb: 'Linux', rpm: 'Linux', appimage: 'Linux' };

function packages(assets) {
  const rows = [];
  for (const { name, state } of assets) {
    if (state !== 'uploaded') continue;
    const ext = name.match(/\.(exe|msi|dmg|pkg|deb|rpm|appimage)$/i)?.[1].toLowerCase();
    if (!ext) continue;
    const os = systems[ext];
    const arch = name.match(/(?:^|[-_.])(arm64|aarch64|x64|x86_64|amd64)(?=[-_.])/i)?.[1];
    const arm = /^(arm64|aarch64)$/i.test(arch);
    const cpu = !arch ? '' : os === 'macOS' ? (arm ? 'Apple Silicon' : 'Intel')
      : arm ? 'ARM64' : os === 'Windows' ? 'x64' : 'x86_64';
    const locale = name.match(/(?:^|[_.-])([a-z]{2}-[A-Z]{2})(?=[_.-])/)?.[1];
    const format = (ext === 'appimage' ? 'AppImage' : ext.toUpperCase()) + (locale ? ' (' + locale + ')' : '');
    let row = rows.find(item => item.os === os && item.cpu === cpu);
    if (!row) {
      row = { os, cpu, formats: [] };
      rows.push(row);
    }
    if (!row.formats.includes(format)) row.formats.push(format);
  }
  return rows;
}

const releases = new Map();
const apps = [];
for (const { title, group, zh } of software) {
  const { repo, homepage, desc, path } = group[0];
  const product = products[repo];
  const source = repo ? 'https://github.com/' + repo : 'https://github.com/SELFEMO/homebrew-tap/blob/main/' + path;
  const website = product?.website || (homepage?.startsWith('https://') && homepage !== source ? homepage : undefined);
  const installs = [];
  const downloads = new Set();
  for (const { platform, cpu, type, install, version, tag } of group) {
    if (install) installs.push({ os: platform, cpu, type, install, version });
    if (!repo || !tag) continue;
    const url = source + '/releases/tag/' + tag;
    if (!releases.has(url)) {
      const release = { tag, url, rows: [] };
      releases.set(url, release);
      console.log(url);
      if (!offline) {
        const api = 'https://api.github.com/repos/' + repo + '/releases/tags/' + tag;
        const headers = { Accept: 'application/vnd.github+json' };
        if (process.env.GITHUB_TOKEN) headers.Authorization = 'Bearer ' + process.env.GITHUB_TOKEN;
        try {
          const response = await fetch(api, { headers, signal: AbortSignal.timeout(15000) });
          if (!response.ok) throw new Error('HTTP ' + response.status);
          const data = await response.json();
          if (data.draft || data.prerelease || data.tag_name !== decodeURIComponent(tag)) throw new Error('Unexpected release');
          release.rows = packages(data.assets);
        } catch (error) {
          console.warn('Release assets unavailable for', url, error.message);
        }
      }
    }
    downloads.add(releases.get(url));
  }
  const supported = new Set(product?.platforms);
  for (const { os } of installs) supported.add(os);
  for (const release of downloads) {
    for (const { os } of release.rows) supported.add(os);
  }
  apps.push({
    title, source, website, icon: product?.icon, platforms: [...supported],
    guide: product ? source + '/blob/main/' : undefined,
    en: product?.en || desc, zh: product?.zh || zh || desc,
    versions: [...new Set(group.map(r => r.version).filter(Boolean))],
    installs, releases: [...downloads],
  });
}

writeFileSync(join(root, 'docs/catalog.js'), 'window.catalog = ' + JSON.stringify(apps, null, 2) + ';\n');
console.log(totals);
