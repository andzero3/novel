const novelId = Number(getQueryParam('id')) || 1;
const novel = getNovel(novelId);
if (!novel) {
  document.body.innerHTML = '<div class="container empty-state" style="padding-top:80px">小说不存在</div>';
  throw new Error('novel not found');
}

let chapterIndex = Number(getQueryParam('chapter')) || getReadingProgress(novelId).chapterIndex || 0;
chapterIndex = Math.max(0, Math.min(chapterIndex, novel.chapters.length - 1));

const chapter = novel.chapters[chapterIndex];
const contentEl = document.getElementById('content');
const articleTitle = document.getElementById('articleTitle');
const articleBody = document.getElementById('articleBody');
const chapterTitle = document.getElementById('chapterTitle');
const topbar = document.getElementById('topbar');
const toolbar = document.getElementById('toolbar');
const settingsPanel = document.getElementById('settingsPanel');
const brightnessOverlay = document.getElementById('brightnessOverlay');
const fontSizeInput = document.getElementById('fontSize');
const fontSizeVal = document.getElementById('fontSizeVal');
const brightnessInput = document.getElementById('brightness');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const tocBtn = document.getElementById('tocBtn');
const settingsBtn = document.getElementById('settingsBtn');
const fontSmall = document.getElementById('fontSmall');
const fontLarge = document.getElementById('fontLarge');
const themeDots = document.querySelectorAll('.theme-dot');

let uiVisible = true;
let settingsOpen = false;

// 加载设置
let settings = Object.assign({ fontSize: 18, brightness: 0, theme: 'beige' }, getSettings());
function applySettings() {
  contentEl.style.fontSize = settings.fontSize + 'px';
  fontSizeInput.value = settings.fontSize;
  fontSizeVal.innerText = settings.fontSize + 'px';
  brightnessOverlay.style.background = 'rgba(0,0,0,' + (settings.brightness / 100) + ')';
  brightnessInput.value = settings.brightness;
  document.body.classList.remove('theme-beige', 'theme-white', 'theme-green', 'theme-dark');
  document.body.classList.add('theme-' + settings.theme);
  themeDots.forEach(d => d.classList.toggle('active', d.dataset.theme === settings.theme));
  setSettings(settings);
}
applySettings();

function renderChapter() {
  const ch = novel.chapters[chapterIndex];
  document.title = ch.title + ' - ' + novel.title;
  chapterTitle.innerText = ch.title;
  articleTitle.innerText = ch.title;
  articleBody.innerHTML = ch.content.split('\n').map(p => p.trim() ? `<p>${p.trim()}</p>` : '').join('');
  prevBtn.disabled = chapterIndex <= 0;
  nextBtn.disabled = chapterIndex >= novel.chapters.length - 1;
  prevBtn.style.opacity = prevBtn.disabled ? '0.4' : '1';
  nextBtn.style.opacity = nextBtn.disabled ? '0.4' : '1';
  window.scrollTo(0, 0);
  ensureBookshelfRecord();
}

function ensureBookshelfRecord() {
  if (!isInBookshelf(novelId)) addToBookshelf(novelId);
}

function saveProgress() {
  const totalH = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const ratio = totalH > 0 ? window.scrollY / totalH : 0;
  updateReadingProgress(novelId, chapterIndex, Math.min(1, Math.max(0, ratio)));
}

function switchChapter(delta) {
  const next = chapterIndex + delta;
  if (next >= 0 && next < novel.chapters.length) {
    chapterIndex = next;
    renderChapter();
  }
}

function toggleUI() {
  uiVisible = !uiVisible;
  topbar.classList.toggle('hidden', !uiVisible);
  toolbar.classList.toggle('hidden', !uiVisible);
}

function toggleSettings() {
  settingsOpen = !settingsOpen;
  settingsPanel.classList.toggle('open', settingsOpen);
}

// 事件绑定
contentEl.addEventListener('click', e => {
  if (e.target.tagName !== 'A' && e.target.tagName !== 'BUTTON') toggleUI();
});

prevBtn.addEventListener('click', () => switchChapter(-1));
nextBtn.addEventListener('click', () => switchChapter(1));
tocBtn.addEventListener('click', () => window.location.href = 'novel.html?id=' + novelId);
settingsBtn.addEventListener('click', toggleSettings);

fontSizeInput.addEventListener('input', () => {
  settings.fontSize = Number(fontSizeInput.value);
  applySettings();
});
fontSmall.addEventListener('click', () => { settings.fontSize = Math.max(14, settings.fontSize - 1); applySettings(); });
fontLarge.addEventListener('click', () => { settings.fontSize = Math.min(26, settings.fontSize + 1); applySettings(); });

brightnessInput.addEventListener('input', () => {
  settings.brightness = Number(brightnessInput.value);
  applySettings();
});

themeDots.forEach(dot => {
  dot.addEventListener('click', () => {
    settings.theme = dot.dataset.theme;
    applySettings();
  });
});

let scrollTimer;
window.addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(saveProgress, 300);
}, { passive: true });

window.addEventListener('beforeunload', saveProgress);

renderChapter();
