// Companion: searches Abide's own rooms and notes, plus a short list of KJV verses by need.
// Nothing typed here is saved or sent anywhere.
(() => {
const verses = [
    ['anxious anxiety worry worried fear afraid scared stress stressed exam', 'Philippians 4:6', 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.',
      'Pastor Nicholas told us about a trader at Balogun market who used to count her profit three times every night before closing, hands shaking, scared the light would go and her goods would spoil. One night she just stopped counting and prayed instead. She said it was the first night in months she actually slept.',
      ['Name the actual worry out loud, even just to yourself.', 'Say thank You before you ask for anything, it steadies the heart first.']],
    ['sad grief grieving loss lost died death heartbroken lonely alone cry depress depressed depression', 'Psalm 34:18', 'The Lord is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.',
      'Pastor Nicholas talked about a man who used to sit at the very back of the hall, arms folded, greeting nobody. After a few weeks somebody finally sat beside him and just said, I noticed you weren\u2019t here last Sunday. He told us later that those few words carried him through the worst month of his life.',
      ['Tell one real person today, even in one sentence, you weren\u2019t meant to hold this alone.', 'Come back here anytime, nothing you say is judged.']],
    ['weak strength discouraged give up hopeless job money struggle struggling', 'Isaiah 41:10', 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.',
      'Pastor Nicholas used the story of a big freezer in a provisions shop. NEPA takes the light at two in the afternoon, and for hours nothing looks different, the ice is still hard. By evening the ice is soft, and by night the fish is spoiling. The freezer didn\u2019t become bad, it just lost its connection. He said we are the same, the strength was never ours to begin with.',
      ['Name one small thing that normally keeps you close to Him, and do just that one thing today.', 'It is okay to come back slowly, one honest sentence is enough to start.']],
    ['tired exhausted burnout overwhelmed rest sleep burden', 'Matthew 11:28', 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.',
      'Pastor Nicholas once pointed at a woman in the front row who runs her own shop and said, When last did you sit down and do absolutely nothing, and not feel guilty about it? The whole hall went quiet. He said Jesus is not asking you to work harder for Him, He is asking you to come and finally rest.',
      ['Put down one task today that can genuinely wait.', 'Sit somewhere quiet for five minutes before you sleep tonight, and just breathe.']],
    ['decide decision confused guidance direction choose wisdom career', 'James 1:5', 'If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.',
      'Pastor Nicholas told us about a young man choosing between two job offers, asking everybody in his family for their opinion until he was more confused than when he started. Pastor told him, You have asked ten people and not asked God once. He said God does not get tired of being asked, and He does not mock you for not knowing.',
      ['Write down what you actually know for certain about the decision, and what you don\u2019t.', 'Ask one wise person you trust, not ten, then be still and decide.']],
    ['guilt guilty sin ashamed shame forgive forgiveness mistake', '1 John 1:9', 'If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.',
      'Pastor Nicholas told the story of jollof rice at a party. Nobody pays at the gate, somebody just hands you a full plate. He said grace is like that plate, already given, not something you earned, and not something one mistake can take back. When he corrects someone in love, he said, that person has not lost their seat at the table, they are just learning how the family lives.',
      ['Say the honest sentence to God first, before anyone else.', 'Let one person who loves you know, shame grows in silence and shrinks in the open.']]
  ];
  const urgent = /suicid|kill(ing)? (myself|me)\b|end (my|it all)|want(ed)? to die|wan die|self[- ]?harm|hurt(ing)? myself|(abus|rap|beat|molest)(e|ed|es|ing)? me\b|(being|been) (abused|raped|beaten)/i;
  const ignored = new Set(['what', 'where', 'when', 'with', 'about', 'that', 'this', 'have', 'feel', 'feeling', 'need', 'help', 'please', 'want', 'verse', 'bible', 'some', 'from', 'does']);
  const starts = [
    ['I feel anxious', 'cloud-rain', 'A verse for a heavy mind'],
    ['I need to make a decision', 'signs-post', 'Asking God for wisdom'],
    ['Walking by faith', 'book-bible', 'This Sunday’s lesson'],
    ['I feel alone', 'hand-holding-heart', 'You are not by yourself']
  ];
  // Follow-ups offered after an answer, one per topic the verses cover.
  const followUps = ['I feel anxious', 'I feel alone', 'I feel weak', 'I feel tired', 'I need to make a decision', 'I feel guilty', 'Walking by faith'];
  const clean = value => String(value).replace(/[&<>"']/g, character => '&#' + character.charCodeAt(0) + ';');
  const speech = 'speechSynthesis' in window;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  // What the companion says before the cards appear.
  function line(state) {
    if (state.status === 'idle') return 'Hi. What’s on your mind today?';
    if (state.status === 'urgent') return 'I’m really glad you told me. Please talk to someone now.';
    if (state.status === 'empty') return 'I couldn’t find that in Abide yet. Try a feeling, a topic or a passage.';
    if (state.verses.length) return state.verses.length > 1 ? 'A couple of things come to mind for that.' : 'Someone\u2019s probably felt exactly this before you.';
    return 'I found this in your class notes.';
  }

  const buddy = (size = '') => '<span class="buddy' + (size ? ' buddy-' + size : '') + '" aria-hidden="true"><i class="buddy-eye"></i><i class="buddy-eye"></i></span>';

  function answer(state) {
    if (state.status === 'idle') return '';
    if (state.status === 'urgent') return '<div class="companion-card companion-urgent"><h2>You matter. Please talk to someone now.</h2>' +
      '<p>If you are in danger or might hurt yourself, call <a href="tel:112">112</a> or go to the nearest hospital.</p>' +
      '<p>Then tell one person you trust today: a family member, a friend, or a church leader. You do not have to carry this alone.</p></div>';
    if (state.status === 'empty') return '<div class="companion-card"><h2>I couldn’t find that in Abide.</h2><p>Try a feeling, a topic, or a passage. For anything personal or about doctrine, ask your facilitator.</p></div>';
    return state.verses.map(([, reference, text, pastor, steps]) => '<figure class="companion-card companion-verse">' +
      '<blockquote>' + text + '</blockquote><figcaption><span>' + reference + ' (KJV)</span>' +
      (speech ? '<button type="button" class="companion-listen" data-listen="' + clean(reference + '. ' + text) + '"><i class="fa-solid fa-volume-high" aria-hidden="true"></i> Listen</button>' : '') + '</figcaption>' +
      (pastor ? '<p class="companion-pastor">' + pastor + '</p>' : '') +
      (steps && steps.length ? '<p class="companion-try">Try this</p><ul class="companion-steps">' + steps.map(s => '<li>' + s + '</li>').join('') + '</ul>' : '') +
      '</figure>').join('') +
      state.places.map(place => '<div class="companion-card"><h2>' + place.title + '</h2><p>' + place.detail + '</p><p><a href="' + place.notes + '">Read notes</a> <a href="' + place.room + '">Open room</a></p></div>').join('');
  }

  // Each piece of the companion is one named value, never a set of flags:
  //   view     'closed' | 'open' (corner panel) | 'full' (whole screen)
  //   mood     'idle' | 'listening' | 'thinking' | 'speaking' | 'care'
  //   speaking null, or the text being read aloud
  const chat = { view: 'closed', mood: 'idle', speaking: null, messages: [] };

  const widget = document.createElement('div');
  widget.className = 'helper';
  widget.dataset.view = 'closed';
  widget.innerHTML = '<section class="helper-panel" id="helper-panel" role="dialog" aria-label="Companion" data-mood="idle">' +
    '<header class="helper-head">' + buddy('small') + '<span class="helper-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span><div><strong>Companion</strong><small class="helper-says"></small></div>' +
    '<button type="button" class="helper-icon" data-helper-size></button>' +
    '<button type="button" class="helper-icon" data-helper-close aria-label="Close companion"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></header>' +
    '<div class="helper-log" aria-live="polite"></div>' +
    '<form class="helper-form"><input name="query" maxlength="300" autocomplete="off" aria-label="Ask the companion" placeholder="A feeling, a topic or a passage"><button aria-label="Send"><i class="fa-solid fa-arrow-up" aria-hidden="true"></i></button></form>' +
    '<p class="helper-private"><i class="fa-solid fa-lock" aria-hidden="true"></i> What you type stays on this phone.</p>' +
    '</section>' +
    '<button type="button" class="helper-launcher" data-helper-toggle aria-controls="helper-panel">' + buddy('small') + '<span>Ask me</span></button>';
  const panel = widget.querySelector('.helper-panel');
  const log = widget.querySelector('.helper-log');
  const launcher = widget.querySelector('.helper-launcher');
  const sizeButton = widget.querySelector('[data-helper-size]');

  const bubble = (who, html) => '<div class="helper-msg helper-' + who + '">' + html + '</div>';
  const startCards = '<div class="helper-starts">' + starts.map(([prompt, glyph, hint]) =>
    '<button type="button" data-helper-prompt="' + prompt + '"><span class="start-icon"><i class="fa-solid fa-' + glyph + '" aria-hidden="true"></i></span><span><strong>' + prompt + '</strong><small>' + hint + '</small></span></button>').join('') + '</div>';

  // A message from the companion is typed out word by word, so it reads like speech.
  // message.shown counts the words on screen; cards and suggestions wait until the line is finished.
  // Bubbles are added once and then updated in place: rebuilding them replays their entrance, which twitches.
  const addToLog = html => { log.insertAdjacentHTML('beforeend', html); return log.lastElementChild; };

  function typeInto(message) {
    if (message.finished) return;
    const words = message.text.split(' ');
    const done = message.shown >= words.length;
    message.node.querySelector('p').innerHTML = words.slice(0, message.shown).join(' ') + (done ? '' : '<span class="helper-caret" aria-hidden="true"></span>');
    if (!done) return;
    message.finished = true;
    message.node.insertAdjacentHTML('beforeend', message.cards);
    if (message.next.length) message.node.insertAdjacentHTML('afterend', '<div class="helper-next" role="group" aria-label="Suggestions">' + message.next.map(text =>
      '<button type="button" data-helper-prompt="' + text + '">' + text + '</button>').join('') + '</div>');
    renderListen();
  }

  function renderLog() {
    const last = chat.messages.at(-1);
    if (!log.firstElementChild) addToLog(bubble('them', '<p>Hi. What’s on your mind today?</p>'));
    if (chat.messages.length) log.querySelector('.helper-starts')?.remove();
    else if (!log.querySelector('.helper-starts')) addToLog(startCards);
    log.querySelector('.helper-typing')?.remove();
    chat.messages.forEach(message => {
      message.node ||= addToLog(bubble(message.who, message.who === 'me' ? '<p>' + clean(message.text) + '</p>' : '<p></p>'));
      if (message.who === 'them') typeInto(message);
    });
    log.setAttribute('aria-busy', String(Boolean(last && last.who === 'them' && last.shown < last.text.split(' ').length)));
    log.scrollTop = log.scrollHeight;
  }

  // The subtitle says what the face is doing, so the mood reads without the animation.
  const moodLine = { idle: 'Class notes and a few verses', listening: 'Listening', thinking: 'Looking through Abide', speaking: 'Talking', care: 'Here with you' };
  function setMood(mood) {
    chat.mood = mood;
    panel.dataset.mood = mood;
    panel.querySelector('.helper-says').textContent = moodLine[mood];
  }

  // What to offer next: topics not asked yet. The verse card already has its own Listen button.
  function suggestions(result) {
    if (result.status === 'urgent') return [];
    const asked = new Set(chat.messages.filter(message => message.who === 'me').map(message => message.text.toLowerCase()));
    const fresh = followUps.filter(text => !asked.has(text.toLowerCase()) && !(result.verses || []).some(([topics]) => topics.includes(text.split(' ').at(-1))));
    return fresh.slice(0, 3);
  }

  function helperAsk(text) {
    const result = ask(text);
    if (result.status === 'idle') return;
    // A new question finishes any reply still being typed.
    chat.messages.forEach(message => { if (message.who === 'them') message.shown = Infinity; });
    chat.messages.push({ who: 'me', text: result.query });
    stopSpeaking();
    renderLog();
    const settled = result.status === 'urgent' ? 'care' : 'idle';
    const reply = () => {
      const message = { who: 'them', text: line(result), cards: answer(result), next: suggestions(result), shown: 0 };
      const total = message.text.split(' ').length;
      chat.messages.push(message);
      setMood(settled === 'care' ? 'care' : 'speaking');
      const step = () => {
        if (chat.messages.at(-1) !== message) return;
        message.shown += 1;
        renderLog();
        if (message.shown < total) setTimeout(step, 85);
        else setTimeout(() => { if (chat.mood === 'speaking') setMood(settled); }, 400);
      };
      if (still()) { message.shown = total; renderLog(); setMood(settled); } else step();
    };
    if (result.status === 'urgent' || still()) { reply(); return; }
    setMood('thinking');
    log.insertAdjacentHTML('beforeend', '<div class="helper-msg helper-them helper-typing" aria-label="Companion is thinking"><span></span><span></span><span></span></div>');
    log.scrollTop = log.scrollHeight;
    setTimeout(reply, 700);
  }

  // One function moves between views; everything visible follows from chat.view.
  function setView(view) {
    const from = chat.view;
    chat.view = view;
    widget.dataset.view = view;
    document.documentElement.classList.toggle('helper-full', view === 'full');
    launcher.setAttribute('aria-expanded', view !== 'closed');
    launcher.setAttribute('aria-label', view === 'closed' ? 'Open companion' : 'Close companion');
    sizeButton.setAttribute('aria-label', view === 'full' ? 'Shrink companion' : 'Open companion full screen');
    sizeButton.innerHTML = '<i class="fa-solid fa-' + (view === 'full' ? 'down-left-and-up-right-to-center' : 'up-right-and-down-left-from-center') + '" aria-hidden="true"></i>';
    if (view === 'closed') { stopSpeaking(); if (from !== 'closed') launcher.focus({ preventScroll: true }); return; }
    if (from === 'closed') { renderLog(); panel.querySelector('input').focus({ preventScroll: true }); }
  }

  function stopSpeaking() {
    if (!speech || chat.speaking === null) return;
    chat.speaking = null;
    speechSynthesis.cancel();
    renderListen();
  }
  // Listen buttons show the speaking value; they never hold it.
  function renderListen() {
    document.querySelectorAll('[data-listen]').forEach(button => {
      const on = chat.speaking === button.dataset.listen;
      button.setAttribute('aria-pressed', on);
      button.innerHTML = '<i class="fa-solid fa-' + (on ? 'stop' : 'volume-high') + '" aria-hidden="true"></i> ' + (on ? 'Stop' : 'Listen');
    });
  }
  function listen(text) {
    const same = chat.speaking === text;
    stopSpeaking();
    if (same) { setMood('idle'); return; }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = .95;
    utterance.onend = utterance.onerror = () => { if (chat.speaking === text) { chat.speaking = null; renderListen(); setMood('idle'); } };
    chat.speaking = text;
    renderListen();
    setMood('speaking');
    speechSynthesis.speak(utterance);
  }

  widget.addEventListener('click', event => {
    if (event.target.closest('[data-helper-toggle]')) setView(chat.view === 'closed' ? 'open' : 'closed');
    else if (event.target.closest('[data-helper-close]')) setView('closed');
    else if (event.target.closest('[data-helper-size]')) setView(chat.view === 'full' ? 'open' : 'full');
    else if (event.target.closest('[data-helper-prompt]')) helperAsk(event.target.closest('[data-helper-prompt]').dataset.helperPrompt);
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-listen]');
    if (button && speech) listen(button.dataset.listen);
  });
  widget.addEventListener('submit', event => {
    event.preventDefault();
    const input = event.target.elements.query;
    helperAsk(input.value);
    input.value = '';
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && chat.view !== 'closed') setView('closed');
  });
  panel.addEventListener('focusin', () => { if (chat.mood === 'idle') setMood('listening'); });
  panel.addEventListener('focusout', () => { if (chat.mood === 'listening') setMood('idle'); });

  // Where the launcher sits depends only on the route.
  const place = () => {
    const route = location.hash.slice(1);
    widget.dataset.place = route.startsWith('room/') ? 'room' : !route || route === 'welcome' || route === 'join' ? 'landing' : 'app';
    stopSpeaking();
  };
  addEventListener('hashchange', place);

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
        face.style.setProperty('--look-x', Math.max(-1, Math.min(1, (event.clientX - box.left - box.width / 2) / 300)).toFixed(2));
        face.style.setProperty('--look-y', Math.max(-1, Math.min(1, (event.clientY - box.top - box.height / 2) / 300)).toFixed(2));
      });
    });
  }, { passive: true });

  document.body.append(widget);
  place();
  setView('closed');
  setMood('idle');

  window.abideCompanion = { open: view => setView(view || 'open') };
})();
