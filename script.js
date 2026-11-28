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
                          post.tags.some(t => t.toLowerCase().includes(query));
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
    <article class="post">
      <div class="file-tab">FILE_${String(post.id).padStart(3, '0')} //</div>
      <div class="head">
        <div class="meta">
          <div class="title">${post.title}</div>
          <div class="sub">
            <span>By ${post.author}</span> • <span>${post.date}</span>
            ${post.tags.map(t => `<span class="tag"><span class="dot"></span>${t}</span>`).join('')}
          </div>
        </div>
        <div class="tools">
          <span class="tag tag-category">${post.category}</span>
        </div>
      </div>
      <div class="body">
        <div class="preview" style="--thumb:url('${post.thumbnail}')"></div>
        <div class="excerpt">${post.excerpt}</div>
      </div>
      <div class="footer">
        <span class="readlink" onclick="openModal(${post.id})">⚔ Read Full Post</span>
        <span class="barcode" aria-hidden="true"></span>
        <div class="like">
  <span class="heart"></span>
  <span class="like-label">Like</span>
  <span class="importance" data-hot="${post.important ? 'true' : 'false'}" title="Svarbi Tema">
🔥
  </span>
</div>
      </div>
    </article>
  `).join('');
}

const chips = {
  'All': document.getElementById('chipAll'),
  'Lietuva': document.getElementById('chipDesign'),
  'pasaulis': document.getElementById('chipDev')
};

Object.keys(chips).forEach(cat => {
  if (chips[cat]) {
    chips[cat].addEventListener('click', () => {
      Object.keys(chips).forEach(c => chips[c] && chips[c].setAttribute('data-active', 'false'));
      chips[cat].setAttribute('data-active', 'true');
      currentCategory = cat;
      currentPage = 1;
      renderPosts();
    });
  }
});

if (searchInput) {
  searchInput.addEventListener('input', () => {
    currentPage = 1;
    renderPosts();
  });
}

if (prevPageBtn) {
  prevPageBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      renderPosts();
    }
  });
}

if (nextPageBtn) {
  nextPageBtn.addEventListener('click', () => {
    const filtered = getFilteredPosts();
    const totalPages = Math.max(1, Math.ceil(filtered.length / postsPerPage));
    if (currentPage < totalPages) {
      currentPage++;
      renderPosts();
    }
  });
}

const modalBackdrop = document.getElementById('modalBackdrop');

window.openModal = function(id) {
  const post = postsData.find(p => p.id === id);
  if (!post) return;
  if (document.getElementById('modalTitle')) document.getElementById('modalTitle').textContent = post.title;
  if (document.getElementById('modalSub')) document.getElementById('modalSub').textContent = `By ${post.author} | ${post.date} | Category: ${post.category}`;
  if (document.getElementById('modalContent')) document.getElementById('modalContent').innerHTML = post.content;
  if (modalBackdrop) modalBackdrop.classList.add('show');
};

if (document.getElementById('btnCloseModal') && modalBackdrop) {
  document.getElementById('btnCloseModal').addEventListener('click', () => modalBackdrop.classList.remove('show'));
}
if (document.getElementById('btnAbout')) {
  document.getElementById('btnAbout').addEventListener('click', () => alert("DelarNet Blog v1.0 - Sukurta ruošiantis istorijos egzaminui!"));
}
if (document.getElementById('btnNewPost')) {
  document.getElementById('btnNewPost').addEventListener('click', () => alert("Sukurti naują įrašą galėsite prijungę tikrą TVS / Backend sistemą."));
}

window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'f' && searchInput && document.activeElement !== searchInput) {
    e.preventDefault();
    searchInput.focus();
  }
  if (e.key === 'Escape') {
    if (modalBackdrop && modalBackdrop.classList.contains('show')) modalBackdrop.classList.remove('show');
    else closeAuthorCard();
  }
});

renderPosts();

const signalText = document.getElementById('signalText');
const signalBar = document.getElementById('signalBar');
if (signalText && signalBar && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setInterval(() => {
    const v = 55 + Math.floor(Math.random() * 38);
    signalText.textContent = v + '%';
    signalBar.style.width = v + '%';
  }, 1800);
}

const authorCard = document.getElementById('authorCard');
const acDrag = document.getElementById('acDrag');
const lastAuthorActivity = new Map();

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function closeAuthorCard() {
  if (authorCard) authorCard.hidden = true;
}

function openAuthorCard(name, photoSrc, anchorEl) {
  const info = (typeof authorsData !== 'undefined' && authorsData[name]) || { role: '', bio: '', messages: [], recentPhoto: '', activity: [] };
  const posts = postsData.filter(p => p.author === name).slice(0, 4);

  document.getElementById('acName').textContent = name;
  document.getElementById('acRole').textContent = info.role;
  document.getElementById('acBio').textContent = info.bio;
  document.getElementById('acPhoto').src = photoSrc;
  document.getElementById('acRecentPhoto').src = info.recentPhoto || '';
  document.getElementById('acMsgs').innerHTML = info.messages.map(m => `
    <div class="ac-msg"><span class="ac-from">${escapeHtml(m.from)}</span> <span class="ac-when">${escapeHtml(m.when)}</span><div>${escapeHtml(m.text)}</div></div>
  `).join('');
  document.getElementById('acPosts').innerHTML = posts.length
    ? posts.map(p => `<li><a href="#" data-post="${p.id}">⚔ ${escapeHtml(p.title)}</a></li>`).join('')
    : '<li class="ac-empty">(dar nėra įrašų)</li>';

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
    const choices = activities.length > 1
      ? activities.filter(activity => activity !== previousActivity)
      : activities;
    const activity = choices[Math.floor(Math.random() * choices.length)];
    activityBox.textContent = activity;
    lastAuthorActivity.set(name, activity);
    activityHeading.hidden = false;
    activityBox.hidden = false;
  } else {
    activityHeading.hidden = true;
    activityBox.hidden = true;
  }

  const wasHidden = authorCard.hidden;
  authorCard.hidden = false;

  if (wasHidden) {
    const w = authorCard.offsetWidth;
    const h = authorCard.offsetHeight;
    const r = anchorEl.getBoundingClientRect();
    let left = r.right + 14;
    if (left + w > window.innerWidth - 8) left = Math.max(8, (window.innerWidth - w) / 2);
    let top = Math.min(Math.max(8, r.top - 30), Math.max(8, window.innerHeight - h - 8));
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
  item.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
  });
});

if (authorCard) {
  document.getElementById('acClose').addEventListener('click', closeAuthorCard);

  document.getElementById('acPosts').addEventListener('click', e => {
    const a = e.target.closest('a[data-post]');
    if (!a) return;
    e.preventDefault();
    openModal(Number(a.dataset.post));
  });

  let dragging = false, offX = 0, offY = 0;
  acDrag.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    dragging = true;
    const r = authorCard.getBoundingClientRect();
    offX = e.clientX - r.left;
    offY = e.clientY - r.top;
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
  const stop = () => { dragging = false; authorCard.classList.remove('dragging'); };
  acDrag.addEventListener('pointerup', stop);
  acDrag.addEventListener('pointercancel', stop);
}
