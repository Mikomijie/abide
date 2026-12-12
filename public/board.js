(() => {
  let room;
  let pageIndex = 0;
  // 'live': member follows / facilitator presents. 'away': member browses / facilitator previews.
  let tracking = 'live';
  let mediaUrls = [];
  let selection;
  let status = '';
  let composer = null; // null (closed) or the block type being added
  let removedBlock;
  let upload = 'idle'; // 'idle' | 'saving': a media file is being stored
  const contentTypes = [
    ['text', 'font', 'Text'], ['verse', 'book-open', 'Bible verse'],
    ['image', 'image', 'Image'], ['video', 'video', 'Video']
  ];
  const namespace = 'abide-class-board-';
  const roles = new Set(['member', 'facilitator']);

  function defaultBoard() {
    const { event, verse } = room;
    return {
      current: 0,
      pages: [{ blocks: [
        { id: 'opening', type: verse ? 'verse' : 'text', title: event.passage, text: verse || event.prompt, highlights: [] },
        ...(verse ? [{ id: 'discussion', type: 'text', title: 'Discussion', text: event.prompt, highlights: [] }] : [])
      ] }]
    };
  }

  function board() {
    try {
      const state = JSON.parse(localStorage.getItem(namespace + room.id) || 'null');
      return Array.isArray(state?.pages) && state.pages.length ? state : defaultBoard();
    } catch {
      return defaultBoard();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(namespace + room.id, JSON.stringify(state));
      return true;
    } catch {
      status = 'This browser could not save the board.';
      return false;
    }
  }

  function role() {
    try {
      const value = sessionStorage.getItem(namespace + 'role');
      return roles.has(value) ? value : 'member';
    } catch {
      return 'member';
    }
  }

  function escapeHtml(value = '') {
    const reserved = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value).replace(/[&<>"']/g, character => reserved[character]);
  }

  function externalUrl(value) {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
    } catch {
      return '';
    }
  }

  function videoEmbed(value) {
    const address = externalUrl(value);
    if (!address) return '';
    const url = new URL(address);
    const host = url.hostname.replace(/^www\./, '');
    const [, route, id] = url.pathname.split('/');
    if (['youtube.com', 'm.youtube.com', 'youtu.be'].includes(host)) {
      const video = host === 'youtu.be' ? route : ['embed', 'shorts', 'live'].includes(route) ? id : url.searchParams.get('v');
      return /^[A-Za-z0-9_-]{11}$/.test(video || '') ? 'https://www.youtube-nocookie.com/embed/' + video : '';
    }
    if (['vimeo.com', 'player.vimeo.com'].includes(host)) {
      const video = route === 'video' ? id : route;
      return /^\d+$/.test(video || '') ? 'https://player.vimeo.com/video/' + video : '';
    }
    return '';
  }

  function matchesMedia(file, type) {
    if (file.type && file.type !== 'application/octet-stream') return file.type.startsWith(type + '/');
    return type === 'image' ? /\.(avif|gif|jpe?g|png|webp)$/i.test(file.name) : /\.(m4v|mov|mp4|ogv|webm)$/i.test(file.name);
  }

  function assetOperation(key, file) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('abide-board-assets', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('media');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        const tx = db.transaction('media', file ? 'readwrite' : 'readonly');
        const store = tx.objectStore('media');
        const record = file ? store.put(file, key) : store.get(key);
        tx.oncomplete = () => { db.close(); resolve(record.result); };
        tx.onabort = () => { db.close(); reject(tx.error); };
      };
    });
  }

  function clearMedia() {
    for (const url of mediaUrls) URL.revokeObjectURL(url);
    mediaUrls = [];
  }

  function highlighted(text, ranges) {
    let result = '';
    let cursor = 0;
    for (const [start, end] of ranges || []) {
      result += escapeHtml(text.slice(cursor, start)) + '<mark>' + escapeHtml(text.slice(start, end)) + '</mark>';
      cursor = end;
    }
    return result + escapeHtml(text.slice(cursor));
  }

  function blockMarkup(block, editing) {
    const id = escapeHtml(block.id);
    let body;
    if (block.type === 'image' || block.type === 'video') {
      const src = block.file ? '' : externalUrl(block.url);
      const attributes = src ? ' src="' + escapeHtml(src) + '"' : '';
      const embed = block.type === 'video' && !block.file ? videoEmbed(block.url) : '';
      const media = block.type === 'image'
        ? '<img alt="' + escapeHtml(block.title || 'Board image') + '"' + attributes + '>'
        : embed
          ? '<iframe src="' + escapeHtml(embed) + '" title="' + escapeHtml(block.title || 'Board video') + '" loading="lazy" allowfullscreen></iframe>'
          : '<video controls playsinline preload="metadata"' + attributes + '></video>';
      body = '<div class="board-media"' + (block.file ? ' data-board-file="' + id + '"' : '') + '>' + media + '</div>';
      if (embed) body += '<a class="board-source-link" href="' + escapeHtml(src) + '" target="_blank" rel="noopener">Open video at source</a>';
    } else {
      body = '<p class="board-text" data-board-text="' + id + '">' + highlighted(block.text, block.highlights) + '</p>';
    }
    return '<article class="board-block" data-type="' + block.type + '"><div class="board-block-head"><strong>' + escapeHtml(block.title) + '</strong>' +
      (editing ? '<button type="button" class="board-remove" data-board-remove="' + id +
        '" aria-label="Remove ' + escapeHtml(block.title || block.type) + '" title="Remove block"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button>' : '') +
      '</div>' + body + '</article>';
  }

  async function restoreAssets(container) {
    for (const element of container.querySelectorAll('[data-board-file]')) {
      try {
        const file = await assetOperation(element.dataset.boardFile);
        if (!element.isConnected) continue;
        if (!file) throw new Error();
        const url = URL.createObjectURL(file);
        mediaUrls.push(url);
        element.firstElementChild.src = url;
      } catch {
        if (element.isConnected) element.textContent = 'This file is unavailable on this device.';
      }
    }
  }

  function render() {
    const mount = document.querySelector('#abide-class-board');
    if (!mount || !room) return;
    clearMedia();
    const state = board();
    const editing = role() === 'facilitator';
    const live = tracking === 'live';
    pageIndex = live ? state.current : Math.min(pageIndex, state.pages.length - 1);
    const page = state.pages[pageIndex];
    if (!page) return;
    const isMedia = ['image', 'video'].includes(composer);
    mount.innerHTML = `
      <div class="board-controls">
        <label>Board view
          <span class="abide-select"><select data-board-role><option value="member"${!editing ? ' selected' : ''}>Member</option><option value="facilitator"${editing ? ' selected' : ''}>Facilitator</option></select><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></span>
        </label>
        <div class="board-pagination" aria-label="Board pages">
          <button type="button" class="board-button" data-board-page="-1" aria-label="Previous page" title="Previous page"${pageIndex === 0 ? ' disabled' : ''}><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button>
          <span aria-live="polite">Page ${pageIndex + 1} of ${state.pages.length}</span>
          <button type="button" class="board-button" data-board-page="1" aria-label="Next page" title="Next page"${pageIndex === state.pages.length - 1 ? ' disabled' : ''}><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button>
        </div>
        ${editing ? '<button type="button" class="board-button" data-board-add-page>Add page</button>' :
          '<button type="button" class="board-button" data-board-follow aria-pressed="' + live + '">' + (live ? 'Following facilitator' : 'Follow facilitator') + '</button>'}
      </div>
      <div class="board-page-rail" aria-label="Jump to a board page">
        ${state.pages.map((item, index) => `<button type="button" class="board-page-chip" data-board-jump="${index}" ${index === pageIndex ? 'aria-current="page"' : ''}>
          <span>${index + 1}</span><strong>${escapeHtml(item.blocks[0]?.title || (item.blocks.length ? 'Untitled' : 'Empty page'))}</strong>
        </button>`).join('')}
      </div>
      ${editing ? `<div class="board-stage-head">
        <p class="board-mode" data-previewing="${!live}">${live
          ? 'Presenting page ' + (state.current + 1)
          : 'Preview · Members on page ' + (state.current + 1)}</p>
        <div class="board-present-actions">
          <button type="button" class="board-button" data-board-preview aria-pressed="${!live}">${live ? 'Preview pages' : 'Exit preview'}</button>
          ${live ? '' : '<button type="button" class="primary board-present" data-board-present>Present page</button>'}
        </div>
      </div>` : ''}
      <div class="board-page">
        ${page.blocks.length ? page.blocks.map(block => blockMarkup(block, editing)).join('') :
          '<div class="board-empty"><p>Nothing on this page yet.</p>' + (editing ? '<p>Add text, a verse, or media below.</p>' : '') + '</div>'}
      </div>
      ${editing ? `<div class="board-add-types" role="group" aria-label="Board tools">
        ${contentTypes.map(([value, icon, label]) =>
          '<button type="button" class="board-button" data-board-type="' + value + '" aria-expanded="' + (composer === value) +
          '" aria-label="Add ' + label.toLowerCase() + '"' + (composer ? ' aria-controls="board-composer"' : '') +
          '><i class="fa-solid fa-' + icon + '" aria-hidden="true"></i> ' + label + '</button>').join('')}
        <button type="button" class="board-button board-highlight" data-board-highlight disabled aria-label="Highlight selection" title="Select text or a verse, then highlight it"><i class="fa-solid fa-highlighter" aria-hidden="true"></i> Highlight</button>
      </div>` : ''}
      ${editing && composer ? `<form class="board-editor" id="board-composer" data-board-form>
        <div class="board-block-head"><h3>Add ${contentTypes.find(([value]) => value === composer)[2].toLowerCase()}</h3>
          <button type="button" class="board-button" data-board-close-composer>Cancel</button>
        </div>
        <input type="hidden" name="type" value="${composer}">
        <label>${composer === 'verse' ? 'Scripture reference' : isMedia ? 'Caption or description' : 'Heading'}
          <input name="title" maxlength="140"${composer === 'verse' ? ' required' : ''}>
        </label>
        ${isMedia ? `<label>${composer === 'image' ? 'Image' : 'Video'} file <input type="file" name="file" accept="${composer}/*"></label>
          <label>${composer === 'video' ? 'Or a YouTube, Vimeo, or direct video link' : 'Or a direct image link'}
            <input type="url" name="url" placeholder="https://" maxlength="2000"></label>` :
          `<label>${composer === 'verse' ? 'Verse text' : 'Text'} <textarea name="text" rows="4" maxlength="6000" required></textarea></label>`}
        <button class="primary">Add ${composer === 'verse' ? 'Bible verse' : composer} to board</button>
      </form>` : ''}
      <div class="board-feedback"><p class="board-status" role="status">${escapeHtml(status)}</p>
      ${editing && removedBlock?.page === pageIndex ? '<button type="button" class="board-button" data-board-undo>Undo removal</button>' : ''}</div>`;
    restoreAssets(mount);
  }

  function activate(event, id, verse) {
    if (room?.id !== id) {
      pageIndex = 0;
      tracking = 'live';
      selection = undefined;
      status = '';
      composer = null;
      removedBlock = undefined;
    }
    room = { event, id, verse };
    render();
  }

  function readSelection() {
    const selected = window.getSelection();
    if (!selected || selected.isCollapsed || !selected.rangeCount) return null;
    const range = selected.getRangeAt(0);
    const element = range.startContainer.parentElement?.closest('[data-board-text]');
    if (!element || !element.contains(range.endContainer)) return null;
    const relative = document.createRange();
    relative.selectNodeContents(element);
    relative.setEnd(range.startContainer, range.startOffset);
    const start = relative.toString().length;
    return { id: element.dataset.boardText, start, end: start + range.toString().length };
  }

  document.addEventListener('selectionchange', () => {
    const highlight = document.querySelector('[data-board-highlight]');
    if (!highlight) return;
    selection = readSelection() || selection;
    highlight.disabled = !selection;
  });

  function applyHighlight(state) {
    const block = state.pages[pageIndex].blocks.find(item => item.id === selection?.id);
    if (!block || selection.end > block.text.length) return false;
    const ranges = [...(block.highlights || []), [selection.start, selection.end]].sort((a, b) => a[0] - b[0]);
    block.highlights = [];
    for (const range of ranges) {
      const last = block.highlights.at(-1);
      if (last && last[1] >= range[0]) last[1] = Math.max(last[1], range[1]);
      else block.highlights.push(range);
    }
    return true;
  }

  document.addEventListener('click', event => {
    const control = event.target.closest('#abide-class-board button[type="button"]');
    if (!control) return;
    const state = board();
    const editing = role() === 'facilitator';
    const page = state.pages[pageIndex];
    if (editing && control.dataset.boardType) {
      composer = control.dataset.boardType;
      status = '';
      render();
      document.querySelector('#board-composer input:not([type="hidden"])')?.focus();
      return;
    } else if (editing && control.hasAttribute('data-board-close-composer')) {
      const closed = composer;
      composer = null;
      render();
      document.querySelector('[data-board-type="' + closed + '"]')?.focus({ preventScroll: true });
      return;
    } else if (control.dataset.boardPage !== undefined || control.dataset.boardJump !== undefined) {
      const next = control.dataset.boardJump === undefined ? pageIndex + Number(control.dataset.boardPage) : Number(control.dataset.boardJump);
      if (next === pageIndex || next < 0 || next >= state.pages.length) return;
      composer = null;
      if (!editing) tracking = 'away';
      if (tracking === 'live') {
        state.current = next;
        save(state);
      } else {
        pageIndex = next;
      }
    } else if (editing && control.hasAttribute('data-board-preview')) {
      tracking = tracking === 'live' ? 'away' : 'live';
      composer = null;
      status = '';
    } else if (editing && control.hasAttribute('data-board-present') && tracking === 'away') {
      state.current = pageIndex;
      if (save(state)) {
        tracking = 'live';
        status = 'Presenting page ' + (pageIndex + 1) + '.';
      }
    } else if (control.hasAttribute('data-board-follow')) {
      tracking = tracking === 'live' ? 'away' : 'live';
    } else if (editing && control.hasAttribute('data-board-add-page')) {
      composer = null;
      state.pages.push({ blocks: [] });
      if (tracking === 'live') state.current = state.pages.length - 1;
      if (save(state) && tracking === 'away') pageIndex = state.pages.length - 1;
    } else if (editing && control.dataset.boardRemove) {
      const index = page.blocks.findIndex(block => block.id === control.dataset.boardRemove);
      if (index < 0) return;
      const [block] = page.blocks.splice(index, 1);
      if (save(state)) {
        removedBlock = { page: pageIndex, index, block };
        status = 'Block removed.';
      }
    } else if (editing && control.hasAttribute('data-board-undo') && removedBlock?.page === pageIndex) {
      page.blocks.splice(removedBlock.index, 0, removedBlock.block);
      if (save(state)) {
        removedBlock = undefined;
        status = 'Block restored.';
      }
    } else if (editing && control.hasAttribute('data-board-highlight') && applyHighlight(state)) {
      if (save(state)) status = 'Highlight saved.';
    } else return;
    selection = undefined;
    const attribute = [...control.attributes].find(item => item.name.startsWith('data-board-'));
    render();
    if (attribute?.name === 'data-board-present') {
      document.querySelector('[data-board-preview]')?.focus({ preventScroll: true });
    } else if (attribute) {
      const selector = '[' + attribute.name + (attribute.value ? '="' + CSS.escape(attribute.value) + '"' : '') + ']';
      document.querySelector('#abide-class-board ' + selector + ':not(:disabled)')?.focus({ preventScroll: true });
    }
  });

  document.addEventListener('change', event => {
    if (event.target.matches('[data-board-role]') && roles.has(event.target.value)) {
      try { sessionStorage.setItem(namespace + 'role', event.target.value); } catch { return; }
      tracking = 'live';
      composer = null;
      selection = undefined;
      status = '';
      render();
      document.querySelector('[data-board-role]')?.focus();
    }
  });

  document.addEventListener('submit', async event => {
    const form = event.target.closest('[data-board-form]');
    if (!form) return;
    event.preventDefault();
    if (role() !== 'facilitator') return;
    const fields = new FormData(form);
    const value = name => String(fields.get(name) || '').trim();
    const type = value('type');
    const block = { id: crypto.randomUUID(), type, title: value('title'), highlights: [] };
    const targetRoom = room.id;
    const targetPage = pageIndex;
    const message = text => {
      status = text;
      const element = document.querySelector('.board-status');
      if (element) element.textContent = text;
    };

    if (type === 'text' || type === 'verse') {
      block.text = value('text');
      if (!block.text) return message('Enter text to add to the board.');
    } else if (type === 'image' || type === 'video') {
      const file = fields.get('file');
      if (file?.size) {
        if (!matchesMedia(file, type) || file.size > 100 * 1024 * 1024) {
          return message('Choose a matching media file under 100 MB.');
        }
        if (upload === 'saving') return;
        const submit = form.querySelector('button');
        upload = 'saving';
        submit.disabled = true;
        try {
          await assetOperation(block.id, file);
          block.file = true;
        } catch {
          return message('This device could not store the media file.');
        } finally {
          upload = 'idle';
          submit.disabled = false;
        }
      } else {
        block.url = externalUrl(value('url'));
        if (!block.url) return message('Choose a file or enter a valid HTTP or HTTPS link.');
        const host = new URL(block.url).hostname.replace(/^www\./, '');
        if (type === 'video' && ['youtube.com', 'm.youtube.com', 'youtu.be', 'vimeo.com', 'player.vimeo.com'].includes(host) && !videoEmbed(block.url)) {
          return message('Use a link to a specific YouTube or Vimeo video.');
        }
      }
    } else return;

    if (room?.id !== targetRoom || !form.isConnected) return;
    const state = board();
    state.pages[targetPage].blocks.push(block);
    if (!save(state)) return message(status);
    status = 'Added to the board.';
    composer = null;
    selection = undefined;
    render();
    document.querySelector('.board-status')?.scrollIntoView({ block: 'nearest' });
  });

  document.addEventListener('error', event => {
    if (!event.target.matches?.('#abide-class-board .board-media img, #abide-class-board .board-media video')) return;
    const notice = document.createElement('p');
    notice.textContent = 'This media could not be opened. Try a different file or link.';
    event.target.replaceWith(notice);
  }, true);

  window.addEventListener('storage', event => {
    if (room && event.key === namespace + room.id) {
      selection = undefined;
      render();
    }
  });
  window.addEventListener('hashchange', () => {
    if (!location.hash.startsWith('#room/')) clearMedia();
  });

  window.abideBoard = { activate, clearMedia };
})();
