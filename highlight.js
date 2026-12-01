// Delarnet local text highlighter
// Select text in an open post, then choose Highlight. Saved in this browser only.
(() => {
  const STORAGE_KEY = 'delarnet-local-highlights';
  const modalContent = document.getElementById('modalContent');
  const modalBackdrop = document.getElementById('modalBackdrop');
  if (!modalContent || !modalBackdrop) return;

  let activePostId = null;
  let pendingSelection = null;

  function readHighlights() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch (_) {
      return {};
    }
  }

  function saveHighlights(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch (_) {
      console.warn('Delarnet highlights could not be saved in local storage.');
    }
  }

  function getTextOffset(container, offset) {
    const range = document.createRange();
    range.selectNodeContents(modalContent);
    range.setEnd(container, offset);
    return range.toString().length;
  }

  function rangeForOffsets(start, end) {
    const walker = document.createTreeWalker(modalContent, NodeFilter.SHOW_TEXT);
    let node;
    let position = 0;
    let startNode = null;
    let startOffset = 0;
    let endNode = null;
    let endOffset = 0;

    while ((node = walker.nextNode())) {
      const nextPosition = position + node.nodeValue.length;
      if (!startNode && start >= position && start <= nextPosition) {
        startNode = node;
        startOffset = Math.min(start - position, node.nodeValue.length);
      }
      if (end >= position && end <= nextPosition) {
        endNode = node;
        endOffset = Math.min(end - position, node.nodeValue.length);
        break;
      }
      position = nextPosition;
    }

    if (!startNode || !endNode) return null;
    const range = document.createRange();
    range.setStart(startNode, startOffset);
    range.setEnd(endNode, endOffset);
    return range;
  }

  function applyHighlights(postId) {
    if (!window.CSS || !CSS.highlights || typeof Highlight === 'undefined') return;
    const ranges = [];
    const saved = readHighlights()[String(postId)] || [];

    for (const item of saved) {
      if (!Number.isInteger(item.start) || !Number.isInteger(item.end) || item.end <= item.start) continue;
      const range = rangeForOffsets(item.start, item.end);
      if (range && !range.collapsed) ranges.push(range);
    }

    CSS.highlights.set('delarnet-local-highlight', new Highlight(...ranges));
  }

  if (!document.getElementById('delarnet-highlight-style')) {
    const style = document.createElement('style');
    style.id = 'delarnet-highlight-style';
    style.textContent = `
      ::highlight(delarnet-local-highlight) { background: #ffe66d; color: #111; }
      .delarnet-highlight-tools {
        position: fixed; z-index: 1200; display: flex; gap: 6px; padding: 6px;
        background: #07100a; border: 1px solid #39ff6a; box-shadow: 2px 2px 0 #000;
      }
      .delarnet-highlight-tools[hidden] { display: none; }
      .delarnet-highlight-tools button {
        border: 1px solid #39ff6a; background: #102b17; color: #eafff0;
        padding: 5px 8px; font: 700 12px monospace; cursor: pointer;
      }
    `;
    document.head.appendChild(style);
  }

  const toolbar = document.createElement('div');
  toolbar.className = 'delarnet-highlight-tools';
  toolbar.hidden = true;
  toolbar.innerHTML = '<button type="button" data-action="highlight">Highlight</button>' +
    '<button type="button" data-action="clear">Clear highlights</button>';
  document.body.appendChild(toolbar);

  // Keep the text selection alive when the toolbar button is pressed.
  toolbar.addEventListener('mousedown', event => event.preventDefault());
  toolbar.addEventListener('click', event => {
    const action = event.target.closest('button')?.dataset.action;
    if (!action) return;

    if (action === 'highlight' && pendingSelection && activePostId != null) {
      const all = readHighlights();
      const key = String(activePostId);
      const saved = all[key] || [];
      const selection = pendingSelection;
      if (!saved.some(item => item.start === selection.start && item.end === selection.end)) {
        saved.push(selection);
        all[key] = saved;
        saveHighlights(all);
      }
      applyHighlights(activePostId);
      window.getSelection()?.removeAllRanges();
    } else if (action === 'clear' && activePostId != null) {
      const all = readHighlights();
      delete all[String(activePostId)];
      saveHighlights(all);
      applyHighlights(activePostId);
    }

    pendingSelection = null;
    toolbar.hidden = true;
  });

  function showToolbarForSelection() {
    if (!modalBackdrop.classList.contains('show')) return;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (!modalContent.contains(range.commonAncestorContainer)) return;

    const start = getTextOffset(range.startContainer, range.startOffset);
    const end = getTextOffset(range.endContainer, range.endOffset);
    if (start >= end) return;

    pendingSelection = { start, end };
    const rect = range.getBoundingClientRect();
    toolbar.hidden = false;
    toolbar.style.left = `${Math.max(8, Math.min(window.innerWidth - 190, rect.left))}px`;
    toolbar.style.top = `${Math.max(8, Math.min(window.innerHeight - 48, rect.bottom + 6))}px`;
  }

  document.addEventListener('mouseup', showToolbarForSelection);
  document.addEventListener('touchend', () => setTimeout(showToolbarForSelection, 0));
  document.addEventListener('selectionchange', () => {
    if (window.getSelection()?.isCollapsed) {
      // Do not hide immediately: clicking the floating button clears browser selection.
      setTimeout(() => {
        if (!pendingSelection) toolbar.hidden = true;
      }, 150);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      toolbar.hidden = true;
      pendingSelection = null;
    }
  });

  // script.js defines openModal before this file is loaded; wrap it without editing it.
  if (typeof window.openModal === 'function') {
    const originalOpenModal = window.openModal;
    window.openModal = function (postId) {
      activePostId = postId;
      const result = originalOpenModal.apply(this, arguments);
      applyHighlights(postId);
      return result;
    };
  }
})();
