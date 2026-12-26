# Glow Block

## 1. Publish the app (PWA)
1. Keep `index.html`, `manifest.webmanifest`, `sw.js` and all `icon-*.png` files in one folder.
2. Upload them to HTTPS hosting (GitHub Pages, Netlify or Cloudflare Pages).
3. Android Chrome: menu → "Install app" or "Add to Home screen".
4. iPhone Safari: Share → "Add to Home Screen".

Opening the HTML file directly lets you play, but not install.
After changing the game, bump `VERSION` in `sw.js`, or phones keep the old copy.

## 2. Online leaderboard (Cloudflare)
1. Create a D1 database in the Cloudflare dashboard.
2. Run `schema.sql` in its Console.
3. Create a Worker, paste in `leaderboard-worker.js` and Deploy.
4. In the Worker's Bindings, add the database with the name `DB`.
5. In `index.html`, set `const API = '';` to the Worker URL (no trailing `/`).
6. Bump `VERSION` in `sw.js` and upload again.

## Limits
- Scores are sent from the phone, so a skilled person can fake them. Not enough if you give prizes.
- Nicknames are not filtered. Add a filter before going public.
- You store nicknames and scores, so publish a privacy policy.
