const shelfList = document.getElementById('shelfList');
const list = getBookshelf().sort((a, b) => (b.updatedAt || b.addedAt || 0) - (a.updatedAt || a.addedAt || 0));

function renderShelf() {
  if (list.length === 0) {
    renderEmpty(shelfList, '书架空空如也，去首页添加几本吧');
    return;
  }
  shelfList.innerHTML = list.map(item => {
    const novel = getNovel(item.novelId);
    if (!novel) return '';
    const progress = getReadingProgress(item.novelId);
    const pct = formatPercent(progress.chapterIndex, novel.chapters.length, progress.progress || 0);
    return `
      <div class="shelf-card" data-id="${novel.id}">
        <div class="cover">
          <img src="${novel.cover}" alt="${novel.title}" onerror="this.style.display='none';this.parentNode.style.display='flex';this.parentNode.style.alignItems='center';this.parentNode.style.justifyContent='center';this.parentNode.style.fontWeight='700';this.parentNode.style.fontSize='12px';this.parentNode.style.padding='6px';this.parentNode.style.textAlign='center';this.parentNode.innerText='${novel.title}'">
        </div>
        <div class="info">
          <div class="title">${novel.title}</div>
          <div class="author">${novel.author} · ${novel.category}</div>
          <div class="last-read">${formatLastRead(novel.id)}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}"></div></div>
          <div class="actions">
            <button class="continue-btn" data-id="${novel.id}">继续阅读</button>
            <button class="remove-btn" data-id="${novel.id}">移除</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  shelfList.querySelectorAll('.shelf-card').forEach(card => {
    card.addEventListener('click', e => {
      if (!e.target.closest('button')) goToNovel(card.dataset.id);
    });
  });
  shelfList.querySelectorAll('.continue-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); const p = getReadingProgress(Number(btn.dataset.id)); goToReader(btn.dataset.id, p.chapterIndex); });
  });
  shelfList.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); removeFromBookshelf(Number(btn.dataset.id)); location.reload(); });
  });
}

renderShelf();
renderBottomNav('shelf');
