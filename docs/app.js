const tap = 'https://github.com/SELFEMO/homebrew-tap';
const $ = selector => document.querySelector(selector);
const params = new URL(location.href);
const languages = ['en', 'zh'];
const themes = ['system', 'light', 'dark'];
let preferences;
try {
  preferences = window.localStorage;
} catch {
  // Preferences can be blocked for local files.
}
const browserLanguage = navigator.languages?.[0] || navigator.language;
let lang = [params.searchParams.get('lang'), preferences?.getItem('selfemo-lang'), browserLanguage]
  .map(value => value?.toLowerCase().split(/[-_]/)[0])
  .find(value => languages.includes(value)) || 'en';
let theme = preferences?.getItem('selfemo-theme');
if (!themes.includes(theme)) theme = 'system';
let filter = 'All';
const t = (en, zh) => lang === 'zh' ? zh : en;
const wiki = page => tap + '/wiki/' + page + t('', '-zh-CN');
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

function remember(key, value) {
  try {
    preferences?.setItem('selfemo-' + key, value);
  } catch {
    // Keep the current choice for this visit when storage is read-only.
  }
}

const waves = $('#waves');
for (let i = 0; i < 76; i++) {
  const u = i / 75;
  const y = 315 + Math.sin(u * Math.PI) * 72;
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', `M0 ${y} C260 ${y + 110 - u * 370} 315 ${y - 90 + u * 150} 475 ${255 - u * 68} S670 ${-65 + u * 530} 920 ${125 + u * 185}`);
  path.setAttribute('opacity', .29 + .47 * Math.pow(Math.cos(u * Math.PI * 2), 4));
  path.setAttribute('stroke-width', i % 10 === 0 ? 1.45 : .8);
  waves.append(path);
}

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  const labels = { system: t('System', '跟随系统'), light: t('Light', '浅色'), dark: t('Dark', '深色') };
  const next = themes[(themes.indexOf(theme) + 1) % themes.length];
  const button = $('#theme');
  button.innerHTML = icon(theme);
  button.title = labels[theme] + ' · ' + t('Switch to ', '切换到') + labels[next];
  button.setAttribute('aria-label', button.title);
}

const platformIcons = {
  Windows: '<path d="M2 3.8 10.5 2.6V11H2zm10.2-1.4L22 1v10h-9.8zM2 12.6h8.5V21L2 19.8zm10.2 0H22V23l-9.8-1.5z"/>',
  macOS: '<path d="M17 1c.2 2.8-2.2 5.3-4.8 5.3C12 3.8 14.1 1.4 17 1Zm3.9 7.6c-4.2 2.5-3.3 8 .8 9.4-1.2 2.7-3.1 5.4-5.1 5-1.6-.3-2.9-1.7-5.7-.5-2.6 1.1-3.5.4-5.2-1.9C.3 13.1 3.5 6.5 8.4 6.5c1.9 0 3.1 1.3 4.4 1 2.3-.6 5.2-2.7 8.1 1.1Z"/>',
  Linux: '<path d="M12 1c-3 0-4 2.4-4 5.8C8 11 2 14 4 18l-2 3 6 2 2-1h4l2 1 6-2-2-3c2-4-4-7-4-11.2C16 3.4 15 1 12 1Zm-2 4a1 1.6 0 1 1 0 3.2A1 1.6 0 1 1 10 5Zm4 0a1 1.6 0 1 1 0 3.2A1 1.6 0 1 1 14 5Zm-2 3 3 1-3 2-3-2Zm-3 3 3 1.5 3-1.5c1 2 3 5 2 7l-2 2H9l-2-2c-1-2 1-5 2-7Z" fill-rule="evenodd"/>',
};

function releaseBlock(release) {
  const groups = [];
  const locales = new Set();
  for (const { os, cpu, formats } of release.rows) {
    const types = formats.map(format => {
      const msi = format.match(/^MSI \(([^)]+)\)$/);
      if (!msi) return format;
      locales.add(msi[1]);
      return 'MSI';
    });
    const labels = [...new Set(types)].sort();
    const key = os + ':' + [...formats].sort().join(',');
    const row = groups.find(item => item.key === key);
    if (row) row.cpus.push(cpu);
    else groups.push({ key, os, cpus: [cpu], labels });
  }
  const order = Object.keys(platformIcons);
  groups.sort((a, b) => order.indexOf(a.os) - order.indexOf(b.os));
  const rows = groups.map(({ os, cpus, labels }) => `
    <tr>
      <th scope="row"><svg aria-hidden="true" viewBox="0 0 24 24">${platformIcons[os]}</svg>${escape(os)}</th>
      <td>${cpus.map(cpu => escape(cpu || '—')).join(' / ')}</td>
      <td>${labels.map(label => `<span>${escape(label)}</span>`).join('')}</td>
    </tr>`).join('');
  const languages = [...locales].map(locale => {
    if (locale === 'en-US') return t('English', '英文');
    if (locale === 'zh-CN') return t('Simplified Chinese', '简体中文');
    return escape(locale);
  });
  return `<section class="release">
    <h4>${icon('box')} ${t('Release downloads', '发行版下载')}
      <small>${escape(release.tag.replace(/^release-v/, 'v'))}</small>
    </h4>
    ${rows ? `<table>
      <thead><tr><th>${t('System', '操作系统')}</th><th>${t('Architecture', '处理器架构')}</th><th>${t('Format', '安装格式')}</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>` : ''}
    ${languages.length ? `<p>Windows MSI · ${languages.join(t(' / ', '、'))}</p>` : ''}
    <a class="download" href="${escape(release.url)}">${t('Download on GitHub Releases', '前往 GitHub Releases 下载')} ${icon('arrow')}</a>
  </section>`;
}

function card(app) {
  const title = escape(app.title);
  const site = app.website && new URL(app.website);
  if (site?.hostname === 'selfemo.github.io') site.searchParams.set('lang', lang);
  const image = app.icon ? `<img width="72" height="72" alt="" src="./assets/${app.icon}">`
    : `<span class="initial" aria-hidden="true">${escape(app.title[0])}</span>`;
  const versions = app.versions.map(v => 'v' + escape(v)).join(' / ');
  const installs = app.installs.map(item => `
    <div class="meta">
      <strong>${item.os} · ${item.cpu}</strong>
      <span>${item.type}${app.versions.length > 1 && item.version ? ' · v' + escape(item.version) : ''}</span>
    </div>
    <div class="command">
      <code tabindex="0">${escape(item.install)}</code>
      <button aria-label="${t('Copy command for', '复制安装命令')} ${title} ${item.os}" title="${t('Copy command', '复制命令')}">${icon('copy')}</button>
    </div>`).join('');
  const docs = app.guide ? app.guide + t('README.md', 'README.zh-CN.md') : wiki('Getting-Started');
  return `<article>
    <div class="overview">
      <div class="product">
        ${image}
        <div><h3>${title}</h3><span class="version">${versions || t('Unknown version', '版本未知')}</span></div>
      </div>
      ${app.platforms.length ? `<div class="platforms">
        ${t('Available on', '支持系统')}
        ${app.platforms.map(os => `<span>${escape(os)}</span>`).join('')}
      </div>` : ''}
      <p>${escape(app[lang] || '')}</p>
    </div>
    <div class="brew">
      <h4>${icon('terminal')} ${t('Install with Homebrew', '通过 Homebrew 安装')}</h4>
      ${installs || `<p>${t('Check the recipe for platform requirements.', '请查看配方中的平台要求。')}</p>`}
    </div>
    <div class="downloads">
      ${app.releases.map(releaseBlock).join('') || `<a class="release" href="${escape(app.source)}">${t('View source', '查看来源')}</a>`}
    </div>
    <div class="links">
      ${site ? `<a href="${escape(site.href)}">${t('Website', '产品官网')} ${icon('arrow')}</a>` : ''}
      <a href="${escape(app.source)}">GitHub ${icon('arrow')}</a>
      <a href="${escape(docs)}">${t('User guide', '使用文档')} ${icon('book')}</a>
    </div>
  </article>`;
}

function renderCards() {
  if (!Array.isArray(window.catalog)) {
    $('#filters').hidden = true;
    const readme = t('README.md', 'README.zh-CN.md');
    $('#cards').innerHTML = `<p class="catalog-error">
      ${t('The software catalog could not load.', '软件目录加载失败。')}
      <a href="${tap}/blob/main/${readme}#start">${t('Read the installation guide on GitHub', '在 GitHub 查看安装指南')} ${icon('arrow')}</a>
    </p>`;
    return;
  }
  const apps = window.catalog.filter(app => {
    if (filter === 'All') return true;
    if (filter === 'Homebrew') return app.installs.length > 0;
    return app.platforms.includes(filter);
  });
  $('#cards').innerHTML = apps.map(card).join('') ||
    `<p>${t('No confirmed packages for this selection.', '当前筛选条件下暂无已确认的安装包。')}</p>`;
}

const localized = document.querySelectorAll('[data-zh]');
for (const node of localized) node.dataset.en = node.textContent;

function render() {
  document.documentElement.lang = t('en', 'zh-CN');
  document.title = t('SELFEMO Software', 'SELFEMO 软件展厅');
  for (const node of localized) node.textContent = node.dataset[lang];
  for (const link of document.querySelectorAll('[data-wiki]')) link.href = wiki(link.dataset.wiki);
  $('meta[name="description"]').content = $('.hero p').textContent;
  $('#filters').setAttribute('aria-label', t('Filter software', '筛选软件'));
  applyTheme();
  renderCards();
}

$('#language').onclick = () => {
  const position = window.scrollY;
  lang = t('zh', 'en');
  remember('lang', lang);
  params.searchParams.set('lang', lang);
  if (location.protocol !== 'file:') history.replaceState(null, '', params);
  render();
  window.scrollTo({ top: position, behavior: 'instant' });
};
$('#theme').onclick = () => {
  theme = themes[(themes.indexOf(theme) + 1) % themes.length];
  remember('theme', theme);
  applyTheme();
};
$('#filters').onclick = event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  filter = selected.dataset.filter;
  for (const button of $('#filters').children) button.setAttribute('aria-pressed', button === selected);
  renderCards();
};
$('#cards').onclick = async event => {
  const button = event.target.closest('.command button');
  if (!button) return;
  const code = button.previousElementSibling;
  try {
    await navigator.clipboard.writeText(code.textContent);
    button.innerHTML = icon('check') + t('Copied', '已复制');
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = t('Copy manually', '请手动复制');
  }
  setTimeout(() => { button.innerHTML = icon('copy'); }, 2000);
};
render();
