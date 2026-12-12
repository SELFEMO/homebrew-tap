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

function releaseBlock(release) {
  const rows = release.rows.map(row => `
    <div class="asset">
      <span>${row.os}</span><span>${row.cpu || '—'}</span>
      <span>${row.formats.join(' · ')}</span>
    </div>`).join('');
  const windows = release.rows.some(row => row.os === 'Windows');
  return `<div>
    <a class="release" href="${escape(release.url)}">GitHub Release · ${escape(release.tag)} ${icon('arrow')}</a>
    ${rows}
    ${windows ? `<a class="windows" href="${escape(release.url)}">${t('Get Windows installers on GitHub', '前往此版本的 GitHub 发布页获取 Windows 安装包')} ${icon('arrow')}</a>` : ''}
  </div>`;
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
    <div class="product">
      ${image}
      <div><h3>${title}</h3><span class="version">${versions || t('Unknown version', '版本未知')}</span></div>
    </div>
    ${app.platforms.length ? `<div class="platforms">
      ${t('Available on', '支持系统')}
      ${app.platforms.map(os => `<span>${escape(os)}</span>`).join('')}
    </div>` : ''}
    <p>${escape(app[lang] || '')}</p>
    <h4>${icon('terminal')} ${t('Install with Homebrew', '通过 Homebrew 安装')}</h4>
    ${installs || `<p>${t('Check the recipe for platform requirements.', '请查看配方中的平台要求。')}</p>`}
    <h4>${icon('box')} ${t('Release downloads', '发行版下载')}</h4>
    ${app.releases.map(releaseBlock).join('') || `<a class="release" href="${escape(app.source)}">${t('View source', '查看来源')}</a>`}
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
      <a href="${tap}/blob/main/${readme}#catalog">${t('View installation commands on GitHub', '在 GitHub 查看软件与安装命令')} ${icon('arrow')}</a>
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
