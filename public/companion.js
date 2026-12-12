// Companion: searches Abide's own rooms and notes, plus a short list of KJV verses by need.
// Nothing typed here is saved or sent anywhere.
(() => {
  const verses = [
    ['anxious anxiety worry worried fear afraid scared stress stressed exam', 'Philippians 4:6', 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.'],
    ['sad grief grieving loss lost died death heartbroken lonely alone cry', 'Psalm 34:18', 'The Lord is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.'],
    ['weak strength discouraged give up hopeless job money struggle struggling', 'Isaiah 41:10', 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.'],
    ['tired exhausted burnout overwhelmed rest sleep burden', 'Matthew 11:28', 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.'],
    ['decide decision confused guidance direction choose wisdom career', 'James 1:5', 'If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.'],
    ['guilt guilty sin ashamed shame forgive forgiveness mistake', '1 John 1:9', 'If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.']
  ];
  const urgent = /suicid|kill(ing)? (myself|me)\b|end (my|it all)|want(ed)? to die|wan die|self[- ]?harm|hurt(ing)? myself|(abus|rap|beat|molest)(e|ed|es|ing)? me\b|(being|been) (abused|raped|beaten)/i;
  const ignored = new Set(['what', 'where', 'when', 'with', 'about', 'that', 'this', 'have', 'feel', 'feeling', 'need', 'help', 'please', 'want', 'verse', 'bible', 'some', 'from', 'does']);
  const prompts = ['I feel anxious', 'I need to make a decision', 'Walking by faith', 'I feel alone'];
  const starts = [
    ['I feel anxious', 'cloud-rain', 'A verse for a heavy mind'],
    ['I need to make a decision', 'signs-post', 'Asking God for wisdom'],
    ['Walking by faith', 'book-bible', 'This Sunday’s lesson'],
    ['I feel alone', 'hand-holding-heart', 'You are not by yourself']
  ];
  const clean = value => String(value).replace(/[&<>"']/g, character => '&#' + character.charCodeAt(0) + ';');

  // One value describes the screen: idle, urgent, found or empty.
  let state = { status: 'idle', query: '' };

  function ask(text) {
    const query = text.trim().slice(0, 300);
    if (!query) return { status: 'idle', query };
    if (urgent.test(query)) return { status: 'urgent', query };
    const terms = (query.toLowerCase().match(/\p{L}{3,}/gu) || []).filter(term => term.length > 3 ? !ignored.has(term) : term === 'sad' || term === 'sin' || term === 'cry' || term === 'job');
    const has = haystack => { const words = haystack.toLowerCase().match(/\p{L}+/gu) || []; return terms.some(term => words.some(word => word.startsWith(term))); };
    const found = verses.filter(([topics]) => has(topics));
    const places = events.flatMap((event, index) =>
      has([event.title, event.passage, event.kind, event.prompt, noteDetails[index].summary].join(' ')) ?
        [{ title: event.title, detail: event.passage, room: '#room/' + roomIds[index], notes: '#notes/' + roomIds[index] }] : []);
    return found.length || places.length ? { status: 'found', query, verses: found, places } : { status: 'empty', query };
  }

  // What the companion says out loud before the cards appear.
  function line(result = state) {
    const state = result;
    if (state.status === 'idle') return 'Hi. What’s on your mind today?';
    if (state.status === 'urgent') return 'I’m really glad you told me. Please talk to someone now.';
    if (state.status === 'empty') return 'I couldn’t find that in Abide yet. Try a feeling, a topic or a passage.';
    if (state.verses.length) return state.verses.length > 1 ? 'Here are a few verses for that.' : 'Here’s what Scripture says about that.';
    return 'I found this in your class notes.';
  }

  const buddy = (size = '') => '<span class="buddy' + (size ? ' buddy-' + size : '') + '" aria-hidden="true"><i class="buddy-eye"></i><i class="buddy-eye"></i></span>';
  const wave = '<span class="buddy-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';

  function answer(result = state) {
    const state = result;
    if (state.status === 'idle') return '';
    if (state.status === 'urgent') return '<div class="companion-card companion-urgent"><h2>You matter. Please talk to someone now.</h2>' +
      '<p>If you are in danger or might hurt yourself, call <a href="tel:112">112</a> or go to the nearest hospital.</p>' +
      '<p>Then tell one person you trust today: a family member, a friend, or a church leader. You do not have to carry this alone.</p></div>';
    if (state.status === 'empty') return '<div class="companion-card"><h2>I couldn’t find that in Abide.</h2><p>Try a feeling, a topic, or a passage. For anything personal or about doctrine, ask your facilitator.</p></div>';
    return state.verses.map(([, reference, text]) => '<figure class="companion-card companion-verse"><blockquote>' + text + '</blockquote><figcaption><span>' + reference + ' · KJV</span>' +
      (speech ? '<button type="button" class="companion-listen" data-listen="' + clean(reference + '. ' + text) + '"><i class="fa-solid fa-volume-high" aria-hidden="true"></i> Listen</button>' : '') + '</figcaption></figure>').join('') +
      state.places.map(place => '<div class="companion-card"><h2>' + place.title + '</h2><p>' + place.detail + '</p><p><a href="' + place.notes + '">Read notes</a> <a href="' + place.room + '">Open room</a></p></div>').join('');
  }

  function markup() {
    return '<div class="companion" data-mood="idle">' +
      '<div class="companion-notch">' + buddy() + wave + '<p class="companion-line" aria-live="polite">' + line() + '</p></div>' +
      '<h1 class="companion-title">Companion</h1><p class="companion-note">I search your class notes and a few Bible verses. I’m not a counsellor or an AI chat.</p><p class="companion-private"><i class="fa-solid fa-lock" aria-hidden="true"></i> What you type stays on this phone.</p>' +
      '<form data-companion><input name="query" maxlength="300" required aria-label="What’s on your mind?" placeholder="What’s on your mind?" autocomplete="off" value="' + clean(state.query) + '"><button class="primary">Ask</button></form>' +
      '<div class="companion-starts">' + starts.map(([prompt, glyph, hint]) => '<button type="button" data-prompt="' + prompt + '"><span class="start-icon"><i class="fa-solid fa-' + glyph + '" aria-hidden="true"></i></span><span><strong>' + prompt + '</strong><small>' + hint + '</small></span></button>').join('') + '</div>' +
      '<div class="companion-results">' + answer() + '</div></div>';
  }

  const speech = 'speechSynthesis' in window;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let turn = 0;

  function setMood(mood) {
    document.querySelector('.companion')?.setAttribute('data-mood', mood);
  }

  // Say a line one word at a time, the way it would sound.
  function say(text, done) {
    const target = document.querySelector('.companion-line');
    const mine = ++turn;
    if (!target) return;
    if (still()) { target.textContent = text; done?.(); return; }
    const words = text.split(' ');
    target.textContent = '';
    words.forEach((word, index) => setTimeout(() => {
      if (mine !== turn || !target.isConnected) return;
      target.textContent = words.slice(0, index + 1).join(' ');
      if (index === words.length - 1) done?.();
    }, index * 70));
  }

  function search(text) {
    state = ask(text);
    const results = document.querySelector('.companion-results');
    const mine = ++turn;
    results.innerHTML = '';
    stopSpeaking();
    const reply = () => {
      if (mine !== turn) return;
      setMood(state.status === 'urgent' ? 'care' : 'speaking');
      say(line(), () => {
        results.innerHTML = answer();
        results.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
        setTimeout(() => setMood(state.status === 'urgent' ? 'care' : 'idle'), 600);
      });
    };
    if (state.status === 'urgent' || still()) reply();
    else { setMood('thinking'); setTimeout(reply, 650); }
  }

  function stopSpeaking() {
    if (!speech) return;
    speechSynthesis.cancel();
    document.querySelectorAll('.companion-listen[aria-pressed="true"]').forEach(button => {
      button.setAttribute('aria-pressed', 'false');
      button.innerHTML = '<i class="fa-solid fa-volume-high" aria-hidden="true"></i> Listen';
    });
  }

  // The eyes blink now and then, and follow the pointer.
  function blink() {
    if (!still()) document.querySelectorAll('.buddy').forEach(face => {
      face.setAttribute('data-blink', '');
      setTimeout(() => face.removeAttribute('data-blink'), 140);
    });
    setTimeout(blink, 2600 + Math.random() * 3200);
  }
  setTimeout(blink, 2000);
  let looking = 0;
  addEventListener('pointermove', event => {
    if (looking || still()) return;
    looking = requestAnimationFrame(() => {
      looking = 0;
      document.querySelectorAll('.buddy').forEach(face => {
        const box = face.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, (event.clientX - box.left - box.width / 2) / 300));
        const y = Math.max(-1, Math.min(1, (event.clientY - box.top - box.height / 2) / 300));
        face.style.setProperty('--look-x', x.toFixed(2));
        face.style.setProperty('--look-y', y.toFixed(2));
      });
    });
  }, { passive: true });
  document.addEventListener('focusin', event => {
    if (event.target.matches('[data-companion] input') && document.querySelector('.companion')?.dataset.mood === 'idle') setMood('listening');
  });
  document.addEventListener('focusout', event => {
    if (event.target.matches('[data-companion] input') && document.querySelector('.companion')?.dataset.mood === 'listening') setMood('idle');
  });
  addEventListener('hashchange', stopSpeaking);

  document.addEventListener('submit', event => {
    if (!event.target.matches('[data-companion]')) return;
    event.preventDefault();
    search(event.target.elements.query.value);
  });
  document.addEventListener('click', event => {
    const listen = event.target.closest('[data-listen]');
    if (listen && speech) {
      const playing = listen.getAttribute('aria-pressed') === 'true';
      stopSpeaking();
      if (playing) { setMood('idle'); return; }
      const utterance = new SpeechSynthesisUtterance(listen.dataset.listen);
      utterance.rate = .95;
      utterance.onend = utterance.onerror = () => { stopSpeaking(); setMood('idle'); };
      listen.setAttribute('aria-pressed', 'true');
      listen.innerHTML = '<i class="fa-solid fa-stop" aria-hidden="true"></i> Stop';
      setMood('speaking');
      speechSynthesis.speak(utterance);
      return;
    }
    const prompt = event.target.closest('[data-prompt]');
    if (!prompt) return;
    document.querySelector('[data-companion] input').value = prompt.dataset.prompt;
    search(prompt.dataset.prompt);
  });


  // The same companion, on every page, the way a support chat sits in the corner.
  const chat = { open: false, mood: 'idle', messages: [] };
  const widget = document.createElement('div');
  widget.className = 'helper';
  widget.innerHTML = '<section class="helper-panel" id="helper-panel" role="dialog" aria-label="Companion" hidden data-mood="idle">' +
    '<header class="helper-head">' + buddy('small') + '<div><strong>Companion</strong><small>Searches Abide and a few verses</small></div>' +
    '<button type="button" class="helper-close" data-helper-close aria-label="Close companion"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></header>' +
    '<div class="helper-log" aria-live="polite"></div>' +
    '<form class="helper-form" data-helper-form><input name="query" maxlength="300" autocomplete="off" aria-label="Ask the companion" placeholder="What’s on your mind?"><button aria-label="Send"><i class="fa-solid fa-arrow-up" aria-hidden="true"></i></button></form>' +
    '</section>' +
    '<button type="button" class="helper-launcher" data-helper-toggle aria-expanded="false" aria-controls="helper-panel">' + buddy('small') + '<span>Ask me</span></button>';
  const panel = widget.querySelector('.helper-panel');
  const log = widget.querySelector('.helper-log');
  const launcher = widget.querySelector('.helper-launcher');

  const bubble = (who, html) => '<div class="helper-msg helper-' + who + '">' + html + '</div>';
  function renderLog() {
    log.innerHTML = bubble('them', '<p>Hi. What’s on your mind today?</p>') +
      (chat.messages.length ? '' : '<div class="helper-prompts">' + prompts.map(prompt => '<button type="button" data-helper-prompt="' + prompt + '">' + prompt + '</button>').join('') + '</div>') +
      chat.messages.map(message => message.who === 'me' ? bubble('me', '<p>' + clean(message.text) + '</p>') :
        bubble('them', '<p>' + message.text + '</p>' + (message.cards || ''))).join('');
    log.scrollTop = log.scrollHeight;
  }
  function setHelperMood(mood) { chat.mood = mood; panel.dataset.mood = mood; }

  function helperAsk(text) {
    const query = text.trim();
    if (!query) return;
    chat.messages.push({ who: 'me', text: query });
    const result = ask(query);
    renderLog();
    const typing = document.createElement('div');
    typing.className = 'helper-msg helper-them helper-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    typing.setAttribute('aria-label', 'Companion is thinking');
    const reply = () => {
      typing.remove();
      chat.messages.push({ who: 'them', text: line(result), cards: answer(result) });
      setHelperMood(result.status === 'urgent' ? 'care' : 'speaking');
      renderLog();
      setTimeout(() => setHelperMood(result.status === 'urgent' ? 'care' : 'idle'), 900);
    };
    if (result.status === 'urgent' || still()) reply();
    else { setHelperMood('thinking'); log.append(typing); log.scrollTop = log.scrollHeight; setTimeout(reply, 700); }
  }

  function setOpen(open) {
    chat.open = open;
    panel.hidden = !open;
    widget.classList.toggle('is-open', open);
    launcher.setAttribute('aria-expanded', open);
    launcher.setAttribute('aria-label', open ? 'Close companion' : 'Open companion');
    if (open) { renderLog(); panel.querySelector('input').focus({ preventScroll: true }); }
    else stopSpeaking();
  }

  widget.addEventListener('click', event => {
    if (event.target.closest('[data-helper-toggle]')) setOpen(!chat.open);
    else if (event.target.closest('[data-helper-close]')) { setOpen(false); launcher.focus(); }
    else if (event.target.closest('[data-helper-prompt]')) helperAsk(event.target.closest('[data-helper-prompt]').dataset.helperPrompt);
  });
  widget.addEventListener('submit', event => {
    event.preventDefault();
    const input = event.target.elements.query;
    helperAsk(input.value);
    input.value = '';
  });
  widget.addEventListener('keydown', event => {
    if (event.key === 'Escape' && chat.open) { setOpen(false); launcher.focus(); }
  });
  panel.addEventListener('focusin', () => { if (chat.mood === 'idle') setHelperMood('listening'); });
  panel.addEventListener('focusout', () => { if (chat.mood === 'listening') setHelperMood('idle'); });
  // The full Companion page already has the face, so the corner one steps aside there.
  const placeHelper = () => {
    const route = location.hash.slice(1);
    widget.dataset.place = route === 'companion' ? 'away' : route.startsWith('room/') ? 'room' : !route || route === 'welcome' || route === 'join' ? 'landing' : 'app';
    if (route === 'companion' && chat.open) setOpen(false);
  };
  addEventListener('hashchange', placeHelper);
  document.body.append(widget);
  placeHelper();

  window.abideCompanion = { markup, ask, buddy };
})();
