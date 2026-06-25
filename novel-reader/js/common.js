const BS_KEY = 'novel_reader_bookshelf';
const READING_KEY = 'novel_reader_reading';
const SETTINGS_KEY = 'novel_reader_settings';
const USER_KEY = 'novel_reader_user';

function getBookshelf() { try { return JSON.parse(localStorage.getItem(BS_KEY)) || []; } catch (e) { return []; } }
function setBookshelf(list) { localStorage.setItem(BS_KEY, JSON.stringify(list)); }
function isInBookshelf(novelId) { return getBookshelf().some(item => item.novelId === novelId); }
function addToBookshelf(novelId) {
  const list = getBookshelf();
  if (!list.some(item => item.novelId === novelId)) {
    list.push({ novelId, addedAt: Date.now(), lastChapter: 0, progress: 0 });
    setBookshelf(list);
  }
}
function removeFromBookshelf(novelId) { setBookshelf(getBookshelf().filter(item => item.novelId !== novelId)); }
function updateReadingProgress(novelId, chapterIndex, progress) {
  let list = getBookshelf();
  const item = list.find(i => i.novelId === novelId);
  if (item) {
    item.lastChapter = chapterIndex; item.progress = progress; item.updatedAt = Date.now();
    setBookshelf(list);
  }
  localStorage.setItem(READING_KEY + '_' + novelId, JSON.stringify({ chapterIndex, progress, ts: Date.now() }));
}
function getReadingProgress(novelId) {
  try { const g = JSON.parse(localStorage.getItem(READING_KEY + '_' + novelId)); if (g) return g; } catch (e) {}
  const item = getBookshelf().find(i => i.novelId === novelId);
  return item ? { chapterIndex: item.lastChapter || 0, progress: item.progress || 0 } : { chapterIndex: 0, progress: 0 };
}
function getSettings() { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch (e) { return {}; } }
function setSettings(settings) { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
function getNovel(id) { return NOVELS.find(n => n.id === Number(id)); }
function searchNovels(keyword) { if (!keyword) return NOVELS; const k = keyword.toLowerCase(); return NOVELS.filter(n => n.title.toLowerCase().includes(k) || n.author.toLowerCase().includes(k)); }
function filterByCategory(category) { if (!category || category === '全部') return NOVELS; return NOVELS.filter(n => n.category === category); }
function formatPercent(chapterIndex, total, scrollRatio) { if (total <= 1) return '100%'; const ratio = ((chapterIndex + scrollRatio) / total) * 100; return Math.min(100, Math.max(0, Math.round(ratio))) + '%'; }
function formatLastRead(novelId) {
  const p = getReadingProgress(novelId); const novel = getNovel(novelId); if (!novel) return '未开始';
  const chapter = novel.chapters[p.chapterIndex] || novel.chapters[0]; return '读到：' + chapter.title;
}

function renderStars(rating) {
  return '★'.repeat(Math.floor(rating / 2)) + (rating % 2 >= 1 ? '☆' : '');
}

function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function getCurrentUser() {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY));
    if (user) return user;
  } catch (e) {}
  const params = new URLSearchParams(window.location.search);
  if (params.get('logged') === '1') {
    return { username: 'reader', nickname: '书友', viaUrl: true };
  }
  return null;
}

function setCurrentUser(user) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    return true;
  } catch (e) {
    console.error('无法保存登录状态', e);
    return false;
  }
}

function logout() {
  try { localStorage.removeItem(USER_KEY); } catch (e) {}
  try {
    window.location.href = 'index.html';
  } catch (e) {
    window.location.replace('index.html');
  }
  setTimeout(() => {
    if (window.location.pathname.split('/').pop() !== 'index.html') {
      window.location.href = 'index.html';
    }
  }, 100);
}

function login(username, password) {
  if (!username || !password) return false;
  if (username === 'reader' && password === '123456') {
    return setCurrentUser({ username, nickname: '书友', loginAt: Date.now() });
  }
  return false;
}

function requireLogin() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  if (['', '/', 'index.html', 'login.html'].includes(path)) return;
  if (!getCurrentUser()) {
    location.replace('index.html');
  }
}

function goToNovel(id) { window.location.href = 'novel.html?id=' + id; }
function goToReader(id, chapterIndex) { window.location.href = 'reader.html?id=' + id + '&chapter=' + chapterIndex; }

function renderBottomNav(active) {
  const user = getCurrentUser();
  const html = `
    <nav class="bottom-nav safe-bottom">
      <a href="home.html" class="${active === 'home' ? 'active' : ''}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        首页
      </a>
      <a href="bookshelf.html" class="${active === 'shelf' ? 'active' : ''}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
        书架
      </a>
      <a href="#" class="logout-link ${active === 'me' ? 'active' : ''}" title="退出登录">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        ${user ? user.nickname || user.username : '我'}
      </a>
    </nav>
  `;
  const div = document.createElement('div'); div.innerHTML = html.trim();
  document.body.appendChild(div.firstChild);
  const logoutLink = div.querySelector('.logout-link');
  if (logoutLink) {
    logoutLink.addEventListener('click', e => { e.preventDefault(); logout(); });
  }
}

function renderEmpty(parent, message) {
  parent.innerHTML = `
    <div class="empty-state">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
        <line x1="9" y1="9" x2="15" y2="9"></line>
        <line x1="9" y1="13" x2="15" y2="13"></line>
      </svg>
      <div>${message}</div>
    </div>`;
}

requireLogin();

window.logout = logout;
window.login = login;
window.getCurrentUser = getCurrentUser;
window.setCurrentUser = setCurrentUser;
