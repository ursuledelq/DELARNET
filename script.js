// DelarNet logic. Expects postsData from posts.js (loaded first).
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
    if (modalBackdrop) modalBackdrop.classList.remove('show');
  }
});

renderPosts();

// y2k flavour: the signal meter jitters like a dial-up connection
const signalText = document.getElementById('signalText');
const signalBar = document.getElementById('signalBar');
if (signalText && signalBar && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  setInterval(() => {
    const v = 55 + Math.floor(Math.random() * 38);
    signalText.textContent = v + '%';
    signalBar.style.width = v + '%';
  }, 1800);
}
