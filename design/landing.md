# Abide preview: design notes

Applies to `the front page (index.html and public/)`. The React app follows the root `DESIGN.md`.

- **Art style:** bold ink comic illustration, textured colour, young Nigerian churchgoers, tropical plants. Stickers are transparent PNGs. Don't repeat an image within a page.
- **Base:** warm cream, near-black ink `#232018`.
- **Landing rhythm:** cream and solid bands alternate. Forest `#1f4634` (board demo), plum `#3f2d66` (learning), ink (footer). The banner is a tilted lime ribbon, edge to edge. Never a new colour for every section.
- **Cards on cream:** ochre `#8a5400`, plum `#57398f`, forest `#1f5a3d`, with cream-white text `#fff8e8`.
- **Type:** DM Sans, with Instrument Serif italic for accents and Scripture.
- **Scripture:** a soft underline highlight. No vertical quote bars.
- **Motion:** short, optional, off under reduced motion. The banner pauses on hover and stands still under reduced motion (no pause button, by choice).
- **Menu:** the floating island stays at the bottom.
- **State:** name UI states as values (`'live' | 'away'`), not overlapping booleans or DOM attributes.
