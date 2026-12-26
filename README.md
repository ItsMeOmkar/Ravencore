# RAVENCORE community website — advanced starter

A responsive, custom-coded community website built with plain HTML, CSS and JavaScript. It includes an editorial dark/red design direction inspired by bold merchandise and culture sites, while using original RAVENCORE branding and layout.

## Run locally

1. Extract the ZIP.
2. Open this folder in VS Code.
3. Start a local web server (VS Code Live Server is fine).
4. Open `index.html` through that server.

A local server is recommended rather than opening the file directly because browser APIs such as `fetch()` and `localStorage` are more predictable over `http://localhost`.

## Included features

- Responsive single-page layout and mobile navigation
- RAVENCORE branding, bold display typography, grain texture and ticker
- Discord invitation links pointing to `https://discord.gg/RJAdQFchu`
- Searchable and filterable member directory
- Events list with locally managed event records
- Season / all-time leaderboard tabs
- Minecraft and GTA RP server information panels
- Optional JSON endpoint polling every 60 seconds
- Browser-local admin workspace for events, members, scores and server settings
- JSON export/import for local content backup
- Reduced-motion support and keyboard-accessible navigation controls

## Important production limitations

This is a front-end starter, not a production backend.

- Admin changes are stored in the current browser's `localStorage`. There is no real authentication, shared database, role permission system or audit trail. Anyone who can open the page can inspect/modify client-side code and local data. Do not treat the local admin panel as secure.
- Member cards and leaderboard scores are starter demo content. They are not fetched from Discord or game services.
- Discord buttons open the supplied invite. Actual Discord OAuth login, guild membership sync, bot actions, server member counts and a live Discord widget require Discord app configuration and a backend.
- Server status only becomes live after a compatible public JSON endpoint is added in Admin → Servers. Endpoint format expected: `{ "online": true, "players": { "online": 12, "max": 50 }, "version": "1.21.x", "motd": "Welcome" }`. The `online` boolean is required. The endpoint must allow browser CORS. If it does not, create a small backend/proxy endpoint; never put private API keys in frontend JavaScript.
- GTA/FiveM and Minecraft server addresses and query endpoints have not been provided, so status is deliberately shown as not configured until supplied.

## Suggested production architecture

Keep this front-end, then add:

1. A backend (Node.js/Express, serverless functions, or Supabase) for protected admin APIs.
2. Authentication with Discord OAuth and server-side role checks for admins.
3. A database (Supabase/PostgreSQL or Firebase) for members, events, leaderboard and settings.
4. Server-side status adapters for Minecraft and FiveM, returning the simple JSON contract above.
5. Deploy the static site on Vercel/Netlify and backend functions/database separately.

## Main files

- `index.html` — page structure
- `styles.css` — design system, layout, responsive styling and motion
- `app.js` — rendering, local storage, admin actions and optional server polling
- `raven-mark.svg` — favicon mark


## Preloader fix
The landing-page preloader now dismisses on `DOMContentLoaded` and has a 5-second fail-safe. This avoids a stuck intro overlay if the main application script fails while loading. After replacing the files, hard-refresh the page with `Ctrl + Shift + R`.
