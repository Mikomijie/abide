# Abide frontend preview

The standalone browser prototype lives in `public/abide-preview/`. Run the existing `npm run dev` command and open `/abide-preview/index.html`. Useful routes include `#rooms`, `#room/sunday-school`, `#notes/sunday-school`, and `#learn`.

- `app.js` contains the lobby, room shell, session notes, and quick finder.
- `board.js` contains the member and facilitator boards, page navigation, uploads, and highlights.
- `learn.js` contains the local learning and facilitator workflows.
- `style.css` and `art/` contain the visual assets and layout.

This preview uses browser storage, demo data, and temporary facilitator controls. Port the UI into the existing React app and connect it to the app’s room and authentication state when integrating. The preview service worker is scoped to its own folder.
