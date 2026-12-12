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
const tabs = [...island.querySelectorAll('[data-page]')];
const soundButton = document.querySelector('#sound');
const dialog = document.querySelector('#room-dialog');
const roomContent = document.querySelector('#room-content');
let audio;
let soundEnabled = false;
let lastTone = 0;
const newClassroom = () => ({ dock: 'closed', mic: 'muted', hand: 'down', lastTool: 'layer-group', chat: [], questions: [], amens: 0 });
let room = newClassroom();

const icon = name => '<i class="fa-solid fa-' + name + '" aria-hidden="true"></i>';

function rows(items, action = 'event') {
  return '<div class="event-list">' + items.map(event =>
    '<button class="event" data-' + action + '="' + events.indexOf(event) + '"><span class="event-main"><span class="event-icon" style="--event:' + event.color + '">' + icon(event.icon) +
    '</span><span><strong>' + event.title + '</strong><small>' + (action === 'note' ? event.passage : event.kind + ' · ' + event.time) +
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
        <p class="agenda-when">${label} for ${details.kind === 'Church Meeting' ? 'about an hour' : '45 minutes'}, ${details.kind} room. Bring <strong>${details.passage}</strong>.</p>
        <p class="agenda-prompt">${details.prompt}</p>
        <p class="agenda-people"><span class="avatar-stack">${people.map(avatar).join('')}</span> ${people[0].name} and ${people.length - 1} others are going</p>
        <div class="agenda-actions">
          <a class="primary" href="#room/${roomIds[event]}">Join room ${icon('arrow-right')}</a>
          <button type="button" class="ghost-button" data-add-calendar="${event}" data-start="${startsAt(session)}">${icon('calendar-plus')} Add to my calendar</button>
          <a class="ghost-button" href="#notes/${roomIds[event]}">${icon('book-open')} Notes</a>
        </div>
      </div>
    </article>`;
  };
  return `<div class="calendar-lobby">
    <div class="calendar-heading"><h1>Calendar</h1><p>${icon('globe')} <span>West Africa Time</span> (WAT)</p></div>
    ${upcoming ? `<section class="countdown" style="--room:${upcoming.details.color}" aria-labelledby="up-next-title">
      <img src="art/cathedral-lagos.webp" alt="" width="1200" height="500">
      <div class="countdown-copy">
        <h2 id="up-next-title">Next up, ${upcoming.details.title}</h2>
        <p>${upcoming.date.getTime() === today ? 'Today' : dayLong.format(upcoming.date)} at ${upcoming.label}. Read <strong>${upcoming.details.passage}</strong> before you come.</p>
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
            ${session ? `<span class="planner-session" style="--room:${session.details.color}"><i class="fa-solid fa-${session.details.icon}" aria-hidden="true"></i><span><b>${session.details.title}</b><small>${session.label}</small></span></span>` : '<span class="planner-free" aria-hidden="true"></span>'}
          </button>`;
        }).join('')}
      </div>
    </section>
    <section class="agenda" aria-labelledby="agenda-title">
      <h2 id="agenda-title">${active === today ? 'Today' : dayLong.format(new Date(active))}</h2>
      ${picked.length ? picked.map(agendaCard).join('') : `<div class="agenda-empty">
        <p>Nothing planned. The next gathering is <a href="#room/${roomIds[nextAfter.event]}">${nextAfter.details.title}</a> on ${dayLong.format(nextAfter.date)} at ${nextAfter.label}.</p>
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
    <div class="calendar-heading"><h1>Rooms</h1><p>${icon('globe')} <span>West Africa Time</span> (WAT)</p></div>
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
    [event.title, event.passage, event.kind, noteDetails[index].summary, noteDetails[index].quote ?? '']
      .some(value => value.toLowerCase().includes(term)));
  return matches.length ? matches.map(({ event, index }) =>
    `<button class="note-item" type="button" data-note-select="${index}" aria-controls="note-reading" ${selectedNote === index ? 'aria-current="true"' : ''}>
      <img src="art/${roomArt[index]}" alt="" width="76" height="76">
      <span><strong>${event.title}</strong><small>${event.passage}${savedNotes.has(roomIds[index]) ? ' · Bookmarked' : ''}</small></span>
      ${icon('chevron-right')}
    </button>`).join('') : '<p class="notes-empty" role="status">No notes match your search.</p>';
}

function noteReading() {
  const event = events[selectedNote];
  const note = noteDetails[selectedNote];
  const saved = savedNotes.has(roomIds[selectedNote]);
  return `<img class="note-banner" src="art/${roomArt[selectedNote]}" alt="" width="884" height="441">
    <div class="note-body">
      <div class="note-title-row">
        <div><h2 tabindex="-1">${event.title}</h2><p class="note-reference">${icon('book-open')} ${event.passage}</p></div>
        <button class="note-bookmark" type="button" data-note-bookmark aria-label="Bookmark ${event.title}" aria-pressed="${saved}" title="${saved ? 'Remove bookmark' : 'Bookmark note'}">${icon('bookmark')}</button>
      </div>
      ${note.quote ? `<blockquote class="note-quote"><p>“${note.quote}”</p><cite>${note.citation}</cite></blockquote>` : ''}
      <div class="note-summary"><h3>Session notes</h3><p>${note.summary}</p></div>
      <div class="note-reflection"><img class="reflection-sticker" src="art/${event.kind === 'Church Meeting' ? 'fellowship' : 'prayer'}-sticker.webp" alt="" width="44" height="44"><div><h3>${note.heading || 'Reflection'}</h3><p>${note.reflection || event.prompt}</p></div></div>
    </div>`;
}

function notesPage() {
  return `<div class="notes-page">
    <div class="calendar-heading notes-heading"><h1>Notes</h1><a class="primary" href="#learn">${icon('book-open')} Open learning workspace</a></div>
    <div class="notes-layout">
      <aside class="notes-sidebar" aria-label="Session note list">
        <label class="notes-search">${icon('magnifying-glass')}<input type="search" aria-label="Search notes" placeholder="Search notes" data-notes-search></label>
        <div class="notes-list">${noteList()}</div>
      </aside>
      <article class="note-reading" id="note-reading" aria-label="Selected session note">${noteReading()}</article>
    </div>
    <p class="notes-status" role="status"></p>
  </div>`;
}

const pages = {
  home: calendar,
  rooms: roomsDirectory,
  calendar,
  notes: notesPage,
  learn: () => window.abideLearning.markup(),
  companion: () => window.abideCompanion.markup()
};

const demoSlides = [
  { title: 'Walking by Faith', label: 'Welcome', icon: 'sun', text: 'Can you trust God without seeing the outcome?' },
  { title: 'Hebrews 11:1', label: 'Scripture', icon: 'book-bible', text: noteDetails[1].quote },
  { title: 'One step this week', label: 'Reflection', icon: 'pen', text: noteDetails[1].reflection }
];
let demoQueued = 0;
let demoPresented = 0;

function demoPage(index) {
  const slide = demoSlides[index];
  const text = slide.label === 'Scripture' ? '<mark>' + slide.text + '</mark>' : slide.text;
  return `<h3>${slide.title}</h3><p>${text}</p>`;
}

function landingDemo() {
  return `<section class="landing-demo" aria-labelledby="landing-demo-title">
    <div class="landing-section-head demo-heading">
      <h2 id="landing-demo-title" tabindex="-1">Try the board.</h2>
      <a href="#room/sunday-school">Classroom ${icon('arrow-right')}</a>
    </div>
    <div class="board-demo">
      <div class="demo-screen">
        <div class="demo-screen-top"><b class="demo-live" data-demo-mode>On screen</b><span class="demo-dots" aria-hidden="true">${demoSlides.map(() => '<i></i>').join('')}</span></div>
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
      <h2 id="landing-follow-up-title">Keep learning through the week.</h2>
      <p>Recap it, then live it.</p>
    </div>
    <div class="follow-up-grid">
      <a href="#notes/sunday-school" class="follow-up-card">
        <img src="art/notes-bible.webp" alt="" width="900" height="600" loading="lazy">
        <div><h3>Session notes</h3><p>Find the passage, recap the teaching, and take a question into the week.</p><span>Read Walking by Faith</span></div>
      </a>
      <a href="#learn" class="follow-up-card">
        <img src="art/lesson-reader.webp" alt="" width="1200" height="800" loading="lazy">
        <div><h3>Your next lesson</h3><p>Study in English, Pidgin, or Yoruba, then try a quiz or flashcard.</p><span>Try a sample lesson</span></div>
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

// The headline types a few endings in turn, always coming back to "together."
const headlineWords = ['together.', 'as one.', 'in faith.'];

function typeHeadline(target) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let word = 0;
  let length = headlineWords[0].length;
  let deleting = true;
  const step = () => {
    // Leaving the page replaces the headline, which ends this loop.
    if (!target.isConnected) return;
    length += deleting ? -1 : 1;
    // The zero width space keeps the line in place while the word is empty.
    target.textContent = headlineWords[word].slice(0, length) || '\u200b';
    let wait = deleting ? 60 : 110;
    if (!deleting && length === headlineWords[word].length) {
      deleting = true;
      wait = 1800;
    } else if (deleting && length === 0) {
      deleting = false;
      word = (word + 1) % headlineWords.length;
      wait = 300;
    }
    setTimeout(step, wait);
  };
  setTimeout(step, 1800);
}

function renderLanding() {
  document.title = 'Abide — Faith grows together';
  main.innerHTML = `<div class="landing view">
    <section class="landing-hero" aria-labelledby="landing-title">
      <div class="landing-copy">
        <h1 id="landing-title" aria-label="Faith grows together.">Faith grows <span class="type-slot"><em class="type-sizer">together.</em><em data-typed>together.</em></span></h1>
        <p>Short fellowships, Sunday School and team meetings, wherever you are.</p>
        <div class="landing-hero-actions">
          <a class="primary" href="#rooms">${icon('door-open')} Explore rooms</a>
          <a class="landing-demo-link" href="#learn">${icon('book-open')} Try a lesson</a>
        </div>
      </div>
      <figure class="landing-visual">
        <img class="landing-scene" src="art/hero-bible-friends.webp" alt="Three young women on a sofa in Lagos, laughing as they read the Bible together" width="1400" height="933" fetchpriority="high">
        <a class="hero-next" href="#room/${roomIds[1]}"><span>${icon('book-bible')}</span><span><strong>${events[1].title}</strong><small>${events[1].time}</small></span>${icon('arrow-right')}</a>
      </figure>
    </section>
    <div class="ticker" aria-hidden="true">
      <div class="ticker-track">${[['Pray together', 'fellowship'], ['Open the Word', 'bible'], ['Grow in faith', 'faith']]
        .map(([words, sticker]) => '<span class="ticker-item"><span>' + words + '</span><img src="art/' + sticker + '-sticker.webp" alt="" width="52" height="52"></span>').join('')}</div>
    </div>
    ${landingDemo()}
    <section class="landing-rooms" aria-labelledby="landing-rooms-title">
      <div class="landing-section-head"><h2 id="landing-rooms-title">Find your room.</h2><a href="#calendar">Calendar ${icon('arrow-right')}</a></div>
      <div class="landing-cards">
        ${[
          ['evening-fellowship', 'Fellowship', '15 minutes of prayer and talk.', '#8a5400'],
          ['sunday-school', 'Sunday School', 'Open the Bible and ask questions.', '#57398f'],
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
      <div class="footer-base"><a href="#welcome">Back to top ${icon('arrow-up')}</a></div>
    </footer>
  </div>`;
  typeHeadline(main.querySelector('[data-typed]'));
}

function render() {
  const route = location.hash.slice(1);
  const noteIndex = route.startsWith('notes/') ? roomIds.indexOf(route.slice(6)) : -1;
  const requested = noteIndex >= 0 ? 'notes' : route;
  if (noteIndex >= 0) {
    selectedNote = noteIndex;
    noteSearch = '';
  }
  const onLanding = !requested || requested === 'welcome';
  const shell = document.querySelector('.shell');
  shell.classList.toggle('landing-open', onLanding);
  shell.classList.remove('dashboard-open');
  if (onLanding) {
    shell.classList.remove('classroom-open');
    island.hidden = true;
    renderLanding();
    updateLandingDemo();
    return;
  }
  if (requested === 'join') {
    shell.classList.remove('classroom-open');
    island.hidden = true;
    document.title = 'Join — Abide';
    main.innerHTML = window.abideJoin.markup();
    main.querySelector('h1').focus({ preventScroll: true });
    return;
  }
  const roomIndex = requested.startsWith('room/') ? roomIds.indexOf(requested.slice(5)) : -1;
  island.hidden = roomIndex !== -1;
  document.querySelector('.shell').classList.toggle('classroom-open', roomIndex !== -1);
  if (roomIndex !== -1) {
    room = newClassroom();
    renderClassroom(events[roomIndex]);
    return;
  }
  document.title = 'Abide — Church together';
  const page = Object.hasOwn(pages, requested) ? requested : 'home';
  shell.classList.add('dashboard-open');
  main.innerHTML = '<div class="view">' + pages[page]() + '</div>';
  const noteInput = main.querySelector('[data-notes-search]');
  if (noteInput) noteInput.value = noteSearch;
  if (noteIndex >= 0) main.querySelector('#note-reading h2')?.focus({ preventScroll: true });
  for (const tab of tabs) {
    if (tab.dataset.page === (page === 'learn' ? 'notes' : page)) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
}

function tone(index = 0) {
  if (!soundEnabled || audio?.state !== 'running' || performance.now() - lastTone < 85) return;
  lastTone = performance.now();
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime([440, 523, 587, 659, 784][index], now);
  volume.gain.setValueAtTime(.001, now);
  volume.gain.exponentialRampToValueAtTime(.05, now + .02);
  volume.gain.exponentialRampToValueAtTime(.001, now + .13);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + .14);
}

soundButton.addEventListener('click', async () => {
  if (!soundEnabled) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audio ||= new AudioContext();
      await audio.resume();
    } catch {
      soundButton.title = 'Audio is unavailable in this browser';
      return;
    }
  }
  soundEnabled = !soundEnabled;
  soundButton.setAttribute('aria-pressed', soundEnabled);
  soundButton.innerHTML = icon(soundEnabled ? 'volume-high' : 'volume-xmark');
  tone();
});

tabs.forEach((tab, index) => {
  tab.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch') {
      tone(index);
    }
  });
  tab.addEventListener('click', () => {
    location.hash = tab.dataset.page;
    tone(index);
  });
});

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
  const stage = main.querySelector('#class-stage');
  window.abideBoard.clearMedia();
  for (const button of main.querySelectorAll('.class-menu [data-class-section]')) {
    if (button.dataset.classSection === section) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }
  if (section === 'people') {
    stage.innerHTML = '<h2>People in class</h2><p class="detail">Sample roster for this classroom preview.</p><ul class="roster-list">' +
      samplePeople.map(person => '<li' + (person.role === 'Host' ? ' class="is-speaking"' : '') + '>' + (person.role === 'Host' ? '<span class="stage-ring" aria-hidden="true"><i></i><i></i>' + avatar(person) + '</span>' : avatar(person)) + '<span><strong>' + person.name + '</strong><small>' + (person.role === 'Host' ? 'Host · speaking' : person.role) +
        (person.role === 'You' && room.hand === 'raised' ? ' · Hand raised' : '') + '</small></span></li>').join('') + '</ul>';
  } else if (section === 'chat' || section === 'questions') {
    const isChat = section === 'chat';
    const entries = isChat ? room.chat : room.questions;
    stage.innerHTML = '<h2>' + (isChat ? 'Class chat' : 'Questions') + '</h2><p class="detail">Entries are visible only in this demo session.</p>' +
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
  if (!event.target.matches('[data-notes-search]')) return;
  noteSearch = event.target.value;
  main.querySelector('.notes-list').innerHTML = noteList();
});

function updateNote() {
  main.querySelector('.notes-list').innerHTML = noteList();
  main.querySelector('#note-reading').innerHTML = noteReading();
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
    demoQueued = Number(button.dataset.demoQueue);
    updateLandingDemo();
  } else if (button.hasAttribute('data-demo-present')) {
    if (demoQueued === demoPresented) return;
    demoPresented = demoQueued;
    updateLandingDemo();
  } else if (button.dataset.noteSelect !== undefined) {
    selectedNote = Number(button.dataset.noteSelect);
    history.replaceState(null, '', '#notes/' + roomIds[selectedNote]);
    updateNote();
    main.querySelector('#note-reading h2').focus();
  } else if (button.hasAttribute('data-note-bookmark')) {
    const noteId = roomIds[selectedNote];
    if (savedNotes.has(noteId)) savedNotes.delete(noteId);
    else savedNotes.add(noteId);
    let savedToDevice = true;
    try {
      localStorage.setItem(savedNotesKey, JSON.stringify([...savedNotes]));
    } catch {
      savedToDevice = false;
    }
    updateNote();
    main.querySelector('[data-note-bookmark]').focus({ preventScroll: true });
    main.querySelector('.notes-status').textContent = savedToDevice ?
      (savedNotes.has(noteId) ? 'Note bookmarked.' : 'Bookmark removed.') : 'Bookmark updated for this visit only.';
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
    if (roomIndex >= 0 && main.querySelector('[data-class-section="people"][aria-current]')) {
      showSection('people', events[roomIndex]);
    }
  }
  tone();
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
    { title: event.title, detail: 'Session notes · ' + event.passage, icon: 'book-open', href: '#notes/' + roomIds[index] }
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

// Landing navbar: a solid bar once the page scrolls, and a menu on small screens.
const pageHeader = document.querySelector('.shell > header');
const siteNav = document.querySelector('#site-nav');
const menuToggle = document.querySelector('.menu-toggle');
function setMenu(open) {
  siteNav.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', open);
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menuToggle.innerHTML = icon(open ? 'xmark' : 'bars');
}
menuToggle.addEventListener('click', () => setMenu(!siteNav.classList.contains('is-open')));
siteNav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && siteNav.classList.contains('is-open')) { setMenu(false); menuToggle.focus(); }
});
const markScrolled = () => pageHeader.classList.toggle('is-scrolled', scrollY > 8);
addEventListener('scroll', markScrolled, { passive: true });

window.addEventListener('hashchange', () => {
  setMenu(false);
  render();
  window.scrollTo(0, 0);
  markScrolled();
});
render();
