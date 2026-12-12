/* global document */
// Usage: npm run seed
// Turns supabase/demo/*.mjs into supabase/seed_demo.sql and the files in
// demo-files/. Stops if a verse, a word count or the copy rules are wrong.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { kjv, lessons } from '../supabase/demo/lessons.mjs'
import { notes, plainText } from '../supabase/demo/notes.mjs'
import { earlier, questions, students } from '../supabase/demo/people.mjs'
import { session, sessionAnswers, videoUrl } from '../supabase/demo/session.mjs'

const problems = []
const check = (ok, message) => ok || problems.push(message)
const words = (s) => s.trim().split(/\s+/).length

/* ------------------------------------------------------------ Check it all */

const noteText = notes.map((n) => n.text).join('\n')
for (const [ref, text] of Object.entries(kjv)) check(noteText.includes(`"${text}"`), `${ref} is not quoted exactly in a note`)
for (const n of notes) check(words(n.text) >= 900 && words(n.text) <= 1200, `${n.key} note has ${words(n.text)} words`)
for (const l of lessons) {
  const range = (name, low, high) => check(words(l.layers[name]) >= low && words(l.layers[name]) <= high, `${l.key} ${name} has ${words(l.layers[name])} words`)
  range('plain', 120, 180)
  range('example', 100, 150)
  check(l.quiz.length === 5 && l.quiz.every((q) => new Set(q.options).size === 4), `${l.key} quiz`)
  check(l.flashcards.filter((c) => c.kind === 'verse').length === 4 && l.flashcards.length === 8, `${l.key} cards`)
  check(l.verses.every((v) => kjv[v]), `${l.key} has a verse with no text`)
  for (const language of ['pidgin', 'yoruba'])
    for (const part of ['plain', 'example', 'try_it', 'live_it']) check(l[language][part]?.trim(), `${l.key} ${language} ${part} is empty`)
}
check(lessons[0].pidgin.plain.startsWith('Jesus talk say, make una dey with me, and I go dey with una.'), 'Pidgin hero line')
check(lessons[0].yoruba.plain.startsWith('Jésù sọ pé, ẹ máa gbé inú mi, èmi yóò sì máa gbé inú yín.'), 'Yoruba hero line')
const asked = [...questions, ...earlier]
for (const q of asked) check(q.cites?.length || q.a.endsWith('Ask your facilitator.'), `"${q.q}" has no source and no ending`)
const copy = JSON.stringify([notes.map((n) => n.text), lessons.map((l) => ({ ...l, key: '' })), asked.map((q) => [q.q, q.a]), students.map((s) => [s.name, s.tried, s.reflection]), session.title, sessionAnswers])
for (const dash of copy.match(/.{12}[-–—].{12}/g) ?? []) problems.push(`dash in copy: ${dash}`)
if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}

/* --------------------------------------------------------------------- SQL */

// Fixed ids, so running the seed again replaces the demo instead of doubling it.
const id = (group, n) => `de300000-0000-4000-8000-${String(group).padStart(4, '0')}${String(n).padStart(8, '0')}`
const CLASS = id(1, 1)
const lessonId = Object.fromEntries(lessons.map((l, i) => [l.key, id(3, i + 1)]))
const studentId = Object.fromEntries(students.map((s, i) => [s.key, id(2, i + 1)]))
const cardId = (key, n) => id(4, (lessons.findIndex((l) => l.key === key) + 1) * 100 + n + 1)

const text = (s) => (s == null ? 'null' : `'${String(s).replaceAll("'", "''")}'`)
const json = (v) => `${text(JSON.stringify(v))}::jsonb`
// hour keeps events on one day in a believable order. Day 0 stays a few hours in the past.
const ago = (days, hour = 0) => `now() - interval '${days} days ${3 + hour} hours'`
const insert = (table, columns, rows) => `insert into ${table} (${columns}) values\n  ${rows.map((r) => `(${r.join(', ')})`).join(',\n  ')};\n`

const activity = []
const event = (who, type, days, hour) => activity.push([text(CLASS), text(studentId[who]), text(type), ago(days, hour)])
const progress = []
const answers = []
const reviews = []
const intervals = [1, 2, 4, 7, 14]

for (const s of students) {
  for (const [key, day, score] of s.done) {
    event(s.key, 'open', day, 4)
    event(s.key, 'answer', day, 3)
    event(s.key, 'quiz', day, 2)
    progress.push([text(lessonId[key]), text(studentId[s.key]), text(CLASS), ago(day, 4), ago(day, 3), key === 'vine' ? ago(day, 1) : 'null', score, ago(day, 2)])
  }
  if (s.opened) progress.push([text(lessonId[s.opened]), text(studentId[s.key]), text(CLASS), ago(s.last, 2), 'null', 'null', 'null', 'null'])
  const [firstKey, firstDay] = s.done[0]
  answers.push([text(lessonId[firstKey]), text(studentId[s.key]), text(s.tried), text(s.reflection ?? null), ago(firstDay, 3)])
  // Cards were last seen on their last visit, and fall due by how well they know them.
  s.boxes.forEach((box, n) =>
    reviews.push([text(cardId(firstKey, n)), text(studentId[s.key]), box, `${ago(s.last, 1)} + interval '${intervals[box - 1]} days'`, ago(s.last, 1)]),
  )
  if (firstDay !== s.last) event(s.key, 'review', s.last, 1)
}

const log = asked.map((q) => {
  event(q.who, 'question', q.day, 1)
  return [
    text(CLASS),
    q.lesson ? text(lessonId[q.lesson]) : 'null',
    text(studentId[q.who]),
    text(q.q),
    text(q.a),
    `array[${(q.cites ?? []).map((c) => text(lessonId[c])).join(', ')}]::uuid[]`,
    !q.cites,
    Boolean(q.care),
    'true',
    q.sent ? ago(q.day, 0) : 'null',
    ago(q.day, 1),
  ]
})

for (const s of students) {
  const last = Math.min(...asked.filter((q) => q.who === s.key).map((q) => q.day), ...s.done.map((d) => d[1]), s.last)
  check(last === s.last, `${s.key} was active ${last} days ago, not ${s.last}`)
}
if (problems.length) throw new Error(problems.join('\n'))

const LEADER = "d.role = 'facilitator' and lower(trim(d.full_name)) = 'pastor femi (demo)'"
const spoken = ['plain', 'example', 'try_it', 'live_it']
const SESSION = id(6, 1)
const teaching = plainText(notes.find((n) => n.key === session.lesson))
const sql = `-- Abide demo: the class "Foundations", ready to record
-- Made by "npm run seed" from supabase/demo. Do not edit this file by hand.
--
-- Run it in the Supabase SQL editor, after schema.sql, schema_v2.sql and schema_v3.sql.
-- First sign up in the app as a class leader with the full name: Pastor Femi (demo)
-- Run it again on the day you record: every date starts again from that moment.
-- It removes only the demo students and what is inside the demo class.
-- ============================================================
begin;

do $$
begin
  if (select count(*) from public.profiles d where ${LEADER}) <> 1 then
    raise exception 'Sign up in the app first, as a class leader, with the full name: Pastor Femi (demo). Found % such accounts, and there must be exactly one.',
      (select count(*) from public.profiles d where ${LEADER});
  end if;
end $$;

-- Start clean. Anyone else who joined the demo class stays in it.
delete from auth.users where id in (${students.map((s) => text(studentId[s.key])).join(', ')});
delete from public.question_log where class_id = ${text(CLASS)};
delete from public.sessions where class_id = ${text(CLASS)};
delete from public.activity where class_id = ${text(CLASS)};
delete from public.lessons where class_id = ${text(CLASS)};
delete from public.materials where class_id = ${text(CLASS)};

-- The class keeps its code when the seed runs again.
insert into public.classes (id, owner, name, created_at)
  select ${text(CLASS)}, d.id, 'Foundations', ${ago(26)} from public.profiles d where ${LEADER}
  on conflict (id) do update set owner = excluded.owner, name = excluded.name;

-- Eight demo students. They have no password, so nobody can log in as them.
-- The sign up trigger makes their profiles.
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at, confirmation_token, recovery_token, email_change, email_change_token_new) values
  ${students
    .map(
      (s) =>
        `('00000000-0000-0000-0000-000000000000', ${text(studentId[s.key])}, 'authenticated', 'authenticated', '${s.key}.demo@example.com', '', '{}', ${json({ role: 'student', full_name: s.name, demo: true })}, ${ago(s.joined)}, now(), '', '', '', '')`,
    )
    .join(',\n  ')};
${students.map((s) => `update public.profiles set language = ${text(s.language)}, phone = ${text(s.phone)} where id = ${text(studentId[s.key])};`).join('\n')}
${insert('public.class_members', 'class_id, student_id, joined_at', students.map((s) => [text(CLASS), text(studentId[s.key]), ago(s.joined)]))}
-- The teaching
insert into public.materials (id, class_id, kind, title, body_text, created_by, created_at)
  select m.id, ${text(CLASS)}, 'text', m.title, m.body, d.id, m.at from public.profiles d, (values
  ${notes.map((n, i) => `(${text(id(5, i + 1))}::uuid, ${text(n.title)}, ${text(plainText(n))}, ${ago(21 - i * 4)})`).join(',\n  ')}) as m (id, title, body, at)
  where ${LEADER};

-- The lessons. needs_check lists the translated parts a native speaker has not confirmed yet.
${insert(
  'public.lessons',
  'id, class_id, material_id, title, position, status, summary, layers, verses, translations, published_at, created_at',
  lessons.map((l, i) => [
    text(lessonId[l.key]),
    text(CLASS),
    text(id(5, i + 1)),
    text(l.title),
    i + 1,
    "'published'",
    text(l.summary),
    json({ ...l.layers, verse_texts: Object.fromEntries(l.verses.map((v) => [v, kjv[v]])) }),
    json(l.verses),
    json({ pidgin: { ...l.pidgin, needs_check: spoken }, yoruba: { ...l.yoruba, needs_check: spoken } }),
    ago(20 - i * 4),
    ago(21 - i * 4),
  ]),
)}
${insert(
  'public.quiz_questions',
  'lesson_id, position, prompt, options, correct_index, explanation',
  lessons.flatMap((l) => l.quiz.map((q, n) => [text(lessonId[l.key]), n + 1, text(q.prompt), json(q.options), q.correct_index, text(q.explanation)])),
)}
${insert(
  'public.flashcards',
  'id, lesson_id, position, front, back, kind',
  lessons.flatMap((l) => l.flashcards.map((c, n) => [text(cardId(l.key, n)), text(lessonId[l.key]), n + 1, text(c.front), text(c.back), text(c.kind)])),
)}
-- The video session for the recording, and two answers about it that cost no AI request.
insert into public.sessions (id, class_id, lesson_id, title, kind, video_url, notes_text, is_active, starts_at, created_by)
  select ${text(SESSION)}, ${text(CLASS)}, ${text(lessonId[session.lesson])}, ${text(session.title)}, 'recording', ${text(videoUrl)}, ${text(teaching)}, true, ${ago(2)}, d.id
  from public.profiles d where ${LEADER};
${insert(
  'public.question_log',
  'class_id, session_id, student_id, question, answer, refused, needs_care, shared, created_at',
  sessionAnswers.map((s) => [text(CLASS), text(SESSION), text(studentId[students[0].key]), text(s.q), text(s.a), 'false', 'false', 'true', ago(2)]),
)}
-- What the students did
${insert('public.lesson_progress', 'lesson_id, student_id, class_id, opened_at, tried_at, lived_at, quiz_score, completed_at', progress)}
${insert('public.lesson_answers', 'lesson_id, student_id, try_answer, reflection, updated_at', answers)}
${insert('public.card_reviews', 'card_id, student_id, box, due_at, last_reviewed_at', reviews)}
-- Questions and their saved answers. "shared" lets the whole class reuse them without an AI request.
${insert('public.question_log', 'class_id, lesson_id, student_id, question, answer, cited_lesson_ids, refused, needs_care, shared, sent_at, created_at', log)}
${insert('public.activity', 'class_id, student_id, type, created_at', activity)}
insert into public.nudges (class_id, student_id, created_by, channel, created_at)
  select ${text(CLASS)}, n.student, d.id, 'copy', n.at from public.profiles d, (values
  ${students
    .filter((s) => s.nudged)
    .map((s) => `(${text(studentId[s.key])}::uuid, ${ago(s.nudged)})`)
    .join(',\n  ')}) as n (student, at)
  where ${LEADER};

commit;

-- What you should see: one row per student, and the join code for the recording.
select c.code as join_code, p.full_name as student,
  (select count(*) from public.lesson_progress g where g.student_id = p.id and g.completed_at is not null) as lessons_done,
  (select extract(day from now() - max(a.created_at))::int from public.activity a where a.student_id = p.id) as last_here_days_ago,
  exists (select 1 from public.question_log q where q.student_id = p.id and q.needs_care) as needs_care
from public.classes c
join public.class_members m on m.class_id = c.id
join public.profiles p on p.id = m.student_id
where c.id = ${text(CLASS)}
order by needs_care desc, last_here_days_ago desc;
`
writeFileSync('supabase/seed_demo.sql', sql)
console.log(`supabase/seed_demo.sql  ${(sql.length / 1024).toFixed(0)}KB`)

/* ------------------------------------------------------------- Demo files */

mkdirSync('demo-files', { recursive: true })
const font = (file) => readFileSync(`public/fonts/${file}.woff2`).toString('base64')
const face = (family, file) => `@font-face { font-family: ${family}; src: url(data:font/woff2;base64,${font(file)}); font-weight: 100 900 }`
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const browser = await chromium.launch({ channel: 'chrome' })
for (const n of notes.filter((note) => note.file.endsWith('.pdf'))) {
  const page = await browser.newPage()
  const html = n.text
    .split('\n\n')
    .map((p) => (p.startsWith('## ') ? `<h2>${escape(p.slice(3))}</h2>` : `<p>${escape(p)}</p>`))
    .join('\n')
  await page.setContent(`<!doctype html><html lang="en"><title>${n.title}</title><style>
    ${face('Fraunces', 'fraunces-latin')} ${face('Hanken', 'hanken-latin')}
    body { font: 12pt/1.6 Hanken, sans-serif; color: #12203a; margin: 0 }
    h1 { font: 600 27pt/1.15 Fraunces, serif; margin: 0 0 4pt }
    h2 { font: 600 15pt/1.3 Fraunces, serif; margin: 18pt 0 5pt; break-after: avoid }
    p { margin: 0 0 8pt; orphans: 3; widows: 3 } .passage { color: #4a5873; margin-bottom: 16pt }
  </style><h1>${n.title}</h1><p class="passage">${n.passage}</p>${html}</html>`)
  await page.evaluate(() => document.fonts.ready)
  await page.pdf({ path: `demo-files/${n.file}`, format: 'A4', margin: { top: '20mm', bottom: '20mm', left: '22mm', right: '22mm' } })
  await page.close()
  console.log(`demo-files/${n.file}`)
}
await browser.close()
writeFileSync('demo-files/grace.txt', plainText(notes.find((n) => n.key === 'grace')))
writeFileSync(
  'demo-files/handout-photo-note.md',
  'Print the first page of prayer.pdf, lay it flat near a window, hold the phone straight above it so all four corners show, and take the photo without flash.\n',
)
console.log('demo-files/grace.txt\ndemo-files/handout-photo-note.md')

/* ------------------------------------- The language list inside DEMO.md */

const labels = { plain: 'Plain words', example: 'Example', try_it: 'Try it', live_it: 'Live it' }
const list = ['pidgin', 'yoruba'].map((language) => {
  const name = language === 'pidgin' ? 'Pidgin' : 'Yoruba'
  const parts = lessons.flatMap((l) => spoken.map((part) => `**${l.title}, ${labels[part]}**\n\n${l[language][part].replace(/^/gm, '> ').replace(/^> $/gm, '>')}`))
  return `### ${name}\n\n${parts.join('\n\n')}`
})
const demo = readFileSync('DEMO.md', 'utf8')
const [before, rest] = demo.split('<!-- languages:start -->')
writeFileSync('DEMO.md', `${before}<!-- languages:start -->\n\n${list.join('\n\n')}\n\n<!-- languages:end -->${rest.split('<!-- languages:end -->')[1]}`)
console.log('DEMO.md language list updated')
