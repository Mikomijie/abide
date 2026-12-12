(() => {
  const storageKey = 'abide-learning-v1';
  const day = 86400000;
  const layers = ['Plain words', 'Nigerian example', 'Picture', 'Try it', 'Live it'];
  const lessonTabs = ['Basics', 'Example', 'Picture', 'Try it', 'Live it'];
  const iconAction = (label, action, icon) => '<button type="button" class="lesson-icon" data-learning="' + action +
    '" title="' + label + '" aria-label="' + label + '"><i class="fa-solid fa-' + icon + '" aria-hidden="true"></i></button>';
  const languages = { en: 'English', pcm: 'Pidgin', yo: 'Yoruba' };
  const sample = {
    id: 'faith',
    title: 'Walking by Faith',
    reference: 'Hebrews 11:1',
    source: 'Faith means being sure of what we hope for and certain about what we cannot see. Hebrews 11 gives examples of people who trusted God and acted on that trust.',
    content: {
      en: ['Faith means trusting God even when you cannot see how things will turn out.', 'Think of a student preparing for an exam before seeing the questions. Trust can shape what you do today.', 'Picture someone taking the next step on a path with enough light to see only where to place their foot.', 'Write down a decision you need to make. What would trusting God change about your next step?', 'Share one small act of faith with your class this week.'],
      pcm: ['Faith mean say you trust God even when you never see how everything go be.', 'Think about student wey dey prepare for exam before e see the questions. Wetin you trust fit change wetin you do today.', 'Imagine say you dey waka for road and the light only show where you fit put your next step.', 'Write one decision wey you need make. How trust for God go change your next step?', 'Tell your class one small thing wey you go do by faith this week.'],
      yo: ['Ìgbàgbọ́ túmọ̀ sí gbígbẹ́kẹ̀lé Ọlọ́run, kódà nígbà tí o kò tíì rí bí nǹkan yóò ṣe parí.', 'Ronú nípa akẹ́kọ̀ọ́ tó ń múra sílẹ̀ fún ìdánwò kí ó tó rí àwọn ìbéèrè. Ìgbẹ́kẹ̀lé lè yí ohun tí o ṣe lónìí padà.', 'Fojú inú wo ẹni tó ń rìn lójú ọ̀nà tí ìmọ́lẹ̀ fi ibi tí yóò gbé ẹsẹ̀ rẹ̀ lé hàn nìkan.', 'Kọ ìpinnu kan tí o ní láti ṣe. Báwo ni gbígbẹ́kẹ̀lé Ọlọ́run ṣe lè yí ìgbésẹ̀ rẹ tó kàn padà?', 'Sọ fún kíláàsì rẹ nípa ohun kékeré kan tí o fẹ́ ṣe nípa ìgbàgbọ́ ní ọ̀sẹ̀ yìí.']
    },
    question: 'What does faith help you do when the outcome is uncertain?',
    choices: ['Trust God and take the next step', 'Wait until you know everything', 'Avoid making any decision'],
    correct: 0,
    card: 'What does faith mean in this lesson?',
    answer: 'Trusting God even when you cannot see how things will turn out.',
    published: true
  };
  const defaults = () => ({ classes: [{ title: 'Sunday School', code: 'ABIDE26' }], member: '', joined: '', lessons: [sample], progress: {}, media: [], checkIns: {}, allowNudges: false });
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      return saved ? { ...defaults(), ...saved } : defaults();
    } catch {
      return defaults();
    }
  }
  let data = load();
  let language = 'en';
  let feedback = '';
  const openStudy = (lesson, mode = 'read') => ({ lesson, mode, layer: 0, card: 'prompt', source: null });
  let study = openStudy(sample.id);
  // Which workspace is showing: 'member' or 'facilitator'. One value, not a flag.
  let workspace = 'member';
  let editLesson = '';
  let mediaUrl;

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      feedback = 'This browser could not save your changes.';
    }
  }

  function escapeHtml(value = '') {
    const chars = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(value).replace(/[&<>"']/g, character => chars[character]);
  }

  function database() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('abide-teaching-files', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('files');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function fileOperation(key, file) {
    const db = await database();
    try {
      return await new Promise((resolve, reject) => {
        const transaction = db.transaction('files', file ? 'readwrite' : 'readonly');
        const store = transaction.objectStore('files');
        const request = file ? store.put(file, key) : store.get(key);
        transaction.oncomplete = () => resolve(request.result);
        transaction.onabort = () => reject(transaction.error);
        transaction.onerror = () => reject(transaction.error);
      });
    } finally {
      db.close();
    }
  }

  const id = () => crypto.randomUUID();
  const current = () => data.lessons.find(lesson => lesson.id === study.lesson && lesson.published) || sample;
  const dueLessons = () => data.lessons.filter(lesson => lesson.published && data.progress[lesson.id]?.due <= Date.now());
  const dateLabel = timestamp => new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'Africa/Lagos' }).format(timestamp);
  const progressFor = lesson => data.progress[lesson.id] || { count: 0, correct: 0 };
  const button = (label, action) => '<button type="button" data-learning="' + action + '" class="learn-button">' + label + '</button>';
  const status = () => '<p class="learn-status" role="status">' + escapeHtml(feedback) + '</p>';

  function student() {
    const lesson = current();
    const available = lesson.content[language] ? language : 'en';
    const progress = progressFor(lesson);
    const due = dueLessons();
    const last = lessonTabs.length - 1;
    const recordings = data.media.filter(item => item.published);
    const answered = study.card === 'answer';
    return `<div class="learn-layout">
      <div class="learn-main">
        <section class="learn-card lesson-card" aria-labelledby="lesson-title">
          <div class="lesson-heading">
            <div><h2 id="lesson-title">${escapeHtml(lesson.title)}</h2>
              <p class="lesson-reference">${study.mode === 'review' ? 'Review of ' : ''}${escapeHtml(lesson.reference)}, ${lessonTabs.length} short steps</p></div>
            <div class="lesson-tools">
              <span class="abide-select"><select data-lesson-language aria-label="Language">${Object.entries(languages).map(([key, label]) => `<option value="${key}" ${available === key ? 'selected' : ''} ${lesson.content[key] ? '' : 'disabled'}>${label}</option>`).join('')}</select><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></span>
              ${iconAction('Listen', 'listen', 'headphones')}${iconAction('Save for offline', 'offline', 'download')}
            </div>
          </div>
          <ol class="lesson-steps" aria-label="Lesson steps">${lessonTabs.map((label, index) => `<li><button type="button" data-layer="${index}" aria-label="Step ${index + 1} of ${lessonTabs.length}: ${layers[index]}" ${study.layer === index ? 'aria-current="step"' : ''} class="${index < study.layer ? 'is-past' : ''}"><span class="step-bar" aria-hidden="true"></span>${label}</button></li>`).join('')}</ol>
          <div class="learn-reading" lang="${available}" aria-live="polite">
            ${study.layer === 2 && lesson.id === sample.id ? '<img src="art/chapel-hills.webp" alt="A path through sunlit hills to a chapel" width="1200" height="800" loading="lazy">' : ''}
            <p>${escapeHtml(lesson.content[available][study.layer])}</p>
          </div>
          <div class="lesson-nav">
            ${study.layer > 0 ? `<button type="button" class="ghost-button" data-layer="${study.layer - 1}"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Back</button>` : '<span></span>'}
            ${study.layer < last ? `<button type="button" class="primary" data-layer="${study.layer + 1}">Next: ${lessonTabs[study.layer + 1]} <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button>` :
              progress.completed ? '<span class="lesson-complete"><i class="fa-solid fa-check" aria-hidden="true"></i> Lesson complete</span>' : '<button type="button" class="primary" data-learning="complete">Complete lesson <i class="fa-solid fa-check" aria-hidden="true"></i></button>'}
          </div>
        </section>
        <div class="learn-practice">
          <section class="learn-card" aria-labelledby="quiz-title"><h2 id="quiz-title">Quick check</h2>
            ${lesson.question ? `<form data-learn-form="quiz"><fieldset><legend>${escapeHtml(lesson.question)}</legend>${lesson.choices.map((choice, index) => `<label class="learn-choice"><input type="radio" name="answer" value="${index}" required><span>${escapeHtml(choice)}</span></label>`).join('')}</fieldset><button class="primary">Check answer</button></form>` : '<p>No quiz has been added for this lesson.</p>'}
          </section>
          <section class="learn-card flashcard${answered ? ' is-flipped' : ''}" aria-labelledby="card-title"><h2 id="card-title">Remember it</h2>
            <p class="flashcard-face">${escapeHtml(answered ? lesson.answer : lesson.card)}</p>
            <div class="learn-actions">${answered ? button('Again tomorrow', 'again') + button('Got it', 'known') : button('Reveal answer', 'flip')}${button('<i class="fa-solid fa-image" aria-hidden="true"></i> Verse card', 'verse')}</div>
          </section>
        </div>
        <section class="learn-card" aria-labelledby="ask-title"><h2 id="ask-title">Ask about this lesson</h2>
          <form data-learn-form="question" class="learn-ask"><input name="question" required maxlength="250" aria-label="Your question" placeholder="What does Hebrews 11 say about Noah?"><button class="primary">Find in the source</button></form>
          ${study.source ? `<blockquote class="learn-source">${escapeHtml(study.source.answer)}</blockquote>${study.source.from ? `<small>From ${escapeHtml(study.source.from)}</small>` : ''}` : '<p class="learn-hint">Answers come only from the lesson’s approved source, never made up.</p>'}
        </section>
        ${recordings.length ? `<section class="learn-card"><h2>Recordings and teaching files</h2><ul class="learn-list">${recordings.map(item => `<li><button type="button" data-media="${item.id}">${escapeHtml(item.title)}</button></li>`).join('')}</ul><div data-media-player></div></section>` : ''}
      </div>
      <aside class="learn-sidebar" aria-label="Your progress">
        <section class="learn-card"><h2>Your class</h2>
          ${data.member ? `<p class="learn-member"><span class="avatar" style="--avatar:#e4f180" aria-hidden="true">${escapeHtml(data.member.slice(0, 1).toUpperCase())}</span><span><strong>${escapeHtml(data.member)}</strong><small>${escapeHtml(data.classes.find(item => item.code === data.joined)?.title || 'Sunday School')}</small></span></p>` :
            '<form data-learn-form="join"><label>Your name<input name="member" maxlength="60" required autocomplete="given-name"></label><label>Class code<input name="code" maxlength="20" required placeholder="ABIDE26" autocapitalize="characters"></label><button class="primary">Join class</button></form>'}
          <label class="learn-check"><input type="checkbox" data-nudge-opt-in ${data.allowNudges ? 'checked' : ''}> Let my facilitator remind me</label>
        </section>
        <section class="learn-card"><h2>Lessons</h2>
          <ul class="learn-list">${data.lessons.filter(item => item.published).map(item => `<li><button type="button" data-lesson="${item.id}" aria-current="${item.id === lesson.id}"><span>${escapeHtml(item.title)}</span><small>${data.progress[item.id]?.completed ? '<i class="fa-solid fa-check" aria-hidden="true"></i> Done' : 'To study'}</small></button></li>`).join('')}</ul>
          <p class="learn-reviews">${due.length ? `<strong>${due.length} review${due.length > 1 ? 's' : ''} due.</strong>` : progress.due ? `Next review on ${dateLabel(progress.due)}.` : 'Finish a lesson and Abide will bring it back for review.'}</p>
          ${due.length ? button('Start review', 'review') : ''}
        </section>
      </aside>
    </div>`;
  }

  function facilitator() {
    const draft = data.lessons.find(item => item.id === editLesson);
    const field = name => escapeHtml(draft?.[name] || '');
    return `<div class="learn-layout">
      <aside class="learn-card"><h2>Class codes</h2><ul class="learn-list">${data.classes.map(item => `<li>${escapeHtml(item.title)} <strong>${escapeHtml(item.code)}</strong></li>`).join('')}</ul>
        <form data-learn-form="class"><label>Class name<input name="title" maxlength="80" required></label><button class="primary">Create class code</button></form>
        <h2>Check-in list</h2>
        ${data.member && dueLessons().length ? `<p>${escapeHtml(data.member)} has ${dueLessons().length} overdue review(s).</p>
          ${data.allowNudges ? '<a class="learn-button" href="https://wa.me/?text=' + encodeURIComponent('Hi! There’s a lesson review waiting in Abide whenever you have a moment.') + '" target="_blank" rel="noopener">Open WhatsApp nudge</a>' : '<p>Reminders have not been enabled for this member.</p>'}
          ${button(data.checkIns[data.member] ? 'Check-in noted' : 'Mark checked in', 'checked-in')}` : '<p>No overdue reviews in this browser.</p>'}
      </aside>
      <div class="learn-main">
        <section class="learn-card"><h2>Upload teaching</h2>
          <form data-learn-form="upload"><label>Title<input name="title" maxlength="120" required></label><label>Teaching file<input type="file" name="file" accept="video/*,audio/*,image/*,.pdf,.doc,.docx,.txt" required></label><button class="primary">Save file</button></form>
          <ul class="learn-list">${data.media.map(item => `<li>${escapeHtml(item.title)} · ${item.published ? 'Published' : 'Private draft'} <button type="button" class="learn-button" data-publish-media="${item.id}">${item.published ? 'Unpublish' : 'Publish'}</button></li>`).join('')}</ul>
        </section>
        <section class="learn-card"><h2>${draft ? 'Edit lesson' : 'Create a lesson'}</h2><p>Write a draft from your teaching, then review and publish it. Automatic drafting needs the server-side AI integration.</p>
          <form data-learn-form="lesson">
            <label>Title<input name="title" maxlength="120" value="${field('title')}" required></label>
            <label>Scripture or source reference<input name="reference" maxlength="180" value="${field('reference')}" required></label>
            <label>Approved source excerpt<textarea name="source" rows="4" maxlength="12000" required>${field('source')}</textarea></label>
            ${Object.entries(languages).map(([key,label]) => `<details ${key === 'en' ? 'open' : ''}><summary>${label} lesson layers</summary>${layers.map((layer,index) => `<label>${layer}<textarea name="${key}-${index}" rows="2" maxlength="2000" ${key === 'en' ? 'required' : ''}>${escapeHtml(draft?.content[key]?.[index] || '')}</textarea></label>`).join('')}</details>`).join('')}
            <label>Quiz question<input name="question" maxlength="250" value="${field('question')}"></label>
            <label>Correct answer<input name="correct" maxlength="180" value="${escapeHtml(draft?.choices[0] || '')}"></label>
            <label>Alternative answer<input name="alternative" maxlength="180" value="${escapeHtml(draft?.choices[1] || '')}"></label>
            <label>Flashcard prompt<input name="card" maxlength="250" value="${field('card')}" required></label>
            <label>Flashcard answer<input name="answer" maxlength="400" value="${field('answer')}" required></label>
            <button class="primary">Save lesson draft</button>
          </form>
          <h3>Review and publish</h3>
          <ul class="learn-list">${data.lessons.filter(item => item.id !== sample.id).map(item => `<li><details><summary>${escapeHtml(item.title)} · ${item.published ? 'Published' : 'Draft'}</summary><p>${escapeHtml(item.source)}</p><ol>${item.content.en.map(layer => '<li>' + escapeHtml(layer) + '</li>').join('')}</ol><button type="button" class="learn-button" data-edit-lesson="${item.id}">Edit draft</button> <button type="button" class="learn-button" data-publish-lesson="${item.id}">${item.published ? 'Unpublish' : 'Publish reviewed lesson'}</button></details></li>`).join('')}</ul>
        </section>
      </div>
    </div>`;
  }

  function markup() {
    return `<div id="abide-learning">
      <div class="learn-top">
        <div><h1>Learn</h1><p>Study this week’s lesson in five short steps, check it, and come back when a review is due.</p></div>
        <div class="learn-switch" role="group" aria-label="Workspace">
          <button type="button" data-learning="member" aria-pressed="${workspace === 'member'}">Member</button>
          <button type="button" data-learning="facilitator" aria-pressed="${workspace === 'facilitator'}">Facilitator</button>
        </div>
      </div>
      ${status()}${workspace === 'facilitator' ? facilitator() : student()}
      <p class="learn-local"><i class="fa-solid fa-lock" aria-hidden="true"></i> This preview keeps everything in this browser.</p></div>`;
  }

  function refresh() {
    const container = document.querySelector('#abide-learning');
    if (!container) return;
    const focused = document.activeElement;
    const action = focused?.dataset.learning;
    const layer = focused?.dataset.layer;
    container.outerHTML = markup();
    if (action) document.querySelector('[data-learning="' + action + '"]')?.focus({ preventScroll: true });
    else if (layer !== undefined) document.querySelector('[data-layer="' + layer + '"]')?.focus({ preventScroll: true });
  }

  function schedule(lesson, known) {
    const progress = progressFor(lesson);
    const count = known ? progress.count + 1 : 0;
    data.progress[lesson.id] = { ...progress, completed: true, count, due: Date.now() + day * (known ? [1, 3, 7, 14, 30][Math.min(count - 1, 4)] : 1) };
    save();
    feedback = 'Next review saved.';
    study.mode = 'read';
    study.card = 'prompt';
  }

  async function openMedia(key) {
    const player = document.querySelector('[data-media-player]');
    const file = await fileOperation(key);
    if (!file || !player?.isConnected) return;
    if (mediaUrl) URL.revokeObjectURL(mediaUrl);
    mediaUrl = URL.createObjectURL(file);
    const type = file.type.split('/')[0];
    const viewer = document.createElement(['video', 'audio', 'image'].includes(type) ? (type === 'image' ? 'img' : type) : 'a');
    if (type === 'video' || type === 'audio') {
      viewer.controls = true;
      viewer.src = mediaUrl;
    } else if (type === 'image') {
      viewer.src = mediaUrl;
      viewer.alt = data.media.find(item => item.id === key)?.title || '';
    } else {
      viewer.href = mediaUrl;
      viewer.download = file.name;
      viewer.textContent = 'Download teaching file';
    }
    player.replaceChildren(viewer);
  }

  function verseCard(lesson) {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e4f192';
    ctx.fillRect(0, 0, 900, 900);
    ctx.fillStyle = '#252219';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('Abide', 66, 115);
    ctx.font = '44px Georgia';
    const words = lesson.answer.split(/\s+/);
    let line = '';
    let y = 260;
    for (const word of words) {
      if (ctx.measureText(line + ' ' + word).width > 760 && line) {
        ctx.fillText(line, 66, y, 760);
        y += 57;
        line = word;
      } else {
        line += (line ? ' ' : '') + word;
      }
    }
    ctx.fillText(line, 66, y, 760);
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(lesson.reference + ' · Lesson reflection', 66, 820, 760);
    canvas.toBlob(blob => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'abide-verse-card.png';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }

  document.addEventListener('click', async event => {
    const target = event.target.closest('#abide-learning button');
    if (!target) return;
    const action = target.dataset.learning;
    const lesson = current();
    if (target.dataset.media) {
      try { await openMedia(target.dataset.media); }
      catch { feedback = 'Unable to open this file.'; refresh(); }
      return;
    }
    if (target.dataset.editLesson) {
      editLesson = target.dataset.editLesson;
      refresh();
      document.querySelector('[data-learn-form="lesson"] input')?.focus();
      return;
    }
    if (target.dataset.publishLesson || target.dataset.publishMedia) {
      const item = target.dataset.publishLesson ? data.lessons.find(entry => entry.id === target.dataset.publishLesson) : data.media.find(entry => entry.id === target.dataset.publishMedia);
      if (item) { item.published = !item.published; save(); refresh(); }
      return;
    }
    if (target.dataset.lesson) {
      study = openStudy(target.dataset.lesson);
    } else if (target.dataset.layer !== undefined) {
      study.layer = Number(target.dataset.layer);
    } else if (action === 'member' || action === 'facilitator') {
      workspace = action;
      feedback = '';
    } else if (action === 'listen') {
      const available = lesson.content[language] ? language : 'en';
      const locale = { en: 'en', pcm: 'pcm', yo: 'yo' }[available];
      const voice = window.speechSynthesis?.getVoices().find(item => item.localService && item.lang.toLowerCase().split('-')[0] === locale);
      if (voice) {
        const speech = new SpeechSynthesisUtterance(lesson.content[available].join(' '));
        speech.voice = voice;
        speech.lang = voice.lang;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(speech);
        feedback = 'Reading the lesson aloud.';
      } else {
        feedback = 'This device does not have an offline voice for this language.';
      }
    } else if (action === 'offline') {
      try {
        if (!('serviceWorker' in navigator) || !navigator.serviceWorker.controller) throw new Error();
        const cache = await caches.open('abide-lessons-v1');
        await cache.add(new URL('art/chapel-hills.webp', location.href));
        save();
        feedback = 'Lesson text and image are ready on this device.';
      } catch { feedback = 'Offline storage is unavailable. Keep the lesson open and try again.'; }
    } else if (action === 'complete' || action === 'known' || action === 'again') {
      if (action === 'complete' && progressFor(lesson).completed) return;
      schedule(lesson, action === 'known');
    } else if (action === 'review') {
      study = openStudy(dueLessons()[0]?.id || lesson.id, 'review');
    } else if (action === 'flip') {
      study.card = study.card === 'prompt' ? 'answer' : 'prompt';
    } else if (action === 'verse') {
      verseCard(lesson);
      return;
    } else if (action === 'checked-in') {
      data.checkIns[data.member] = Date.now();
      save();
      feedback = 'Check-in noted on this device.';
    } else return;
    refresh();
  });

  document.addEventListener('change', event => {
    if (event.target.matches('[data-lesson-language]')) {
      language = event.target.value;
      refresh();
      document.querySelector('[data-lesson-language]')?.focus();
    } else if (event.target.matches('[data-nudge-opt-in]')) {
      data.allowNudges = event.target.checked;
      save();
    }
  });

  document.addEventListener('submit', async event => {
    const form = event.target.closest('[data-learn-form]');
    if (!form) return;
    event.preventDefault();
    const fields = new FormData(form);
    const value = name => String(fields.get(name) ?? '').trim();
    const lesson = current();
    const action = form.dataset.learnForm;
    if (action === 'join') {
      const code = value('code').toUpperCase();
      if (data.classes.some(item => item.code === code) && value('member')) {
        data.member = value('member');
        data.joined = code;
        feedback = 'You joined the class on this device.';
        save();
      } else feedback = 'Check your name and class code.';
    } else if (action === 'class') {
      const code = id().replace(/-/g, '').slice(0, 8).toUpperCase();
      data.classes.push({ title: value('title'), code });
      feedback = 'Class code created on this device.';
      save();
    } else if (action === 'lesson') {
      const content = {};
      for (const language of Object.keys(languages)) {
        const parts = layers.map((_, index) => value(language + '-' + index));
        if (parts.every(Boolean)) content[language] = parts;
        else if (language === 'en' || parts.some(Boolean)) {
          feedback = 'Complete all five layers for each language you include.';
          const globalStatus = document.querySelector('#abide-learning > [role="status"]');
          if (globalStatus) globalStatus.textContent = feedback;
          return;
        }
      }
      const choices = [value('correct'), value('alternative')];
      if (value('question') && choices.some(choice => !choice)) {
        feedback = 'Add both answers for the quiz question.';
        form.insertAdjacentHTML('beforebegin', status());
        return;
      }
      const updated = { id: editLesson || id(), title: value('title'), reference: value('reference'), source: value('source'), content, published: false, question: value('question'), choices, correct: 0, card: value('card'), answer: value('answer') };
      const index = data.lessons.findIndex(item => item.id === editLesson);
      if (index < 0) data.lessons.push(updated);
      else data.lessons[index] = updated;
      editLesson = '';
      feedback = 'Draft saved for review.';
      save();
    } else if (action === 'upload') {
      const file = fields.get('file');
      if (!file?.size || file.size > 100 * 1024 * 1024) {
        feedback = 'Choose a file up to 100 MB.';
        form.insertAdjacentHTML('beforebegin', status());
        return;
      }
      const key = id();
      const submit = form.querySelector('button');
      submit.disabled = true;
      try {
        await fileOperation(key, file);
        data.media.push({ id: key, title: value('title'), published: false });
        feedback = 'Teaching file saved as a draft.';
        save();
      } catch { feedback = 'This browser couldn’t save the teaching file.'; }
    } else if (action === 'question') {
      const ignored = new Set(['what', 'does', 'with', 'this', 'that', 'about', 'which', 'when', 'where', 'please', 'explain']);
      const terms = [...new Set(value('question').toLowerCase().match(/\p{L}{4,}/gu) || [])].filter(term => !ignored.has(term));
      const sentences = lesson.source.split(/(?<=[.!?])\s+|\n+/).filter(Boolean);
      const match = sentences.find(sentence => terms.length && terms.every(term => sentence.toLowerCase().includes(term)));
      study.source = match ? { answer: match, from: lesson.reference } : { answer: 'Ask your facilitator. I couldn’t find a supporting excerpt in this lesson.', from: '' };
      feedback = '';
    } else if (action === 'quiz') {
      const correct = Number(value('answer')) === lesson.correct;
      const progress = progressFor(lesson);
      data.progress[lesson.id] = { ...progress, correct: progress.correct + Number(correct) };
      feedback = correct ? 'That’s right. Nice work!' : 'Give it another try. The Plain words layer can help.';
      save();
    }
    refresh();
    document.querySelector('#abide-learning [role="status"]')?.scrollIntoView({ block: 'nearest' });
  });

  window.abideLearning = { markup };
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('service-worker.js').catch(() => {});
  }
})();
