// Delarnet local text highlighter
// Highlights are saved only in this browser's localStorage.
(() => {
  const STORAGE_KEY = 'delarnet-local-highlights';
  let activePostId = null;
  let pendingSelection = null;

  const modalContent = document.getElementById('modalContent');
  const modalBackdrop = document.getElementById('modalBackdrop');
  if (!modalContent || !modalBackdrop) return;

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
      // Storage may be blocked by privacy settings.
    }
  }

  function textOffset(container, offset) {
    const range = document.createRange();
    range.selectNodeContents(modalContent);
    range.setEnd(container, offset);
    return range.toString().length;
  }

  function findTextNodeRange(start, end) {
    const walker = document.createTreeWalker(modalContent, NodeFilter.SHOW_TEXT);
    let node;
    let position = 0;

    while ((node = walker.nextNode())) {
      const nodeStart = position;
      const nodeEnd = position + node.length;

      if (end > nodeStart && start < nodeEnd) {
        const range = document.createRange();
        range.setStart(node, Math.max(0, start - nodeStart));
        range.setEnd(node, Math.min(node.length, end - nodeStart));
        return range;
      }

      position = nodeEnd;
    }
    return null;
  }

  function applyHighlights(postId) {
    const highlights = readHighlights()[String(postId)] || [];

    // Wrapping ranges in reverse order prevents offsets shifting while rebuilding.
    for (const item of [...highlights].sort((a, b) => b.start - a.start)) {
      const range = findTextNodeRange(item.start, item.end);
      if (!range || range.collapsed) continue;

      const mark = document.createElement('mark');
      mark.className = 'delarnet-highlight';
      mark.dataset.highlight = 'true';
      try {
        range.surroundContents(mark);
      } catch (_) {
        // Skip a range that partially crosses unsupported DOM structures.
      }
    }
  }

  const toolbar = document.createElement('div');
  toolbar.className = 'delarnet-highlight-tools';
  toolbar.hidden = true;
  toolbar.innerHTML = '<button type="button" data-action="highlight">Highlight</button>' +
    '<button type="button" data-action="clear">Clear all</button>';
  document.body.appendChild(toolbar);

  toolbar.addEventListener('mousedown', event => event.preventEventDefault?.());
  toolbar.addEventListener('click', event => {
    const action = event.target.dataset.action;
    if (!action) return;

    if (action === 'highlight' && pendingSelection) {
      const start = pendingSelection.start;
      const end = pendingSelection.end;
      const all = readHighlights();
      const key = String(activePostId);
      const saved = all[key] || [];

      if (!saved.some(item => item.start === start && item.end === end)) {
        saved.push({ start, end });
        all[key] = saved;
        saveHighlights(all);
        applyHighlights(activePostId);
      }

      window.getSelection()?.removeAllRanges();
    }

    if (action === 'clear' && activePostId != null) {
      const all = readHighlights();
      delete all[String(activePostId)];
      saveHighlights(all);
      modalContent.querySelectorAll('mark.delarnet-highlight').forEach(mark => {
        mark.replaceWith(document.createTextNode(mark.textContent));
      });
    }

    toolbar.hidden = true;
    pendingSelection = null;
  });

  document.addEventListener('mouseup', () => {
    if (!modalBackdrop.classList.contains('show')) return;

    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    if (!modalContent.contains(range.commonAncestorContainer)) return;

    pendingSelection = {
      start: textOffset(range.startContainer, range.startOffset),
      end: textOffset(range.endContainer, range.endOffset)
    };

    if (pendingSelection.start >= pendingSelection.end) return;

    const rect = range.getBoundingClientRect();
    toolbar.hidden = false;
    toolbar.style.left = `${Math.max(8, Math.min(window.innerWidth - 180, rect.left))}px`;
    toolbar.style.top = `${Math.max(8, rect.bottom + window.scrollY + 6)}px`;
  });

  document.addEventListener('keydown', event => {
    if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'h') {
      event.preventDefault();
      toolbar.hidden = false;
      toolbar.style.left = '20px';
      toolbar.style.top = '20px';
    }
  });

  // Wrap openModal only after it has been defined by script.js.
  if (typeof window.openModal === 'function') {
    const originalOpenModal = window.openModal;

    window.openModal = function (postId) {
      activePostId = postId;
      const result = originalOpenModal.apply(this, arguments);

      // openModal inserts fresh article HTML, so highlights must be reapplied afterward.
      applyHighlights(postId);
      return result;
    };
  }
})();
