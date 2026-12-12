# Abide preview: design notes

Applies to `the front page (index.html and public/)`. The React app follows the root `DESIGN.md`.

- **Art style:** bold ink comic illustration, textured colour, young Nigerian churchgoers, tropical plants. Stickers are transparent WebP with a cream die-cut edge baked in (about 7KB each) and a soft ink drop shadow; tilt them a few degrees, never more than one per heading. Don't repeat an image within a page.
- **Logo:** the ink tile with a gold cross rising from a cream open Bible, two lime leaves on the stem (`public/favicon.svg`, shared with `/app`). It must read at 16px.
- **Navbar (landing):** brand left, text links centred (Rooms, Calendar, Learn, Companion), Sign in and a lime Get started right. It sticks and turns frosted cream once you scroll. Below 900px the links move into a menu.
- **Companion:** an ink notch with a face. The eyes blink and follow the pointer; it looks up while it thinks, types its reply word by word with a lime voice wave, and reads verses aloud with the device voice. Moods are one value: `'idle' | 'listening' | 'thinking' | 'speaking' | 'care'`. The landing page carries a small version as a launcher. It is a search, not an AI chat, and says so.
- **Room page:** a full photo hero in a comic ink frame, tinted with the room's card colour, a lime Live now pill, and the host with breathing speaking rings. The class island adds Amen: praying hands drift up, the count shows on the button, and a status line tells screen readers.
- **Base:** warm cream, near-black ink `#232018`.
- **Landing rhythm:** cream and solid bands alternate. Forest `#1f4634` (board demo), plum `#3f2d66` (learning), ink (footer). No slogan banner: removed in the audit of 12 December 2026. Never a new colour for every section.
- **Cards on cream:** ochre `#8a5400`, plum `#57398f`, forest `#1f5a3d`, with cream-white text `#fff8e8`.
- **Type:** DM Sans, with Instrument Serif italic for accents and Scripture.
- **Scripture:** a soft underline highlight. No vertical quote bars.
- **Motion:** short, optional, off under reduced motion. The headline types one round of endings, then rests.
- **Lime:** only the main action, the active state and the pen underline.
- **Room cards:** Sunday School large, then two smaller. Never three equal cards.
- **Menu:** the floating island stays at the bottom.
- **State:** name UI states as values (`'live' | 'away'`), not overlapping booleans or DOM attributes.

### Photography

Free licence photos from Nigerian and Ghanaian photographers, chosen to match the warm cream palette. WebP, 1200 to 1400 wide, under 100KB each.

- Hero: [three friends reading the Bible, Lagos](https://unsplash.com/photos/three-women-sitting-on-a-couch-reading-a-book-Dos4d3uIs1U) by Ninthgrid on Unsplash.
- Fellowship room: [group praying in a living room](https://www.pexels.com/photo/group-of-people-praying-in-the-living-room-6860385/) by Tima Miroshnichenko on Pexels.
- Sunday School room: [two friends reading on a sofa, Lagos](https://unsplash.com/photos/a-man-and-a-woman-sitting-on-a-couch-fUIljVViPQ4) by Ninthgrid on Unsplash.
- Ministry team room: [young Christian student missionaries, Ghana](https://unsplash.com/photos/2bfVdCbJ74k) on Unsplash.
- Midweek Prayer room: [African woman praying in church](https://unsplash.com/photos/a-group-of-women-standing-next-to-each-other-vfmd4bVRvCs) on Unsplash.
- Session notes: [marked Bible, Port Harcourt](https://unsplash.com/photos/knWgFurUMrU) by Christopher Akinlade on Unsplash.
- Next lesson: [young man reading the Bible, Nigeria](https://unsplash.com/photos/man-in-blue-and-white-plaid-button-up-shirt-reading-book-RS3Rj5QvVgQ) by Emmanuel Ikwuegbu on Unsplash.
- Calendar: [Cathedral Church of Christ, Marina, Lagos](https://unsplash.com/photos/ornate-church-building-illuminated-at-night-with-clock-tower-BTpIiRv36Q0) on Unsplash.
