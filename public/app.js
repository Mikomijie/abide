const events = [
  { title: 'Evening Fellowship', time: '15 minutes', kind: 'Fellowship', icon: 'hands-praying', color: '#f9dea2', passage: 'Psalm 133:1', prompt: 'Share one thing you are grateful for this week.' },
  { title: 'Walking by Faith', time: 'Sunday, 9:00 AM WAT', kind: 'Sunday School', icon: 'book-bible', color: '#e5dbff', passage: 'Hebrews 11:1–6', prompt: 'What does trusting God look like in your week?' },
  { title: 'Ministry Team Meeting', time: 'Tuesday, 7:00 PM WAT', kind: 'Church Meeting', icon: 'people-group', color: '#d9edb9', passage: 'Meeting agenda', prompt: 'Review Sunday’s plans and confirm who is leading each activity.' },
  { title: 'Midweek Prayer', time: 'Wednesday, 6:30 PM WAT', kind: 'Fellowship', icon: 'hands-praying', color: '#f9dea2', passage: 'Philippians 4:6', prompt: 'Take a moment to pray for someone in your community.' }
];

const roomIds = ['evening-fellowship', 'sunday-school', 'ministry-meeting', 'midweek-prayer'];
const samplePeople = [
  { name: 'Grace', initials: 'G', role: 'Host', color: '#ffdb73' },
  { name: 'Daniel', initials: 'D', role: 'Participant', color: '#c5b3ff' },
  { name: 'Esther', initials: 'E', role: 'Participant', color: '#bdeb83' },
  { name: 'You', initials: 'Y', role: 'You', color: '#ff9fcc' }
];

const main = document.querySelector('main');
const island = document.querySelector('.island');
const navLinks = [...document.querySelectorAll('[data-nav]')];
const dialog = document.querySelector('#room-dialog');
const roomContent = document.querySelector('#room-content');
// Everything about a classroom visit as named values: section 'board' | 'notes' | 'people' | 'chat' | 'questions',
// dock 'closed' | 'open', mic 'muted' | 'live', hand 'down' | 'raised'.
const newClassroom = () => ({ section: 'board', dock: 'closed', mic: 'muted', hand: 'down', lastTool: 'layer-group', chat: [], questions: [], amens: 0 });
let room = newClassroom();

const icon = name => '<i class="fa-solid fa-' + name + '" aria-hidden="true"></i>';

function rows(items, action = 'event') {
  return '<div class="event-list">' + items.map(event =>
    '<button class="event" data-' + action + '="' + events.indexOf(event) + '"><span class="event-main"><span class="event-icon" style="--event:' + event.color + '">' + icon(event.icon) +
    '</span><span><strong>' + event.title + '</strong><small>' + (action === 'note' ? event.passage : event.kind + ', ' + event.time) +
    '</small></span></span>' + icon('chevron-right') + '</button>'
  ).join('') + '</div>';
}

const weekday = new Intl.DateTimeFormat('en', { weekday: 'short', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const demoSchedule = [
  { event: 1, day: 0, label: '9:00 AM', minute: 540 },
  { event: 2, day: 2, label: '7:00 PM', minute: 1140 },
  { event: 3, day: 3, label: '6:30 PM', minute: 1110 }
];
const dayMilliseconds = 86400000;
let selectedDay;

function lagosNow() {
  // West Africa Time is UTC+1. Use UTC date methods on the shifted clock.
  return new Date(Date.now() + 3600000);
}

function calendar() {
  const now = lagosNow();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const currentWeekStart = today - now.getUTCDay() * dayMilliseconds;
  const finalSession = demoSchedule.at(-1);
  const finalSessionTime = currentWeekStart + finalSession.day * dayMilliseconds + finalSession.minute * 60000;
  const active = selectedDay ?? (now.getTime() > finalSessionTime ? currentWeekStart + 7 * dayMilliseconds : today);
  const start = active - new Date(active).getUTCDay() * dayMilliseconds;
  const days = Array.from({ length: 7 }, (_, i) => new Date(start + i * dayMilliseconds));
  const schedule = demoSchedule.map(session => ({
    ...session, date: days[session.day], details: events[session.event]
  }));
  const upcoming = schedule.find(session => session.date.getTime() >= active &&
    session.date.getTime() + session.minute * 60000 >= now.getTime());
  const dayLong = new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const picked = schedule.filter(session => session.date.getTime() === active);
  const nextAfter = schedule.find(session => session.date.getTime() > active) ?? schedule[0];
  const going = (event) => samplePeople.slice(0, 3 + (event % 2));
  const startsAt = session => session.date.getTime() + session.minute * 60000 - 3600000;
  const agendaCard = session => {
    const { event, date, details, label } = session;
    const people = going(event);
    return `<article class="agenda-card" style="--room:${details.color}">
      <img src="art/${roomArt[event]}" alt="" width="1200" height="800" loading="lazy">
      <div class="agenda-body">
        <h3>${details.title}</h3>
        <p class="agenda-when">${label}, ${details.kind === 'Church Meeting' ? '1 hour' : '45 minutes'}. Bring <strong>${details.passage}</strong>.</p>
        <p class="agenda-prompt">${details.prompt}</p>
        <p class="agenda-people"><span class="avatar-stack">${people.map(avatar).join('')}</span> ${people[0].name} and ${people.length - 1} others going</p>
        <div class="agenda-actions">
          <a class="${upcoming && upcoming.event === event && upcoming.date.getTime() === date.getTime() ? 'ghost-button' : 'primary'}" href="#room/${roomIds[event]}">Join room ${icon('arrow-right')}</a>
          <button type="button" class="ghost-button" data-add-calendar="${event}" data-start="${startsAt(session)}">${icon('calendar-plus')} Add to my calendar</button>
          <a class="ghost-button" href="#notes/${roomIds[event]}">${icon('book-open')} Notes</a>
        </div>
      </div>
    </article>`;
  };
  return `<div class="calendar-lobby">
    <div class="calendar-heading"><h1>Calendar</h1><p title="West Africa Time">${icon('clock')} Times in WAT</p></div>
    ${upcoming ? `<section class="countdown" style="--room:${upcoming.details.color}" aria-labelledby="up-next-title">
      <img src="art/cathedral-lagos.webp" alt="" width="1200" height="500">
      <div class="countdown-copy">
        <h2 id="up-next-title">Next up, ${upcoming.details.title}</h2>
        <p>${upcoming.date.getTime() === today ? 'Today' : dayLong.format(upcoming.date)} at ${upcoming.label}. Read <strong>${upcoming.details.passage}</strong> first.</p>
        <div class="countdown-clock" data-countdown="${startsAt(upcoming)}" role="timer" aria-label="Time until it starts">${clock(startsAt(upcoming))}</div>
        <div class="agenda-actions">
          <a class="primary" href="#room/${roomIds[upcoming.event]}">Join room ${icon('arrow-right')}</a>
          <button type="button" class="ghost-button on-dark" data-add-calendar="${upcoming.event}" data-start="${startsAt(upcoming)}">${icon('calendar-plus')} Add to my calendar</button>
        </div>
      </div>
    </section>` : ''}
    <section class="week-planner" aria-label="Week of ${dayLong.format(days[0])}">
      <div class="week-bar">
        <button type="button" class="week-arrow" data-calendar-day="${active - 7 * dayMilliseconds}" data-calendar-control="previous" aria-label="Previous week">${icon('chevron-left')}</button>
        <div class="week-title"><h2 aria-live="polite">${month.format(days[3])}</h2><button type="button" data-calendar-day="${today}" data-calendar-control="today">Today</button></div>
        <button type="button" class="week-arrow" data-calendar-day="${active + 7 * dayMilliseconds}" data-calendar-control="next" aria-label="Next week">${icon('chevron-right')}</button>
      </div>
      <div class="planner-days">
        ${days.map((date, i) => {
          const session = schedule.find(item => item.day === i);
          const isToday = date.getTime() === today;
          return `<button type="button" class="planner-day${session ? ' has-session' : ''}" data-calendar-day="${date.getTime()}" aria-pressed="${date.getTime() === active}" ${isToday ? 'aria-current="date"' : ''} aria-label="${dayLong.format(date)}${isToday ? ', today' : ''}${session ? ', ' + session.details.title + ' at ' + session.label : ', nothing planned'}">
            <span class="planner-date"><span>${weekday.format(date)}</span><strong>${date.getUTCDate()}</strong></span>
            ${session ? `<span class="planner-session" style="--room:${session.details.color}" aria-hidden="true"><i class="fa-solid fa-${session.details.icon}"></i></span>` : ''}
          </button>`;
        }).join('')}
      </div>
    </section>
    <section class="agenda" aria-labelledby="agenda-title">
      <h2 id="agenda-title">${active === today ? 'Today' : dayLong.format(new Date(active))}</h2>
      ${picked.length ? picked.map(agendaCard).join('') : `<div class="agenda-empty">
        <p>Nothing planned. Next up: <a href="#room/${roomIds[nextAfter.event]}">${nextAfter.details.title}</a> on ${dayLong.format(nextAfter.date)} at ${nextAfter.label}.</p>
        <button type="button" class="ghost-button" data-calendar-day="${nextAfter.date.getTime() > active ? nextAfter.date.getTime() : nextAfter.date.getTime() + 7 * dayMilliseconds}">Go to ${weekday.format(nextAfter.date)} ${icon('arrow-right')}</button>
      </div>`}
      <p class="calendar-demo">This is a sample weekly schedule.</p>
    </section>
  </div>`;
}

// "2 days 14 hrs 05 min" as three tiles. Updates once a minute while the calendar is open.
function clock(start) {
  const left = Math.max(0, start - Date.now());
  if (!left) return '<span class="clock-now">Starting now</span>';
  const days = Math.floor(left / 86400000);
  const parts = [[days, days === 1 ? 'day' : 'days'], [Math.floor(left / 3600000) % 24, 'hrs'], [Math.floor(left / 60000) % 60, 'min']].filter(([value, unit], i) => i || value);
  return parts.map(([value, unit]) => `<span><b>${String(value).padStart(2, '0')}</b><small>${unit}</small></span>`).join('');
}
setInterval(() => document.querySelectorAll('[data-countdown]').forEach(node => { node.innerHTML = clock(Number(node.dataset.countdown)); }), 30000);

// A one-event .ics file, so a session lands in the phone's own calendar app.
function addToCalendar(index, start) {
  const event = events[index];
  const stamp = time => new Date(time).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Abide//Calendar//EN', 'BEGIN:VEVENT',
    'UID:' + roomIds[index] + '-' + start + '@abide', 'DTSTAMP:' + stamp(Date.now()), 'DTSTART:' + stamp(start), 'DTEND:' + stamp(start + 3600000),
    'SUMMARY:' + event.title, 'DESCRIPTION:Read ' + event.passage + ' before you come. ' + event.prompt, 'RRULE:FREQ=WEEKLY',
    'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:' + event.title + ' starts in 30 minutes', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  link.download = roomIds[index] + '.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

const roomArt = ['room-fellowship.webp', 'room-sunday-school.webp', 'room-ministry-team.webp', 'room-midweek-prayer.webp'];
const roomCategories = ['All rooms', 'Fellowship', 'Sunday School', 'Church Meeting'];
let roomFilter = 0;

function roomsDirectory() {
  const entries = events.map((event, index) => ({ event, index })).filter(({ event }) =>
    roomFilter === 0 || event.kind === roomCategories[roomFilter]);
  return `<div class="rooms-directory">
    <div class="calendar-heading"><h1>Rooms</h1><p title="West Africa Time">${icon('clock')} Times in WAT</p></div>
    <div class="room-filters" role="group" aria-label="Filter rooms">
      ${roomCategories.map((label, index) => `<button type="button" data-room-filter="${index}" aria-pressed="${index === roomFilter}">${label}</button>`).join('')}
    </div>
    <div class="room-directory-grid">
      ${entries.map(({ event, index }) => `<article class="room-directory-card">
        <img src="art/${roomArt[index]}" alt="" width="884" height="441">
        <div class="room-directory-copy">
          <p class="room-category" style="--room-color:${event.color}">${event.kind}</p>
          <h2>${event.title}</h2>
          <p class="room-time">${icon('clock')} ${event.time.replace(/ WAT$/, '')}</p>
          <a class="room-preview" href="#room/${roomIds[index]}" aria-label="Preview ${event.title}">Preview room ${icon('arrow-right')}</a>
        </div>
      </article>`).join('')}
    </div>
  </div>`;
}

const noteDetails = [
  { summary: 'We opened with gratitude and reflected on how fellowship helps us care for one another throughout the week.' },
  {
    quote: 'Now faith is the substance of things hoped for, the evidence of things not seen.',
    citation: 'Hebrews 11:1 (KJV)',
    summary: 'Faith means trusting God even when we cannot see the outcome. Noah acted on that trust when he built the ark.',
    reflection: 'What step of faith can you take this week?'
  },
  { summary: 'Review the plans for Sunday and agree who will lead each activity.', heading: 'Next steps' },
  { summary: 'Bring your needs to God in prayer and give thanks. Take time to pray for someone in the community.' }
];
let selectedNote = 1;
let noteSearch = '';
// Which notes the list shows: 'all' or 'saved'.
let noteFilter = 'all';
const savedNotesKey = 'abide-saved-notes';
const savedNotes = new Set(readSavedNotes());

function readSavedNotes() {
  try {
    const saved = JSON.parse(localStorage.getItem(savedNotesKey) || '[]');
    return Array.isArray(saved) ? saved.filter(id => roomIds.includes(id)) : [];
  } catch {
    return [];
  }
}

function noteList() {
  const term = noteSearch.trim().toLowerCase();
  const matches = events.map((event, index) => ({ event, index })).filter(({ event, index }) =>
    (noteFilter === 'all' || savedNotes.has(roomIds[index])) &&
    [event.title, event.passage, event.kind, noteDetails[index].summary, noteDetails[index].quote ?? '']
      .some(value => value.toLowerCase().includes(term)));
  return matches.length ? matches.map(({ event, index }) =>
    `<button class="note-item" type="button" data-note-select="${index}" aria-controls="note-reading" ${selectedNote === index ? 'aria-current="true"' : ''}>
      <img src="art/${roomArt[index]}" alt="" width="76" height="76">
      <span><strong>${event.title}</strong><small>${event.passage}</small></span>
      <span class="note-marks">${savedNotes.has(roomIds[index]) ? '<span title="Saved">' + icon('bookmark') + '<span class="visually-hidden">Saved</span></span>' : ''}${answers[roomIds[index]] ? '<span title="You wrote a reflection">' + icon('pen') + '<span class="visually-hidden">Reflection written</span></span>' : ''}</span>
    </button>`).join('') : `<p class="notes-empty" role="status">${noteFilter === 'saved' && !term ? 'Nothing saved yet. Tap the bookmark on a note to keep it here.' : 'No notes match your search.'}</p>`;
}

// What the answer box shows: one value, never a pile of flags.
// 'empty' (nothing written), 'typing' (unsaved keystrokes), 'saved' (on this phone), 'visit' (storage blocked, kept for this visit).
const answersKey = 'abide-answers';
const answers = readAnswers();
let answerState = 'empty';
let answerTimer;

function readAnswers() {
  try { return JSON.parse(localStorage.getItem(answersKey) || '{}'); } catch { return {}; }
}

const answerStatus = {
  empty: 'Private to you, saved on this phone.',
  typing: 'Saving…',
  saved: 'Saved on this phone.',
  visit: 'Kept for this visit only. Your browser blocked saving.'
};

function noteReading() {
  const event = events[selectedNote];
  const note = noteDetails[selectedNote];
  const id = roomIds[selectedNote];
  const saved = savedNotes.has(id);
  answerState = answers[id] ? 'saved' : 'empty';
  return `<div class="note-body" style="--room:${event.color}">
      <div class="note-title-row">
        <div><h2 tabindex="-1">${event.title}</h2>
          <p class="note-reference">${event.time.replace(/ WAT$/, '')}. ${event.passage}.</p></div>
        <div class="note-actions">
          <button class="ghost-button note-bookmark" type="button" data-note-bookmark aria-pressed="${saved}">${icon('bookmark')} ${saved ? 'Saved' : 'Save'}</button>
          <a class="ghost-button" href="#room/${id}">${icon('door-open')} Room</a>
        </div>
      </div>
      ${note.quote ? `<figure class="note-quote"><blockquote>${note.quote}</blockquote><figcaption>${note.citation}
        ${'speechSynthesis' in window ? `<button type="button" class="companion-listen" data-listen="${note.citation.replace(/ \(KJV\)$/, '')}. ${note.quote}">${icon('volume-high')} Listen</button>` : ''}</figcaption></figure>` : ''}
      <section class="note-summary"><h3>What we covered</h3><p>${note.summary}</p></section>
      <section class="note-answer">
        <label for="note-answer-${id}"><h3>${note.heading || 'Reflection'}</h3><span>${note.reflection || event.prompt}</span></label>
        <textarea id="note-answer-${id}" data-note-answer rows="4" maxlength="2000" placeholder="Write a line or two">${(answers[id] || '').replace(/[&<>]/g, c => '&#' + c.charCodeAt(0) + ';')}</textarea>
        <p class="note-answer-status" data-answer-state="${answerState}" aria-live="polite">${icon(answerState === 'saved' ? 'check' : 'lock')} ${answerStatus[answerState]}</p>
      </section>
      <nav class="note-pager" aria-label="More notes">
        ${selectedNote > 0 ? `<button type="button" data-note-select="${selectedNote - 1}"><small>Previous</small><strong>${icon('arrow-left')} ${events[selectedNote - 1].title}</strong></button>` : '<span></span>'}
        ${selectedNote < events.length - 1 ? `<button type="button" data-note-select="${selectedNote + 1}" class="is-next"><small>Next</small><strong>${events[selectedNote + 1].title} ${icon('arrow-right')}</strong></button>` : '<span></span>'}
      </nav>
    </div>`;
}

function setAnswerState(state) {
  answerState = state;
  const status = main.querySelector('.note-answer-status');
  if (!status) return;
  status.dataset.answerState = state;
  status.innerHTML = icon(state === 'saved' ? 'check' : state === 'typing' ? 'pen' : 'lock') + ' ' + answerStatus[state];
}

function showSelectedNote() {
  const list = main.querySelector('.notes-list');
  const item = list?.querySelector('[aria-current="true"]');
  if (item) list.scrollLeft = item.offsetLeft - list.offsetLeft;
}

function notesPage() {
  return `<div class="notes-page">
    <div class="calendar-heading notes-heading"><h1>Notes</h1></div>
    <div class="notes-layout">
      <aside class="notes-sidebar" aria-label="Session note list">
        <label class="notes-search">${icon('magnifying-glass')}<input type="search" aria-label="Search notes" placeholder="Search notes" data-notes-search></label>
        <div class="notes-filter" role="group" aria-label="Show">
          <button type="button" data-note-filter="all" aria-pressed="${noteFilter === 'all'}">All</button>
          <button type="button" data-note-filter="saved" aria-pressed="${noteFilter === 'saved'}">${icon('bookmark')} Saved</button>
        </div>
        <div class="notes-list">${noteList()}</div>
      </aside>
      <article class="note-reading" id="note-reading" aria-label="Selected session note">${noteReading()}</article>
    </div>
    <p class="notes-status" role="status"></p>
  </div>`;
}

const pages = {
  welcome: null,
  rooms: roomsDirectory,
  calendar,
  notes: notesPage,
  learn: () => window.abideLearning.markup()
};

function notFoundPage() {
  return `<div class="not-found">
    <h1 tabindex="-1">Page not found</h1>
    <p>That link does not lead anywhere in Abide.</p>
    <div class="agenda-actions"><a class="primary" href="#welcome">${icon('house')} Go home</a><a class="ghost-button" href="#rooms">${icon('layer-group')} See rooms</a></div>
  </div>`;
}

const demoSlides = [
  { title: 'Walking by Faith', label: 'Welcome', icon: 'sun', text: 'Can you trust God without seeing the outcome?' },
  { title: 'Hebrews 11:1', label: 'Scripture', icon: 'book-bible', text: noteDetails[1].quote },
  { title: 'One step this week', label: 'Reflection', icon: 'pen', text: noteDetails[1].reflection }
];
let demoQueued = 0;
let demoPresented = 0;
let demoTimer = null;

function stopDemoAutoplay() {
  clearInterval(demoTimer);
  demoTimer = null;
}

function presentSlide(index) {
  demoQueued = index;
  demoPresented = index;
  const stage = main.querySelector('[data-demo-stage]');
  if (stage) stage.innerHTML = demoPage(demoPresented);
  updateLandingDemo();
}

function startDemoAutoplay() {
  stopDemoAutoplay();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  demoTimer = setInterval(() => presentSlide((demoPresented + 1) % demoSlides.length), 4000);
}
function demoPage(index) {
  const slide = demoSlides[index];
  const text = slide.label === 'Scripture' ? '<mark>' + slide.text + '</mark>' : slide.text;
  return `<div class="demo-fade"><p class="eyebrow">${slide.label}</p><h3>${slide.title}</h3><p>${text}</p></div>`;
}

function landingDemo() {
  return `<section class="landing-demo" aria-labelledby="landing-demo-title">
    <div class="landing-section-head demo-heading">
      <h2 id="landing-demo-title" tabindex="-1">See a lesson, live.</h2>
      <a class="section-link" href="#room/sunday-school">Open a classroom <span class="section-arrow">${icon('arrow-right')}</span></a>
    </div>
    <div class="board-demo">
      <div class="demo-screen">
        <div class="demo-screen-top"><b class="demo-live" data-demo-mode>On screen</b><span class="demo-dots" aria-hidden="true">${demoSlides.map(() => '<i><b></b></i>').join('')}</span></div>
        <div class="demo-stage" data-demo-stage="${demoQueued}" aria-live="polite" aria-atomic="true">${demoPage(demoQueued)}</div>
      </div>
      <div class="demo-controls">
        <div class="demo-slides" role="group" aria-label="Choose a page to present">
          ${demoSlides.map((slide, index) => `<button type="button" data-demo-queue="${index}">
            ${icon(slide.icon)}<strong>${slide.label}</strong>
          </button>`).join('')}
        </div>
        <button type="button" class="demo-present" data-demo-present></button>
      </div>
    </div>
  </section>`;
}

function landingFollowUp() {
  return `<section class="landing-follow-up" aria-labelledby="landing-follow-up-title">
    <div class="follow-up-intro">
      <h2 id="landing-follow-up-title">What you learn, stays with you.</h2>
      <p>Review it, answer a question, and watch your progress grow.</p>
    </div>
    <div class="follow-up-grid">
      <a href="#notes/sunday-school" class="follow-up-card">
        <img src="art/notes-bible.webp" alt="" width="900" height="600" loading="lazy">
        <div><h3>Session notes</h3><p>Ask Abide about the lesson, and it answers only from what your facilitator taught, with the source shown.</p><span>Open this lesson</span></div>
      </a>
      <a href="#learn" class="follow-up-card">
        <img src="art/lesson-reader.webp" alt="" width="1200" height="800" loading="lazy">
        <div><h3>Your next lesson</h3><p>Study in English, Pidgin or Yoruba, then take a short quiz that comes back to check you remember.</p><span>Try a sample lesson</span></div>
      </a>
    </div>
  </section>`;
}

// Everything on the demo follows from two values: the page chosen and the page on screen.
function updateLandingDemo() {
  for (const button of main.querySelectorAll('[data-demo-queue]')) {
    const index = Number(button.dataset.demoQueue);
    button.setAttribute('aria-pressed', index === demoQueued);
    button.toggleAttribute('data-on-screen', index === demoPresented);
    button.setAttribute('aria-label', demoSlides[index].label + (index === demoPresented ? ', on screen' : ''));
  }
  const present = main.querySelector('[data-demo-present]');
  const shown = demoQueued === demoPresented;
  present.setAttribute('aria-disabled', shown);
  present.innerHTML = shown ? 'On screen' : icon('play') + ' Present';
  const mode = main.querySelector('[data-demo-mode]');
  mode.textContent = shown ? 'On screen' : 'Preview';
  mode.toggleAttribute('data-preview', !shown);
  const stage = main.querySelector('[data-demo-stage]');
  if (Number(stage.dataset.demoStage) !== demoQueued) {
    stage.dataset.demoStage = demoQueued;
    stage.innerHTML = demoPage(demoQueued);
  }
  main.querySelectorAll('.demo-dots i').forEach((dot, index) => dot.toggleAttribute('data-on', index === demoQueued));
}

// The headline types a few endings in turn, always coming back to "that lasts."
const headlineWords = ['that lasts.', 'after class.', 'on your pace.'];

function typeHeadline(target) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // One phase at a time: 'holding' a full word, 'deleting' it, then 'typing' the next.
  let phase = 'holding';
  let word = 0;
  let length = headlineWords[0].length;
  const pause = { holding: 1800, deleting: 60, typing: 110 };
  const step = () => {
    // Leaving the page replaces the headline, which ends this loop.
    if (!target.isConnected) return;
    // One round only: it rests on "together." once it comes back.
    if (phase === 'holding') phase = 'deleting';
    length += phase === 'deleting' ? -1 : 1;
    // The zero width space keeps the line in place while the word is empty.
    target.textContent = headlineWords[word].slice(0, length) || '\u200b';
    if (phase === 'deleting' && length === 0) { phase = 'typing'; word = (word + 1) % headlineWords.length; }
    else if (phase === 'typing' && length === headlineWords[word].length) phase = 'holding';
    if (phase === 'holding' && word === 0) return;
    setTimeout(step, phase === 'typing' && length === 0 ? 300 : pause[phase]);
  };
  setTimeout(step, pause.holding);
}

function renderLanding() {
  document.title = 'Abide — Discipleship that keeps going';
  main.innerHTML = `<div class="landing view">
    <section class="landing-hero" aria-labelledby="landing-title">
      <div class="landing-copy">
        <h1 id="landing-title" aria-label="Faith grows that lasts.">Faith grows <span class="type-slot"><em class="type-sizer">that lasts.</em><em data-typed>that lasts.</em></span></h1>
        <p>Pick up your class where you left off. Ask a question, finish a lesson, and nobody drifts away unseen.</p>
        <div class="landing-hero-actions">
          <a class="primary" href="/app/signup">${icon('door-open')} Start learning</a>
          <a class="landing-demo-link" href="/app/login">${icon('play')} Sign in</a>
        </div>
      </div>
      <figure class="landing-visual">
        <img class="landing-scene" src="art/hero-bible-friends.webp" alt="Three young women on a sofa in Lagos, laughing as they read the Bible together" width="1400" height="933" fetchpriority="high">
        <a class="hero-next" href="#room/${roomIds[1]}"><span>${icon('book-bible')}</span><span><strong>${events[1].title}</strong><small>${events[1].time}</small></span>${icon('arrow-right')}</a>
      </figure>
    </section>
     ${landingDemo()}
    <section class="landing-rooms" aria-labelledby="landing-rooms-title">
      <div class="landing-section-head"><h2 id="landing-rooms-title">Find your lesson.</h2><a class="section-link" href="#calendar">Full calendar <span class="section-arrow">${icon('arrow-right')}</span></a></div>
      <div class="landing-cards">
        ${[
          ['sunday-school', 'Sunday School', 'Open the Bible and ask questions.', '#57398f'],
          ['evening-fellowship', 'Fellowship', '15 minutes of prayer and talk.', '#8a5400'],
          ['ministry-meeting', 'Church Meetings', 'Gather your team, agree next steps.', '#1f5a3d']
        ].map(([id, title, text, color]) => `<a href="#room/${id}" style="--card:${color}">
          <span class="room-art"><img src="art/${roomArt[roomIds.indexOf(id)]}" alt="" width="884" height="441" loading="lazy"><span class="room-when">${events[roomIds.indexOf(id)].time}</span></span>
          <span class="room-body"><span><h3>${title}</h3><p>${text}</p></span><span class="room-go">${icon('arrow-right')}</span></span>
        </a>`).join('')}
      </div>
    </section>
    ${landingFollowUp()}
    <footer class="landing-footer">
      <div class="footer-top">
        <blockquote class="footer-verse"><p>“Abide in me, and I in you.”</p><cite>John 15:4</cite></blockquote>
        <nav aria-label="Explore"><h2>Explore</h2><a href="#rooms">Rooms</a><a href="#calendar">Calendar</a><a href="#notes">Notes</a><a href="#learn">Learn</a></nav>
        <nav aria-label="Get started"><h2>Get started</h2><a href="#join">Join</a><a href="/app/login">Sign in</a><a href="#companion">Companion</a></nav>
      </div>
      <div class="footer-mark" aria-hidden="true">abide<span>.</span><img src="art/church-sticker.webp" alt="" width="180" height="180" loading="lazy"></div>
      <div class="footer-base"><p>Discipleship that keeps going, for The WaterBrook Church</p><a href="#welcome">Back to top ${icon('arrow-up')}</a></div>
    </footer>
  </div>`;
   typeHeadline(main.querySelector('[data-typed]'));
  startDemoAutoplay();
}

// The header links and the bottom bar always agree on where you are.
function markNav(page) {
  for (const link of navLinks) {
    if (link.dataset.nav === page) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

// #companion is not a page: it opens the companion full screen over the page you were on.
let lastRoute = null;
function render() {
  stopDemoAutoplay();
  if (location.hash === '#companion') {
    history.replaceState(null, '', location.pathname);
    window.abideCompanion.open('full');
  }
  const route = location.hash.slice(1);
  lastRoute = route;
  const noteIndex = route.startsWith('notes/') ? roomIds.indexOf(route.slice(6)) : -1;
  const requested = noteIndex >= 0 ? 'notes' : route;
  if (noteIndex >= 0) {
    selectedNote = noteIndex;
    noteSearch = '';
  }
  const roomIndex = requested.startsWith('room/') ? roomIds.indexOf(requested.slice(5)) : -1;
  const page = Object.hasOwn(pages, requested) ? requested : 'welcome';
  // The shell's layout is one value; CSS and the bottom bar follow it.
  const missing = route !== '' && requested !== 'join' && roomIndex === -1 && !Object.hasOwn(pages, requested);
  const layout = missing ? 'page' : roomIndex !== -1 ? 'classroom' : requested === 'join' ? 'page' : page === 'welcome' ? 'landing' : 'page';
  const shell = document.querySelector('.shell');
  shell.dataset.layout = layout;
  island.hidden = layout === 'classroom';
  markNav(roomIndex !== -1 ? 'rooms' : requested === 'join' || missing ? '' : page);
  if (missing) {
    document.title = 'Page not found — Abide';
    main.innerHTML = '<div class="view">' + notFoundPage() + '</div>';
    main.querySelector('h1').focus({ preventScroll: true });
    return;
  }
  if (layout === 'landing') {
    renderLanding();
    updateLandingDemo();
    return;
  }
  if (requested === 'join') {
    document.title = 'Join — Abide';
    main.innerHTML = window.abideJoin.markup();
    main.querySelector('h1').focus({ preventScroll: true });
    return;
  }
  if (roomIndex !== -1) {
    room = newClassroom();
    renderClassroom(events[roomIndex]);
    return;
  }
  document.title = { rooms: 'Rooms', calendar: 'Calendar', notes: 'Notes', learn: 'Learn' }[page] + ' — Abide';
  main.innerHTML = '<div class="view">' + pages[page]() + '</div>';
  const noteInput = main.querySelector('[data-notes-search]');
  if (noteInput) noteInput.value = noteSearch;
  showSelectedNote();
  if (noteIndex >= 0) main.querySelector('#note-reading h2')?.focus({ preventScroll: true });
}

function avatar(person) {
  return '<span class="avatar" style="--avatar:' + person.color + '" aria-hidden="true">' + person.initials + '</span>';
}

const roomColors = { 'Fellowship': '#8a5400', 'Sunday School': '#57398f', 'Church Meeting': '#1f5a3d' };

// Amen: a few praying hands drift up from the island. Purely visual; the status line says it for screen readers.
function sayAmen(button) {
  room.amens += 1;
  main.querySelector('.amen-status').textContent = 'You said amen' + (room.amens > 1 ? ' ' + room.amens + ' times.' : '.');
  button.querySelector('.amen-count').textContent = room.amens;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = button.getBoundingClientRect();
  for (let i = 0; i < 4; i++) {
    const bubble = document.createElement('span');
    bubble.className = 'amen-bubble' + (i ? ' is-small' : '');
    bubble.setAttribute('aria-hidden', 'true');
    bubble.innerHTML = icon(i === 2 ? 'heart' : 'hands-praying');
    bubble.style.left = box.left + box.width / 2 + 'px';
    bubble.style.top = box.top + 'px';
    bubble.style.setProperty('--drift', (Math.random() * 120 - 60).toFixed(0) + 'px');
    bubble.style.setProperty('--spin', (Math.random() * 40 - 20).toFixed(0) + 'deg');
    bubble.style.animationDelay = i * 90 + 'ms';
    bubble.addEventListener('animationend', () => bubble.remove());
    document.body.append(bubble);
  }
}

function renderClassroom(event) {
  document.title = event.title + ' — Abide';
  main.innerHTML = `<div class="view classroom">
    <div class="classroom-heading">
      <a class="back-link" href="#rooms">${icon('chevron-left')} All rooms</a>
      <section class="room-hero" style="--room:${roomColors[event.kind]}">
        <img class="room-hero-photo" src="art/${roomArt[events.indexOf(event)]}" alt="" width="1200" height="800">
        <div class="room-hero-copy">
          <p class="room-live"><span class="live-dot" aria-hidden="true"></span>Live now</p>
          <h1 tabindex="-1">${event.title}</h1>
          <p class="room-hero-meta"><span>${icon('book-bible')} ${event.passage}</span><span>${icon('clock')} ${event.time.replace(/ WAT$/, '')}</span></p>
        </div>
        <div class="room-stage">
          <span class="stage-ring" aria-hidden="true"><i></i><i></i>${avatar(samplePeople[0])}</span>
          <span><strong>${samplePeople[0].name} is ${event.kind === 'Church Meeting' ? 'leading' : 'teaching'}</strong><small>${samplePeople.length - 1} others listening</small></span>
        </div>
      </section>
    </div>
    <div class="classroom-grid">
      <aside class="class-menu" aria-label="Room menu">
        <nav aria-label="Classroom sections">
          <button data-class-section="board" aria-current="true">${icon('chalkboard')} Board</button>
          <button data-class-section="notes">${icon('book-open')} Notes</button>
          <button data-class-section="people">${icon('users')} People</button>
          <a class="class-learn-link" href="#learn">${icon('book-open')} Learn</a>
        </nav>
      </aside>
      <div class="class-stage" id="class-stage"></div>
    </div>
    <nav class="class-island" aria-label="Classroom tools">
      <button type="button" data-class-section="people" class="roster-toggle" aria-controls="class-stage" aria-label="Show demo participants">
        <span class="avatar-stack">${samplePeople.slice(0, 3).map(avatar).join('')}</span>
        <strong>${samplePeople.length} in class</strong>
      </button>
      <div class="dock-controls">
        <button type="button" class="dock-control" data-mic aria-pressed="false" aria-label="Demo microphone" title="Demo microphone">${icon('microphone-slash')}<span>Mic</span></button>
        <button type="button" class="dock-control" data-hand aria-pressed="false" aria-label="Raise hand" title="Raise hand">${icon('hand')}<span>Hand</span></button>
        <button type="button" class="dock-control dock-amen" data-amen aria-label="Say amen" title="Say amen">${icon('hands-praying')}<span>Amen</span><b class="amen-count" aria-hidden="true"></b></button>
        <button type="button" class="dock-control" data-dock-toggle aria-expanded="false" aria-controls="class-dock-tools" aria-label="Show class tools">${icon('layer-group')}<span>Tools</span></button>
      </div>
      <div class="dock-tools" id="class-dock-tools" hidden>
        <button data-class-section="chat" data-tool-icon="comments" aria-controls="class-stage">${icon('comments')} Chat</button>
        <button data-class-section="questions" data-tool-icon="circle-question" aria-controls="class-stage">${icon('circle-question')} Questions</button>
        <button data-class-section="notes" data-tool-icon="book-open" aria-controls="class-stage">${icon('book-open')} Notes</button>
      </div>
    </nav>
    <p class="amen-status visually-hidden" role="status"></p>
  </div>`;
  showSection('board', event);
  main.querySelector('h1').focus({ preventScroll: true });
}

function showSection(section, event) {
  room.section = section;
  const stage = main.querySelector('#class-stage');
  window.abideBoard.clearMedia();
  for (const button of main.querySelectorAll('.class-menu [data-class-section]')) {
    if (button.dataset.classSection === section) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }
  if (section === 'people') {
    stage.innerHTML = '<h2>People in class</h2><p class="detail">Sample roster.</p><ul class="roster-list">' +
      samplePeople.map(person => '<li' + (person.role === 'Host' ? ' class="is-speaking"' : '') + '>' + (person.role === 'Host' ? '<span class="stage-ring" aria-hidden="true"><i></i><i></i>' + avatar(person) + '</span>' : avatar(person)) + '<span><strong>' + person.name + '</strong><small>' + (person.role === 'Host' ? 'Host, speaking' : person.role) +
        (person.role === 'You' && room.hand === 'raised' ? ', hand raised' : '') + '</small></span></li>').join('') + '</ul>';
  } else if (section === 'chat' || section === 'questions') {
    const isChat = section === 'chat';
    const entries = isChat ? room.chat : room.questions;
    stage.innerHTML = '<h2>' + (isChat ? 'Class chat' : 'Questions') + '</h2><p class="detail">Demo only. Nothing is sent.</p>' +
      '<ul class="class-entries" aria-live="polite"></ul><form class="class-entry-form" data-entry="' + section + '">' +
      '<label for="class-entry">' + (isChat ? 'Message' : 'Question') + '</label><input id="class-entry" name="entry" maxlength="400" required>' +
      '<button class="primary">Send</button></form>';
    for (const entry of entries) {
      const item = document.createElement('li');
      item.textContent = entry;
      stage.querySelector('.class-entries').append(item);
    }
  } else if (section === 'notes') {
    const sessionPath = '#notes/' + roomIds[events.indexOf(event)];
    stage.innerHTML = '<h2>Session notes</h2><p class="detail"><strong>' + event.passage + '</strong></p><p class="detail">' + event.prompt + '</p>' +
      '<a class="learn-entry" href="' + sessionPath + '">' + icon('book-open') + ' Read full session notes</a>';
  } else {
    stage.innerHTML = '<h2>' + (event.kind === 'Church Meeting' ? 'Meeting board' : 'Class board') +
      '</h2><div id="abide-class-board"></div>';
    const index = events.indexOf(event);
    window.abideBoard.activate(event, roomIds[index], noteDetails[index]?.quote);
  }
  stage.firstElementChild.tabIndex = -1;
}

function showNote(event) {
  roomContent.innerHTML = '<div class="dialog-head"><div><h2 id="room-title">' + event.title + ' notes' +
    '</h2></div><button class="icon-button" data-close aria-label="Close">' + icon('xmark') + '</button></div>' +
    '<div class="board"><strong>' + event.passage + '</strong><p>' + event.prompt + '</p></div>';
  dialog.showModal();
}

function setClassDock(dock) {
  room.dock = dock;
  const open = dock === 'open';
  const toggle = main.querySelector('[data-dock-toggle]');
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Hide class tools' : 'Show class tools');
  toggle.innerHTML = icon(open ? 'xmark' : room.lastTool) + '<span>Tools</span>';
  main.querySelector('#class-dock-tools').hidden = !open;
}

main.addEventListener('keydown', event => {
  const toggle = main.querySelector('[data-dock-toggle]');
  if (event.key === 'Escape' && toggle && room.dock === 'open') {
    setClassDock('closed');
    toggle.focus();
  }
});

main.addEventListener('submit', event => {
  const form = event.target.closest('[data-entry]');
  if (!form) return;
  event.preventDefault();
  const entry = form.elements.entry.value.trim();
  if (!entry) return;
  const section = form.dataset.entry;
  (section === 'chat' ? room.chat : room.questions).push(entry);
  showSection(section, events[roomIds.indexOf(location.hash.slice(6))]);
  main.querySelector('#class-entry').focus();
});

main.addEventListener('input', event => {
  if (event.target.matches('[data-note-answer]')) {
    const id = roomIds[selectedNote];
    const text = event.target.value;
    setAnswerState('typing');
    clearTimeout(answerTimer);
    answerTimer = setTimeout(() => {
      if (text.trim()) answers[id] = text; else delete answers[id];
      try { localStorage.setItem(answersKey, JSON.stringify(answers)); setAnswerState(text.trim() ? 'saved' : 'empty'); }
      catch { setAnswerState('visit'); }
      const list = main.querySelector('.notes-list');
      if (list) list.innerHTML = noteList();
    }, 500);
    return;
  }
  if (!event.target.matches('[data-notes-search]')) return;
  noteSearch = event.target.value;
  main.querySelector('.notes-list').innerHTML = noteList();
});

function updateNote() {
  main.querySelector('.notes-list').innerHTML = noteList();
  main.querySelector('#note-reading').innerHTML = noteReading();
  showSelectedNote();
}

main.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const roomIndex = roomIds.indexOf(location.hash.slice(6));
  if (button.hasAttribute('data-demo-open')) {
    main.querySelector('#landing-demo-title').focus({ preventScroll: true });
    main.querySelector('.landing-demo').scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  } else if (button.dataset.demoQueue !== undefined) {
    stopDemoAutoplay();
    demoQueued = Number(button.dataset.demoQueue);
    updateLandingDemo();
  } else if (button.hasAttribute('data-demo-present')) {
    if (demoQueued === demoPresented) return;
    stopDemoAutoplay();
    presentSlide(demoQueued);
  } else if (button.dataset.noteFilter !== undefined) {
    noteFilter = button.dataset.noteFilter;
    main.querySelectorAll('[data-note-filter]').forEach(item => item.setAttribute('aria-pressed', item.dataset.noteFilter === noteFilter));
    main.querySelector('.notes-list').innerHTML = noteList();
  } else if (button.dataset.noteSelect !== undefined) {
    selectedNote = Number(button.dataset.noteSelect);
    history.replaceState(null, '', '#notes/' + roomIds[selectedNote]);
    updateNote();
    main.querySelector('#note-reading h2').focus();
  } else if (button.hasAttribute('data-note-bookmark')) {
    const noteId = roomIds[selectedNote];
    if (savedNotes.has(noteId)) savedNotes.delete(noteId);
    else savedNotes.add(noteId);
    let stored = 'device';
    try {
      localStorage.setItem(savedNotesKey, JSON.stringify([...savedNotes]));
    } catch {
      stored = 'visit';
    }
    updateNote();
    main.querySelector('[data-note-bookmark]').focus({ preventScroll: true });
    main.querySelector('.notes-status').textContent = stored === 'device' ?
      (savedNotes.has(noteId) ? 'Saved.' : 'Removed from saved.') : 'Saved for this visit only.';
  } else if (button.dataset.roomFilter !== undefined) {
    roomFilter = Number(button.dataset.roomFilter);
    main.querySelector('.view').innerHTML = roomsDirectory();
    main.querySelector('[data-room-filter][aria-pressed="true"]')?.focus({ preventScroll: true });
  } else if (button.dataset.addCalendar !== undefined) {
    addToCalendar(Number(button.dataset.addCalendar), Number(button.dataset.start));
  } else if (button.dataset.calendarDay !== undefined) {
    selectedDay = Number(button.dataset.calendarDay);
    const control = button.dataset.calendarControl;
    main.querySelector('.view').innerHTML = calendar();
    const selector = control ? '[data-calendar-control="' + control + '"]' : '.planner-day[aria-pressed="true"]';
    main.querySelector(selector)?.focus({ preventScroll: true });
  } else if (button.dataset.go) location.hash = button.dataset.go;
  else if (button.dataset.event !== undefined) location.hash = 'room/' + roomIds[button.dataset.event];
  else if (button.dataset.note !== undefined) showNote(events[button.dataset.note]);
  else if (button.hasAttribute('data-dock-toggle')) setClassDock(room.dock === 'open' ? 'closed' : 'open');
  else if (button.dataset.classSection && roomIndex >= 0) {
    if (button.dataset.toolIcon) room.lastTool = button.dataset.toolIcon;
    setClassDock('closed');
    showSection(button.dataset.classSection, events[roomIndex]);
    main.querySelector('#class-stage h2').focus();
  } else if (button.hasAttribute('data-amen')) {
    sayAmen(button);
  } else if (button.hasAttribute('data-mic')) {
    room.mic = room.mic === 'muted' ? 'live' : 'muted';
    button.setAttribute('aria-pressed', room.mic === 'live');
    button.innerHTML = icon(room.mic === 'live' ? 'microphone' : 'microphone-slash') + '<span>Mic</span>';
  } else if (button.hasAttribute('data-hand')) {
    room.hand = room.hand === 'down' ? 'raised' : 'down';
    button.setAttribute('aria-pressed', room.hand === 'raised');
    button.setAttribute('aria-label', room.hand === 'raised' ? 'Lower hand' : 'Raise hand');
    if (roomIndex >= 0 && room.section === 'people') {
      showSection('people', events[roomIndex]);
    }
  }
});

roomContent.addEventListener('click', event => {
  if (event.target.closest('[data-close]')) dialog.close();
});

const finder = document.querySelector('#finder');
const finderInput = finder.querySelector('input');
const finderResults = finder.querySelector('.finder-results');
const quickLinks = [
  ...events.flatMap((event, index) => [
    { title: event.title, detail: event.kind, icon: event.icon, href: '#room/' + roomIds[index] },
    { title: event.title, detail: 'Notes on ' + event.passage, icon: 'book-open', href: '#notes/' + roomIds[index] }
  ]),
  { title: 'Learning workspace', detail: 'Lessons, flashcards, and review', icon: 'book-open', href: '#learn' },
  { title: 'Weekly calendar', detail: 'Upcoming sessions', icon: 'calendar-days', href: '#calendar' }
];

function updateFinder() {
  const terms = finderInput.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const items = quickLinks.filter(item => terms.every(term => (item.title + ' ' + item.detail).toLowerCase().includes(term)));
  finderResults.innerHTML = items.length ? items.map(item =>
    '<a href="' + item.href + '">' + icon(item.icon) + '<span><strong>' + item.title + '</strong><small>' + item.detail + '</small></span></a>'
  ).join('') : '<p role="status">No rooms or notes match your search.</p>';
}

function openFinder() {
  if (finder.open) return;
  finderInput.value = '';
  updateFinder();
  finder.showModal();
}

document.querySelector('[data-open-finder]').addEventListener('click', openFinder);
finder.querySelector('[data-close-finder]').addEventListener('click', () => finder.close());
finderInput.addEventListener('input', updateFinder);
finder.addEventListener('click', event => {
  if (event.target.closest('.finder-results a')) finder.close();
});
finder.addEventListener('keydown', event => {
  const results = [...finderResults.querySelectorAll('a')];
  if (event.key === 'Enter' && event.target === finderInput && results.length) {
    event.preventDefault();
    results[0].click();
  } else if (['ArrowDown', 'ArrowUp'].includes(event.key) && results.length) {
    const index = results.indexOf(document.activeElement);
    const next = event.key === 'ArrowDown' ? (index + 1) % results.length : index <= 0 ? results.length - 1 : index - 1;
    event.preventDefault();
    results[next].focus();
  }
});
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    openFinder();
  }
});

// The header turns solid once the page scrolls. One value: 'top' or 'scrolled'.
const pageHeader = document.querySelector('.shell > header');
const markScrolled = () => { pageHeader.dataset.scroll = scrollY > 8 ? 'scrolled' : 'top'; };
addEventListener('scroll', markScrolled, { passive: true });
markScrolled();

window.addEventListener('hashchange', () => {
  if (location.hash === '#companion' && lastRoute !== null) {
    // Opening the companion keeps you where you are on the page.
    history.replaceState(null, '', lastRoute ? '#' + lastRoute : location.pathname);
    window.abideCompanion.open('full');
    return;
  }
  render();
  window.scrollTo(0, 0);
  markScrolled();
});
render();