const tap = 'https://github.com/SELFEMO/homebrew-tap';
const $ = selector => document.querySelector(selector);
const languages = ['en', 'zh'];
const themes = ['system', 'light', 'dark'];
let preferences;
try {
  preferences = window.localStorage;
} catch {
  // Preferences can be blocked for local files.
}
const browserLanguage = navigator.languages?.[0] || navigator.language;
let lang = [new URL(location.href).searchParams.get('lang'), preferences?.getItem('selfemo-lang'), browserLanguage]
  .map(value => value?.toLowerCase().split(/[-_]/)[0])
  .find(value => languages.includes(value)) || 'en';
let theme = preferences?.getItem('selfemo-theme');
if (!themes.includes(theme)) theme = 'system';
let filter = 'All';
const picker = $('#architecture');
const archMenu = $('#arch-options');
const archOptions = [...archMenu.children];
let selectedArch = archOptions[0];
let activeArch;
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

function releaseBlock(release, title) {
  const order = ['macOS', 'Linux', 'Windows'];
  const rows = release.rows.sort((a, b) => order.indexOf(a.os) - order.indexOf(b.os)).map(({ os, cpu, files }) => `
    <tr>
      <th scope="row"><svg aria-hidden="true" viewBox="0 0 24 24">${platformIcons[os]}</svg>${escape(os)}</th>
      <td>${escape(cpu)}</td>
      <td>${files.map(({ format, url }) => `<a href="${escape(url)}" aria-label="${title} · ${os} · ${cpu} · ${escape(format)}">${escape(format)} ${icon('down')}</a>`).join('')}</td>
    </tr>`).join('');
  return `<section class="release">
    <h4>${icon('box')} ${t('Release downloads', '发行版下载')}
      <a href="${escape(release.url)}">${escape(release.tag.replace(/^release-v/, 'v'))} ${icon('arrow')}</a>
    </h4>
    ${rows ? `<table>
      <thead><tr><th>${t('System', '系统')}</th><th>${t('Architecture', '架构')}</th><th>${t('Download', '安装包')}</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>` : `<a class="download" href="${escape(release.url)}">${t('View release on GitHub', '在 GitHub 查看发布版')} ${icon('arrow')}</a>`}
  </section>`;
}

function card(app, installs, releases) {
  const title = escape(app.title);
  const site = app.website && new URL(app.website);
  if (site?.hostname === 'selfemo.github.io') site.searchParams.set('lang', lang);
  const image = app.icon ? `<img width="72" height="72" alt="" src="./assets/${app.icon}">`
    : `<span class="initial" aria-hidden="true">${escape(app.title[0])}</span>`;
  const versions = new Set(installs.map(item => item.version));
  for (const release of releases) {
    if (!installs.some(item => item.tag === release.tag)) versions.add(release.tag.replace(/^release-v/, ''));
  }
  const commands = [...new Set(installs.map(item => item.install))].map(command => {
    const entries = installs.filter(item => item.install === command);
    const { type } = entries[0];
    const platforms = entries.map(({ os, cpus, version }) => {
      const label = os + ' · ' + cpus.map(c => c.cpu).join(' / ');
      return versions.size > 1 ? label + ' · v' + escape(version) : label;
    });
    return `<div class="meta">
      <strong>${platforms.join('<br>')}</strong>
      <span>${type}</span>
    </div>
    <div class="command">
      <code>${escape(command)}</code>
      <button aria-label="${t('Copy command for', '复制安装命令')} ${title} ${type}" title="${t('Copy command', '复制命令')}">${icon('copy')}</button>
    </div>`;
  }).join('');
  const docs = app.guide ? app.guide + t('README.md', 'README.zh-CN.md') : wiki('Getting-Started');
  return `<article>
    <div class="overview">
      <div class="product">
        ${image}
        <div><h3>${title}</h3><span class="version">${[...versions].map(v => 'v' + escape(v)).join(' / ')}</span></div>
      </div>
      <p>${escape(app[lang])}</p>
    </div>
    ${commands ? `<div class="brew">
      <h4>${icon('terminal')} ${t('Install with Homebrew', '通过 Homebrew 安装')}</h4>
      ${commands}
    </div>` : ''}
    ${releases.length ? `<div class="downloads">${releases.map(release => releaseBlock(release, title)).join('')}</div>` : ''}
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
  const brewOnly = $('#brew-only').checked;
  $('#offline-note').hidden = brewOnly || !window.catalog.some(app => app.releases.some(release => !release.rows.length));
  archOptions[1].textContent = filter === 'macOS' ? 'Apple Silicon' : 'ARM64';
  archOptions[2].textContent = filter === 'macOS' ? 'Intel' : filter === 'Windows' ? 'x64' : 'x86_64 (x64)';
  picker.firstElementChild.textContent = selectedArch.textContent;
  for (const option of archOptions) option.setAttribute('aria-selected', option === selectedArch);
  const arch = selectedArch.dataset.arch;
  const matchesSystem = os => filter === 'All' || os === filter;
  const matchesCPU = item => arch === 'all' || item.arch === arch;
  const cards = [];
  for (const app of window.catalog) {
    const installs = app.installs.filter(item => matchesSystem(item.os))
      .map(item => ({ ...item, cpus: item.cpus.filter(matchesCPU) }))
      .filter(item => item.cpus.length);
    const releases = [];
    if (!brewOnly) {
      for (const release of app.releases) {
        const rows = release.rows.filter(row => matchesSystem(row.os) && matchesCPU(row));
        if (rows.length || (!release.rows.length && installs.some(item => item.tag === release.tag))) {
          releases.push({ ...release, rows });
        }
      }
    }
    if (installs.length || releases.length) cards.push(card(app, installs, releases));
  }
  $('#count').textContent = cards.length;
  $('#cards').innerHTML = cards.join('') || `<div class="empty">
    <p>${brewOnly
      ? t('No Homebrew recipe matches this system and architecture.', '当前系统和架构没有对应的 Homebrew 配方。')
      : t('No packages match these filters.', '没有符合当前筛选条件的安装包。')}</p>
    <button id="reset">${t('Clear filters', '清除筛选')}</button>
  </div>`;
}

const localized = document.querySelectorAll('[data-zh]');
for (const node of localized) node.dataset.en = node.textContent;

function render() {
  document.documentElement.lang = t('en', 'zh-CN');
  document.title = t('SELFEMO Software · Homebrew Tap', 'SELFEMO 软件展厅 · Homebrew Tap');
  for (const node of localized) node.textContent = node.dataset[lang];
  for (const link of document.querySelectorAll('[data-wiki]')) link.href = wiki(link.dataset.wiki);
  $('meta[name="description"]').content = $('.hero p').textContent;
  $('#systems').setAttribute('aria-label', t('Operating system', '操作系统'));
  picker.setAttribute('aria-label', t('Processor architecture', '处理器架构'));
  applyTheme();
  renderCards();
}

$('#language').onclick = () => {
  const position = window.scrollY;
  lang = t('zh', 'en');
  remember('lang', lang);
  const params = new URL(location.href);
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
function highlightArch(option) {
  activeArch?.classList.remove('active');
  activeArch = option;
  archMenu.hidden = !option;
  picker.setAttribute('aria-expanded', Boolean(option));
  if (option) {
    option.classList.add('active');
    picker.setAttribute('aria-activedescendant', option.id);
    archMenu.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  } else {
    picker.removeAttribute('aria-activedescendant');
  }
}

function chooseArch(option) {
  selectedArch = option;
  highlightArch(null);
  picker.focus({ preventScroll: true });
  renderCards();
}

picker.onclick = () => {
  picker.focus({ preventScroll: true });
  highlightArch(activeArch ? null : selectedArch);
};
archMenu.onclick = event => {
  const option = event.target.closest('[role="option"]');
  if (option) chooseArch(option);
};
document.addEventListener('pointerdown', event => {
  if (activeArch && !picker.parentElement.contains(event.target)) highlightArch(null);
});
picker.onkeydown = event => {
  const { key } = event;
  if (key === 'Tab') {
    if (activeArch) chooseArch(activeArch);
    return;
  }
  if (key === 'Escape') {
    highlightArch(null);
    return;
  }
  if (activeArch && (key === 'Enter' || key === ' ')) {
    event.preventDefault();
    chooseArch(activeArch);
    return;
  }
  const current = archOptions.indexOf(activeArch || selectedArch);
  let next;
  if (key === 'ArrowDown') next = archOptions[current + 1] || archOptions[current];
  else if (key === 'ArrowUp') next = archOptions[current - 1] || archOptions[current];
  else if (key === 'Home') next = archOptions[0];
  else if (key === 'End') next = archOptions.at(-1);
  else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const ordered = archOptions.slice(current + 1).concat(archOptions.slice(0, current + 1));
    next = ordered.find(option => option.textContent.toLowerCase().startsWith(key.toLowerCase()));
  }
  if (next) {
    event.preventDefault();
    highlightArch(next);
  }
};
$('#brew-only').onchange = renderCards;
$('#systems').onclick = event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  filter = selected.dataset.filter;
  for (const button of $('#systems').children) button.setAttribute('aria-pressed', button === selected);
  renderCards();
};
$('#cards').onclick = async event => {
  if (event.target.id === 'reset') {
    selectedArch = archOptions[0];
    $('#brew-only').checked = false;
    const all = $('#systems button');
    all.click();
    all.focus();
    return;
  }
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
