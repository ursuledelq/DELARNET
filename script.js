// ---------- reading progress + ranks (saved in localStorage) ----------
const READ_KEY = 'delarnet-read';
const LIKED_KEY = 'delarnet-liked';
const readPosts = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(READ_KEY) || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch (e) { return new Set(); }
})();
const likedPosts = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(LIKED_KEY) || '[]');
    return new Set(Array.isArray(saved) ? saved : []);
  } catch (e) { return new Set(); }
})();
function saveRead() {
  try { localStorage.setItem(READ_KEY, JSON.stringify([...readPosts])); } catch (e) { /* storage blocked */ }
}
function saveLiked() {
  try { localStorage.setItem(LIKED_KEY, JSON.stringify([...likedPosts])); } catch (e) { /* storage blocked */ }
}

const RANKS = [
  { id: 'page', name: 'Page', at: 0 },
  { id: 'squire', name: 'Squire', at: 0.10 },
  { id: 'knight', name: 'Knight', at: 0.30 },
  { id: 'baron', name: 'Baron', at: 0.55 },
  { id: 'duke', name: 'Duke', at: 0.80 }
];

function installRankSprite() {
  if (document.getElementById('rankSymbols')) return;
  const sprite = document.createElement('div');
  sprite.id = 'rankSymbols';
  sprite.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <symbol id="rank-page" viewBox="0 0 32 32">
      <path d="M3 15 L5 3 L11 9 L16 1 L21 9 L27 3 L29 15 Z" fill="currentColor"/><circle cx="5" cy="3" r="2" fill="currentColor"/><circle cx="16" cy="1.6" r="2" fill="currentColor"/><circle cx="27" cy="3" r="2" fill="currentColor"/><path d="M4 15.2 H28" stroke="var(--cut,#030a05)" stroke-width="1.5"/><circle cx="16" cy="22" r="8" fill="currentColor"/><circle cx="12.6" cy="20.5" r="1.5" fill="var(--cut,#030a05)"/><circle cx="19.4" cy="20.5" r="1.5" fill="var(--cut,#030a05)"/><path d="M11.5 25 Q16 29 20.5 25" fill="none" stroke="var(--cut,#030a05)" stroke-width="1.6" stroke-linecap="round"/>
    </symbol>
    <symbol id="rank-squire" viewBox="0 0 32 32"><path d="M5 3 H27 V16 C27 23 22 27.5 16 30 C10 27.5 5 23 5 16 Z" fill="currentColor"/><path d="M16 3 V30 M5 13 H27" stroke="var(--cut,#030a05)" stroke-width="2"/><circle cx="16" cy="13" r="3.2" fill="var(--cut,#030a05)"/><circle cx="16" cy="13" r="1.3" fill="currentColor"/></symbol>
    <symbol id="rank-knight" viewBox="0 0 32 32"><path d="M16 1 L24 15 V24 H8 V15 Z" fill="currentColor"/><path d="M3 31 Q3 23 9 24 H23 Q29 23 29 31 Z" fill="currentColor"/><path d="M16 6 V24 M8.5 16 H23.5" stroke="var(--cut,#030a05)" stroke-width="1.8"/><rect x="11" y="11" width="10" height="4" fill="var(--cut,#030a05)"/><path d="M7 28 H9 M12 28 H14 M18 28 H20 M23 28 H25" stroke="var(--cut,#030a05)" stroke-width="1.4"/></symbol>
    <symbol id="rank-baron" viewBox="0 0 32 32"><path d="M4 30 V11 H8 V5 H12.5 V11 H14 V5 H18 V11 H19.5 V5 H24 V11 H28 V30 Z" fill="currentColor"/><path d="M12.5 30 V23 A3.5 3.5 0 0 1 19.5 23 V30 Z" fill="var(--cut,#030a05)"/><path d="M8 16 V20 M24 16 V20 M16 13 V16" stroke="var(--cut,#030a05)" stroke-width="2"/><path d="M4 26 H11 M21 26 H28" stroke="var(--cut,#030a05)" stroke-width="1.2"/></symbol>
    <symbol id="rank-duke" viewBox="0 0 32 32"><path d="M4 31 V22 Q4 14 16 14 Q28 14 28 22 V31 Z" fill="currentColor"/><path d="M6 12 V3 L11 7.5 L16 1.5 L21 7.5 L26 3 V12 Z" fill="currentColor"/><path d="M6 9.5 H26" stroke="var(--cut,#030a05)" stroke-width="1.4"/><ellipse cx="16" cy="21" rx="5.2" ry="6" fill="var(--cut,#030a05)"/><circle cx="13.7" cy="20" r="1.1" fill="currentColor"/><circle cx="18.3" cy="20" r="1.1" fill="currentColor"/><path d="M14 24.5 H18" stroke="currentColor" stroke-width="1.3"/><path d="M8 31 V26 M24 31 V26 M11 31 V28 M21 31 V28" stroke="var(--cut,#030a05)" stroke-width="1.2"/></symbol>
  </defs></svg>`;
  document.body.insertBefore(sprite, document.body.firstChild);
}

function installProgressStyles() {
  if (document.getElementById('progressStyles')) return;
  const style = document.createElement('style');
  style.id = 'progressStyles';
  style.textContent = `
    .rank-row{--cut:#030a05;display:flex;align-items:center;gap:10px;margin-top:10px;padding-top:10px;border-top:1px dashed var(--border)}
    .rank-icon{width:34px;height:34px;flex:0 0 auto;color:var(--green);filter:drop-shadow(0 0 4px rgba(57,255,106,.45))}
    .rank-text{min-width:0;flex:1}.rank-name{font-family:var(--font-gothic);font-size:22px;line-height:1;color:var(--green);text-shadow:0 0 8px rgba(57,255,106,.5)}
    .rank-next{margin-top:3px;font:600 10px/1.3 var(--font-mono);color:var(--ink-dim)}
    .rank-reset{width:22px;height:22px;padding:0;border:2px solid var(--border);background:linear-gradient(180deg,#12301a,#081a0e);color:var(--green);font:700 12px/1 var(--font-mono);cursor:pointer;align-self:flex-start}
    .rank-reset:hover{border-color:var(--border-hi);background:var(--stamp);color:#fff}
    .rank-ladder{--cut:#030a05;display:flex;justify-content:space-between;gap:4px;margin-top:10px}
    .ladder-step{flex:1;display:grid;place-items:center;height:32px;border:1px solid #0f3a1a;background:#020802;color:#1f5a2c}
    .ladder-step .rank-icon{width:22px;height:22px;color:inherit;filter:none}.ladder-step.done{color:var(--green-dim);border-color:var(--green-dark)}
    .ladder-step.current{color:var(--green);border:2px solid var(--border-hi);box-shadow:var(--glow)}
    .status-right{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.status-rank{--cut:#0b2412;display:inline-flex;align-items:center;gap:6px;padding:2px 8px;border:1px solid var(--border);background:#04100a;color:var(--green)}
    .status-rank .rank-icon{width:16px;height:16px;filter:none}.post.is-read .file-tab::after{content:" ✓ READ";color:var(--stamp);margin-left:6px}.post.is-read .title{opacity:.85}
    .toast{--cut:#0b2412;position:fixed;left:50%;bottom:24px;transform:translate(-50%,30px);z-index:1100;display:flex;align-items:center;gap:12px;padding:10px 16px;background:#07100a;color:var(--ink);border:2px solid var(--border-hi);box-shadow:0 0 24px rgba(57,255,106,.4),4px 5px 0 #000;font:600 13px var(--font-mono);opacity:0;pointer-events:none;transition:opacity .25s ease,transform .25s ease}
    .toast.show{opacity:1;transform:translate(-50%,0)}.toast .rank-icon{width:30px;height:30px}.toast strong{color:var(--gold)}
    .like[data-liked="true"] .like-label{color:var(--stamp);font-weight:700}.like[role="button"]{cursor:pointer}.like:focus-visible{outline:2px solid var(--border-hi)}
    @media(prefers-reduced-motion:reduce){.toast{transition:none}}
  `;
  document.head.appendChild(style);
}

function setupProgressUI() {
  installRankSprite();
  installProgressStyles();
  const meters = document.querySelectorAll('.side-body .meter');
  const signalMeter = meters[0];
  if (signalMeter && !document.getElementById('rankLadder')) {
    signalMeter.setAttribute('aria-label', 'Reading progress');
    signalMeter.innerHTML = `<div class="row"><span>Signal</span><span id="signalText">0%</span></div>
      <div class="bar" aria-hidden="true"><span id="signalBar" style="width:0%"></span></div>
      <div class="rank-row"><svg class="rank-icon" id="rankIcon" aria-hidden="true"><use href="#rank-page"/></svg>
        <div class="rank-text"><div class="rank-name" id="rankName">Page</div><div class="rank-next" id="rankNext"></div></div>
        <button class="rank-reset" id="rankReset" type="button" title="Reset reading progress" aria-label="Reset reading progress">↺</button>
      </div><div class="rank-ladder" id="rankLadder" aria-label="Ranks"></div>`;
  }
  const cacheMeter = meters[1];
  if (cacheMeter) {
    const cacheText = cacheMeter.querySelector('.row span:last-child');
    const cacheBar = cacheMeter.querySelector('.bar > span');
    if (cacheText) { cacheText.id = 'cacheText'; cacheText.textContent = '0 saved'; }
    if (cacheBar) { cacheBar.id = 'cacheBar'; cacheBar.style.width = '0%'; }
  }
  const statusBar = document.querySelector('.statusbar');
  if (statusBar) {
    const statusMessage = Array.from(statusBar.children).find(child => !child.classList.contains('status-left'));
    if (statusMessage && !statusBar.querySelector('.status-right')) {
      statusMessage.className = 'status-right';
      statusMessage.innerHTML = '<span class="status-rank" id="statusRank"></span><span>Sėkmės skaitant.</span>';
    }
  }
}

function rankSvg(id) {
  return `<svg class="rank-icon" aria-hidden="true"><use href="#rank-${id}"/></svg>`;
}
function readCount() {
  return postsData.filter(post => readPosts.has(post.id)).length;
}
function rankIndexFor(count) {
  const share = postsData.length ? count / postsData.length : 0;
  let idx = 0;
  RANKS.forEach((rank, index) => { if (share >= rank.at) idx = index; });
  return idx;
}

let currentCategory = 'All';
let currentPage = 1;
const postsPerPage = 7;
const searchInput = document.getElementById('search');
const postsContainer = document.getElementById('posts');
const resultsCountEl = document.getElementById('resultsCount');
const paginationInfo = document.getElementById('paginationInfo');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');

function getFilteredPosts() {
  const query = searchInput ? searchInput.value.toLowerCase() : '';
  return postsData.filter(post => {
    const matchesCategory =
      currentCategory === 'All' ? true :
      currentCategory === 'pasaulis' ? post.category !== 'Lietuva' :
      post.category === currentCategory;
    const matchesSearch = post.title.toLowerCase().includes(query) ||
      post.excerpt.toLowerCase().includes(query) ||
      post.tags.some(tag => tag.toLowerCase().includes(query));
    return matchesCategory && matchesSearch;
  });
}

function renderPosts() {
  if (!postsContainer) return;
  const filtered = getFilteredPosts();
  const totalPages = Math.max(1, Math.ceil(filtered.length / postsPerPage));
  if (currentPage > totalPages) currentPage = totalPages;
  const start = (currentPage - 1) * postsPerPage;
  const pagePosts = filtered.slice(start, start + postsPerPage);
  if (resultsCountEl) resultsCountEl.textContent = filtered.length;
  if (paginationInfo) paginationInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  if (prevPageBtn) prevPageBtn.disabled = currentPage === 1;
  if (nextPageBtn) nextPageBtn.disabled = currentPage === totalPages;

  postsContainer.innerHTML = pagePosts.map(post => `
    <article class="post${readPosts.has(post.id) ? ' is-read' : ''}" data-id="${post.id}">
      <div class="file-tab">FILE_${String(post.id).padStart(3, '0')} //</div>
      <div class="head">
        <div class="meta">
          <div class="title">${post.title}</div>
          <div class="sub"><span>By ${post.author}</span> • <span>${post.date}</span>
            ${post.tags.map(tag => `<span class="tag"><span class="dot"></span>${tag}</span>`).join('')}
          </div>
        </div>
        <div class="tools"><span class="tag tag-category">${post.category}</span></div>
      </div>
      <div class="body">
        <div class="preview" style="--thumb:url('${post.thumbnail}')"></div>
        <div class="excerpt">${post.excerpt}</div>
      </div>
      <div class="footer">
        <span class="readlink" onclick="openModal(${post.id})">⚔ Read Full Post</span>
        <span class="barcode" aria-hidden="true"></span>
        <div class="like" data-id="${post.id}" data-liked="${likedPosts.has(post.id)}" role="button" tabindex="0" aria-pressed="${likedPosts.has(post.id)}" aria-label="${likedPosts.has(post.id) ? 'Unlike' : 'Like'} post">
          <span class="heart"></span><span class="like-label">${likedPosts.has(post.id) ? 'Liked' : 'Like'}</span>
          <span class="importance" data-hot="${post.important ? 'true' : 'false'}" title="Svarbi Tema">🔥</span>
        </div>
      </div>
    </article>
  `).join('');
}

function showToast(html) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.innerHTML = html;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 4200);
}

function updateProgress() {
  const total = postsData.length;
  const count = readCount();
  const pct = total ? Math.round(count / total * 100) : 0;
  const idx = rankIndexFor(count);
  const rank = RANKS[idx];
  const next = RANKS[idx + 1];
  const signalText = document.getElementById('signalText');
  const signalBar = document.getElementById('signalBar');
  if (signalText) signalText.textContent = pct + '%';
  if (signalBar) signalBar.style.width = pct + '%';
  const rankIcon = document.getElementById('rankIcon');
  if (rankIcon) rankIcon.innerHTML = `<use href="#rank-${rank.id}"/>`;
  const rankName = document.getElementById('rankName');
  if (rankName) rankName.textContent = rank.name;
  const rankNext = document.getElementById('rankNext');
  if (rankNext) {
    if (next) {
      const needed = Math.max(1, Math.ceil(next.at * total) - count);
      rankNext.textContent = `${count}/${total} read · ${needed} more → ${next.name}`;
    } else rankNext.textContent = `${count}/${total} read · highest rank!`;
  }
  const ladder = document.getElementById('rankLadder');
  if (ladder) ladder.innerHTML = RANKS.map((item, index) =>
    `<span class="ladder-step${index === idx ? ' current' : index < idx ? ' done' : ''}" title="${item.name} (${Math.ceil(item.at * total)} posts)">${rankSvg(item.id)}</span>`
  ).join('');
  const statusRank = document.getElementById('statusRank');
  if (statusRank) statusRank.innerHTML = `${rankSvg(rank.id)}<span>${rank.name} · ${count}/${total}</span>`;
}

function updateCache() {
  const total = postsData.length;
  const count = postsData.filter(post => likedPosts.has(post.id)).length;
  const cacheText = document.getElementById('cacheText');
  const cacheBar = document.getElementById('cacheBar');
  if (cacheText) cacheText.textContent = count + ' saved';
  if (cacheBar) cacheBar.style.width = (count ? Math.max(6, total ? count / total * 100 : 0) : 0) + '%';
}

function markRead(id) {
  if (readPosts.has(id)) return;
  const before = rankIndexFor(readCount());
  readPosts.add(id);
  saveRead();
  const card = document.querySelector(`.post[data-id="${id}"]`);
  if (card) card.classList.add('is-read');
  updateProgress();
  const after = rankIndexFor(readCount());
  if (after > before) showToast(`${rankSvg(RANKS[after].id)}<span><strong>Rank up!</strong> You are now a ${RANKS[after].name}.</span>`);
}

setupProgressUI();

const chips = {
  'All': document.getElementById('chipAll'),
  'Lietuva': document.getElementById('chipDesign'),
  'pasaulis': document.getElementById('chipDev')
};
Object.keys(chips).forEach(category => {
  if (chips[category]) chips[category].addEventListener('click', () => {
    Object.keys(chips).forEach(key => chips[key] && chips[key].setAttribute('data-active', 'false'));
    chips[category].setAttribute('data-active', 'true');
    currentCategory = category;
    currentPage = 1;
    renderPosts();
  });
});
if (searchInput) searchInput.addEventListener('input', () => { currentPage = 1; renderPosts(); });
if (prevPageBtn) prevPageBtn.addEventListener('click', () => {
  if (currentPage > 1) { currentPage--; renderPosts(); }
});
if (nextPageBtn) nextPageBtn.addEventListener('click', () => {
  const totalPages = Math.max(1, Math.ceil(getFilteredPosts().length / postsPerPage));
  if (currentPage < totalPages) { currentPage++; renderPosts(); }
});

const modalBackdrop = document.getElementById('modalBackdrop');
window.openModal = function(id) {
  const post = postsData.find(item => item.id === id);
  if (!post) return;
  if (document.getElementById('modalTitle')) document.getElementById('modalTitle').textContent = post.title;
  if (document.getElementById('modalSub')) document.getElementById('modalSub').textContent = `By ${post.author} | ${post.date} | Category: ${post.category}`;
  if (document.getElementById('modalContent')) document.getElementById('modalContent').innerHTML = post.content;
  if (modalBackdrop) modalBackdrop.classList.add('show');
  markRead(id);
};
if (document.getElementById('btnCloseModal') && modalBackdrop) {
  document.getElementById('btnCloseModal').addEventListener('click', () => modalBackdrop.classList.remove('show'));
}
if (document.getElementById('btnAbout')) {
  document.getElementById('btnAbout').addEventListener('click', () => alert('DelarNet Blog v1.0 - Sukurta ruošiantis istorijos egzaminui!'));
}
if (document.getElementById('btnNewPost')) {
  document.getElementById('btnNewPost').addEventListener('click', () => alert('Sukurti naują įrašą galėsite prijungę tikrą TVS / Backend sistemą.'));
}
window.addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 'f' && searchInput && document.activeElement !== searchInput) { e.preventDefault(); searchInput.focus(); }
  if (e.key === 'Escape') {
    if (modalBackdrop && modalBackdrop.classList.contains('show')) modalBackdrop.classList.remove('show');
    else closeAuthorCard();
  }
});

renderPosts();
updateProgress();
updateCache();
if (postsContainer) {
  postsContainer.addEventListener('click', e => {
    const like = e.target.closest('.like[data-id]');
    if (!like) return;
    const id = Number(like.dataset.id);
    if (likedPosts.has(id)) likedPosts.delete(id); else likedPosts.add(id);
    saveLiked();
    like.dataset.liked = String(likedPosts.has(id));
    like.setAttribute('aria-pressed', String(likedPosts.has(id)));
    like.setAttribute('aria-label', `${likedPosts.has(id) ? 'Unlike' : 'Like'} post`);
    like.querySelector('.like-label').textContent = likedPosts.has(id) ? 'Liked' : 'Like';
    updateCache();
  });
  postsContainer.addEventListener('keydown', e => {
    const like = e.target.closest('.like[data-id]');
    if (like && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); like.click(); }
  });
}
const rankResetBtn = document.getElementById('rankReset');
if (rankResetBtn) rankResetBtn.addEventListener('click', () => {
  if (!confirm('Reset your reading progress and rank?')) return;
  readPosts.clear();
  saveRead();
  updateProgress();
  renderPosts();
});

const authorCard = document.getElementById('authorCard');
const acDrag = document.getElementById('acDrag');
const lastAuthorActivity = new Map();
const authorStatuses = new Map();
const statusOptions = [
  { key: 'online', label: 'Online' },
  { key: 'offline', label: 'Offline' },
  { key: 'away', label: 'Away' },
  { key: 'horny', label: 'Horny' }
];

// Statuses are assigned randomly on load and refreshed periodically.
// Styling is injected here so the page needs no extra stylesheet or HTML edits.
const authorStatusStyles = document.createElement('style');
authorStatusStyles.textContent = `
  .author-status{display:inline-flex;align-items:center;gap:5px;margin-top:3px;font:600 10px var(--font-mono);color:var(--paper-ink2)}
  .author-status-dot{width:7px;height:7px;display:inline-block;border:1px solid #11190b;background:#777;flex:0 0 auto}
  .author-status[data-status="online"] .author-status-dot{background:#1f9c40;box-shadow:0 0 5px rgba(31,156,64,.65)}
  .author-status[data-status="offline"] .author-status-dot{background:#777}
  .author-status[data-status="away"] .author-status-dot{background:#e6c65a}
  .author-status[data-status="horny"] .author-status-dot{background:#c8372d;box-shadow:0 0 5px rgba(200,55,45,.55)}
  .ac-profile-status{margin:0 0 6px}
`;
document.head.appendChild(authorStatusStyles);

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
function getRandomStatus(previousKey) {
  const choices = statusOptions.filter(status => status.key !== previousKey);
  return choices[Math.floor(Math.random() * choices.length)];
}
function setStatusBadge(badge, status) {
  if (!badge) return;
  badge.dataset.status = status.key;
  badge.setAttribute('aria-label', `Status: ${status.label}`);
  const label = badge.querySelector('.author-status-label');
  if (label) label.textContent = status.label;
}
function updateAuthorStatus(name) {
  const status = getRandomStatus(authorStatuses.get(name)?.key);
  authorStatuses.set(name, status);
  document.querySelectorAll(`.author-item[data-author="${CSS.escape(name)}"] .author-status`).forEach(badge => setStatusBadge(badge, status));
  const profileStatus = document.getElementById('acStatus');
  if (authorCard && !authorCard.hidden && document.getElementById('acName').textContent === name) setStatusBadge(profileStatus, status);
}
function initializeAuthorStatuses() {
  document.querySelectorAll('.author-item[data-author]').forEach(item => {
    const name = item.dataset.author;
    const authorText = item.querySelector('.author-text');
    if (!authorText) return;
    let badge = authorText.querySelector('.author-status');
    if (!badge) {
      badge = document.createElement('div');
      badge.className = 'author-status';
      badge.innerHTML = '<span class="author-status-dot" aria-hidden="true"></span><span class="author-status-label"></span>';
      authorText.appendChild(badge);
    }
    const status = getRandomStatus();
    authorStatuses.set(name, status);
    setStatusBadge(badge, status);
  });
}
initializeAuthorStatuses();
setInterval(() => { authorStatuses.forEach((_status, name) => updateAuthorStatus(name)); }, 20000);

function closeAuthorCard() {
  if (authorCard) authorCard.hidden = true;
}
function openAuthorCard(name, photoSrc, anchorEl) {
  const info = (typeof authorsData !== 'undefined' && authorsData[name]) || { role: '', bio: '', messages: [], recentPhoto: '', activity: [] };
  const authorPosts = postsData.filter(post => post.author === name).slice(0, 4);
  document.getElementById('acName').textContent = name;
  document.getElementById('acRole').textContent = info.role;
  document.getElementById('acBio').textContent = info.bio;
  document.getElementById('acPhoto').src = photoSrc;
  const recentPhoto = document.getElementById('acRecentPhoto');
  if (recentPhoto) { recentPhoto.src = info.recentPhoto || ''; recentPhoto.hidden = !info.recentPhoto; }
  document.getElementById('acMsgs').innerHTML = info.messages.map(message => `
    <div class="ac-msg"><span class="ac-from">${escapeHtml(message.from)}</span> <span class="ac-when">${escapeHtml(message.when)}</span><div>${escapeHtml(message.text)}</div></div>
  `).join('');
  document.getElementById('acPosts').innerHTML = authorPosts.length
    ? authorPosts.map(post => `<li><a href="#" data-post="${post.id}">⚔ ${escapeHtml(post.title)}</a></li>`).join('')
    : '<li class="ac-empty">(dar nėra įrašų)</li>';
  let profileStatus = document.getElementById('acStatus');
  if (!profileStatus) {
    profileStatus = document.createElement('div');
    profileStatus.id = 'acStatus';
    profileStatus.className = 'author-status ac-profile-status';
    profileStatus.innerHTML = '<span class="author-status-dot" aria-hidden="true"></span><span class="author-status-label"></span>';
    document.getElementById('acRole').insertAdjacentElement('afterend', profileStatus);
  }
  setStatusBadge(profileStatus, authorStatuses.get(name) || getRandomStatus());
  const acPosts = document.getElementById('acPosts');
  let activityHeading = document.getElementById('acActivityHeading');
  let activityBox = document.getElementById('acActivity');
  if (!activityHeading || !activityBox) {
    activityHeading = document.createElement('div');
    activityHeading.id = 'acActivityHeading';
    activityHeading.className = 'ac-section';
    activityHeading.textContent = 'Recent activity';
    activityBox = document.createElement('div');
    activityBox.id = 'acActivity';
    activityBox.className = 'ac-activity';
    acPosts.insertAdjacentElement('afterend', activityHeading);
    activityHeading.insertAdjacentElement('afterend', activityBox);
  }
  const activities = Array.isArray(info.activity) ? info.activity : [];
  if (activities.length) {
    const previousActivity = lastAuthorActivity.get(name);
    const choices = activities.length > 1 ? activities.filter(activity => activity !== previousActivity) : activities;
    const activity = choices[Math.floor(Math.random() * choices.length)];
    activityBox.textContent = activity;
    lastAuthorActivity.set(name, activity);
    activityHeading.hidden = false;
    activityBox.hidden = false;
  } else { activityHeading.hidden = true; activityBox.hidden = true; }
  const wasHidden = authorCard.hidden;
  authorCard.hidden = false;
  if (wasHidden) {
    const width = authorCard.offsetWidth;
    const height = authorCard.offsetHeight;
    const rect = anchorEl.getBoundingClientRect();
    let left = rect.right + 14;
    if (left + width > window.innerWidth - 8) left = Math.max(8, (window.innerWidth - width) / 2);
    const top = Math.min(Math.max(8, rect.top - 30), Math.max(8, window.innerHeight - height - 8));
    authorCard.style.left = left + 'px';
    authorCard.style.top = top + 'px';
  }
  authorCard.querySelector('.ac-body').scrollTop = 0;
}

document.querySelectorAll('.author-item[data-author]').forEach(item => {
  const open = () => {
    const img = item.querySelector('img');
    openAuthorCard(item.dataset.author, img ? img.src : '', item);
  };
  item.addEventListener('click', open);
  item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
});
if (authorCard) {
  document.getElementById('acClose').addEventListener('click', closeAuthorCard);
  document.getElementById('acPosts').addEventListener('click', e => {
    const link = e.target.closest('a[data-post]');
    if (!link) return;
    e.preventDefault();
    openModal(Number(link.dataset.post));
  });
  let dragging = false, offX = 0, offY = 0;
  acDrag.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    dragging = true;
    const rect = authorCard.getBoundingClientRect();
    offX = e.clientX - rect.left;
    offY = e.clientY - rect.top;
    acDrag.setPointerCapture(e.pointerId);
    authorCard.classList.add('dragging');
  });
  acDrag.addEventListener('pointermove', e => {
    if (!dragging) return;
    const maxX = window.innerWidth - authorCard.offsetWidth;
    const maxY = window.innerHeight - 40;
    authorCard.style.left = Math.min(Math.max(0, e.clientX - offX), Math.max(0, maxX)) + 'px';
    authorCard.style.top = Math.min(Math.max(0, e.clientY - offY), maxY) + 'px';
  });
  const stopDragging = () => { dragging = false; authorCard.classList.remove('dragging'); };
  acDrag.addEventListener('pointerup', stopDragging);
  acDrag.addEventListener('pointercancel', stopDragging);
}
