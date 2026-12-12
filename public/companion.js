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
  function line() {
    if (state.status === 'idle') return 'Hi. What’s on your mind today?';
    if (state.status === 'urgent') return 'I’m really glad you told me. Please talk to someone now.';
    if (state.status === 'empty') return 'I couldn’t find that in Abide yet. Try a feeling, a topic or a passage.';
    if (state.verses.length) return state.verses.length > 1 ? 'Here are a few verses for that.' : 'Here’s what Scripture says about that.';
    return 'I found this in your class notes.';
  }

  const buddy = (size = '') => '<span class="buddy' + (size ? ' buddy-' + size : '') + '" aria-hidden="true"><i class="buddy-eye"></i><i class="buddy-eye"></i></span>';
  const wave = '<span class="buddy-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';

  function answer() {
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
      '<h1 class="companion-title">Companion</h1><p class="companion-note">I search Abide and a few Bible verses. I’m not a counsellor or an AI chat, and what you type stays on this screen.</p>' +
      '<form data-companion><input name="query" maxlength="300" required aria-label="What’s on your mind?" placeholder="What’s on your mind?" autocomplete="off" value="' + clean(state.query) + '"><button class="primary">Ask</button></form>' +
      '<div class="companion-prompts">' + prompts.map(prompt => '<button type="button" data-prompt="' + prompt + '">' + prompt + '</button>').join('') + '</div>' +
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

  window.abideCompanion = { markup, ask, buddy };
})();
