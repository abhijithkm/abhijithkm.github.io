# Project status: abhijithkm.github.io

Last updated: Dec 25, 2026 (animations built on `feature/phone-motion`, not merged). This file is the handoff: read it first when continuing on another machine or in a new chat.

## What this is

Personal portfolio for Abhijith K M, a full-stack software engineer: https://abhijithkm.space (custom domain; abhijithkm.github.io redirects to it).
A static React single-page app, deployed to GitHub Pages from the `dev` branch by GitHub Actions
(`.github/workflows/deploy.yml`: `tsc -b`, `vite build`, Puppeteer prerender of the `/apps` routes, publish `dist`).

- Stack: React 19, TypeScript 5.9, Vite 8, Tailwind 4, react-router 7, framer-motion, fuse.js (search).
- Fonts are self-hosted through `@fontsource` (Schibsted Grotesk, Instrument Sans, Geist Mono, plus Bricolage Grotesque and JetBrains Mono used by an older design).
- Routes: `/` (home), `/apps`, `/apps/:slug`, `/apps/:slug/privacy`, anything else is a 404.
  Android app pages are prerendered because Google Play needs the privacy URL to return HTTP 200.

## Branches and deploys (important)

- `dev` auto-deploys the LIVE site on every push. Never push to `dev` without the owner's approval.
- `master` and `gh-pages` are stale. `staging` and `site-improvements` exist on the remote and are old.
- Work happens on `feature/*` branches. Pushing a feature branch does not deploy.
- Commit identity for this repo is personal: `Abhijith KM <meabhijithkm@gmail.com>` (check `git config user.email` before committing; no Co-Authored-By trailer).

| Branch | What it is | On remote |
|---|---|---|
| `feature/phone-stage` | Design A. Merged to `dev` in PR #2 (merge commit `42e1da4`), live | yes |
| `feature/portfolio-redesign` | Design "Monsoon": dark green, career trail | yes |
| `feature/logbook` | Design B: ruled ledger | local only |
| `feature/datasheet` | Design C: blueprint datasheet | local only |

`feature/logbook` and `feature/datasheet` exist only on the machine they were built on. Push them if they must survive a migration.

## Where the content lives

Not in one file:
- `src/data/profile.ts`: name, tagline, bio, contact, skills, jobs, education, achievements, nav links, social links.
- `src/data/androidApps.json`: all Android apps (text, features, privacy policy). `androidApps.ts` holds the types and helpers.
- `src/data/hobbyApps.ts`: the web projects list.
- `public/`: app icons and screenshots (`public/apps/<slug>/`), project images (`public/projects/hobby/`), `resume.pdf`.
- Some copy is written inside components (Hero blurb, section titles, Contact text). `index.html` has page meta (its share description is out of date).
- Adding an Android app: see `README.md` (JSON entry plus assets under `public/apps/<slug>/`).

## Design: A, "phone stage" (live; source branch `feature/phone-stage`)

- Light cool "fog" theme with ink-navy text. `surface-*` tokens in `src/index.css` are remapped light.
- One pinned phone (`src/components/stage.tsx`) shows the selected Android app's screenshots; selecting an app (tap, or scrolling its row to the middle) re-tints the page with that app's `accent` colour (`--accent`, animated via `@property`).
- Home sections are ruled lists, not card grids. The career trail (study, work, shipped apps, oldest first) is kept.
- Skills section was refreshed from a scan of the owner's project folders (Mobile, Testing and Desktop groups added). Levels on new entries are guesses and may need adjusting.

## Motion (branch `feature/phone-motion`, not merged, not live)

One idea: the phone runs the page. Apps launch on it the way they do on Android, and everything else is quiet support. With reduced motion on, content is simply there.

- `src/components/stage.tsx`: the app window opens from the place it was picked, a splash stays until the first screenshot is ready, screenshots slide and can be swiped, a dot timer has a pause button. The timer stops off screen and while the pointer or keyboard focus is on the phone.
- `src/hooks/useReveal.ts` plus the Motion section of `src/index.css`: children of `.reveal` and `.ruled` appear as they reach the screen. Children are watched one by one; a threshold on a whole section never fires on short screens.
- `src/components/apps/AppLink.tsx` and `src/lib/viewTransition.ts`: the app icon travels to the app page (View Transitions API; a plain link elsewhere).
- `src/components/Experience.tsx`: the trail line is drawn by scrolling.
- `src/lib/motion.ts`: `skipEntrance()` turns entrances off for prerendered pages and automated browsers, so the prerendered HTML is never half faded. Tests must override `navigator.webdriver` to see the motion.

Things that bit:

- Do not reveal rows with `clip-path`: Chrome lets no click through until the animation ends.
- Do not animate `height: auto` with framer-motion while scrolling: it restores the scroll position. The mobile menu uses CSS grid rows.
- Every change of `--accent` restyles the whole page, so it changes in 12 steps, not every frame.
- Pages and home sections are imported statically. Lazy ones left the hero and nav links dead until they arrived, and replaced prerendered pages with a spinner.

## Current status

Design A is merged to `dev` (PR #2, Nov 10, 2026) and live. The deploy workflow for `42e1da4` finished successfully.

Checked on the live site (desktop): home renders, the phone stage lists Motora, TinySteps, Fuel Tracker and ReadRhythm, the three fonts load, and `/resume.pdf` and the app privacy URLs return 200 (the four privacy pages are prerendered with their text). An unknown path returns a real 404.

Before merging, in the local build: every route had no horizontal overflow at 375px; the Ctrl+K palette (search, arrows, Esc) and the screenshot lightbox (arrows, Esc) work in the light style.

Not checked: the live app pages at phone width, Tab order and screen-reader behaviour of the dialogs (the lightbox has no real focus trap).

Known quirk: if one script chunk fails to load (seen once as a network error), the SPA stays blank until a reload; there is no retry.

## What's left

0. Motion branch: owner to look at it, then merge to `dev` (that deploys it). Not tested in Safari, Firefox or on a real phone.
1. Owner decisions:
   - Fuel Tracker's Google Play link returns 404, and it is still counted in "8 live on Google Play". Republish it or set its `playStoreUrl` to null.
   - `public/apps/MyWorkDay/` is still live: its GitHub button is a 404 and its privacy page shows a different contact address from the other apps.
   - Confirm the current-employer line in `profile.ts` (it may be out of date; the hero repeats it).
   - Rename the "C# / .NET 8" skill (the work spans several .NET versions)?
   - Give Motora its own `accent` colour in `androidApps.json`.
   - Review the skill levels set on the new entries.
   - Check the three new app entries: copy, privacy text and `effectiveDate` (Nov 11, 2026) were written from the Play listing and its Data safety section (no data collected or shared), not from source code. `releaseYear` is left out for PregApp and Panam (unknown), `tech` is empty for Price Calculator and PregApp (stack unknown), and Panam lists only SQLite. Panam's screenshots are AI-style promo graphics with garbled text; swap in real screens if wanted.
2. Cleanup: move the hard-coded component text into `profile.ts`; update the stale share description in `index.html`.
3. Use the `abhijithkm.space` privacy URLs in Play Console (the github.io ones add a 301 before the 200).
4. Add `robots.txt` and a sitemap (both return 404 today).
5. Decide what to do with the unused design branches (keep, push `feature/logbook` and `feature/datasheet`, or delete).
6. Found in the Dec 2026 audit, not fixed:
   - Command palette: "Project" results do nothing (there is no `#projects` section), and the arrow keys move the selection out of view.
   - Lightbox and palette: keyboard focus is not moved in, kept in or returned, and the page scrolls behind them.
   - Text contrast below 4.5:1: inactive nav links, dates, footer, experience text.
   - Shift+Tab can hide the focused row under the header (`scroll-padding-top` would fix it), and there is no skip link.
   - Canonical and share URLs still use `abhijithkm.github.io` (`src/hooks/usePageMeta.ts`, `index.html`).
   - Fuel Tracker's four screenshots are PNGs of 1.6 to 1.8 MB each; convert them to JPG.
   - `/apps` pages scroll sideways below 355px, and project descriptions are cut off on phones.
   - Unused: `src/hooks/useScrollReveal.ts`, `react-intersection-observer`, the `three` packages, Bricolage Grotesque and `@fontsource/jetbrains-mono`.
7. Optional: add more projects to the Projects list (needs a live URL and an image per entry). The owner is also considering making some repos public; that review lives outside this repo.

## Running it locally

- `npm install`, then `npm run dev -- --port 3456 --strictPort` (port 5173 was blocked on the owner's Windows machine with EACCES).
- A local `.claude/launch.json` (not committed) holds a `dev` entry for the preview tooling; recreate it if missing.
- `npm run build:quick` (typecheck + build). `npm run build` also regenerates screenshots/OG image and prerenders (needs Chrome via Puppeteer).
- Extra worktrees for side-by-side design previews need a `node_modules` junction and a git-ignored `vite.config.local.ts` that allows the parent folder in `server.fs.allow`, otherwise fonts return 403.

## Tooling notes

- The shell tool fails on very long heredocs (keep each file under about 5 KB) and on the literal string `"--d"`.
- A GateGuard hook denies the first edit, write or destructive command per path: state the facts it asks for, then retry.

## Session history

- Nov 6, 2026: added ReadRhythm to the Android apps and pushed to `dev` (live).
- Nov 6 to 7, 2026: redesigned the site (Monsoon), then built alternatives A, B, C and a game-map idea (dropped). Chose A.
- Nov 7 to 10, 2026: pushed A, refreshed the skills section from the owner's project folders, restyled app pages and popups to match A, audited GitHub repos (outside this repo), wrote this file, verified and committed the restyle.
- Nov 10, 2026: opened and merged PR #2 (design A to `dev`), checked the live site on `abhijithkm.space`, updated this file through a PR.
- Nov 11, 2026: Motora went live on Google Play; set its `playStoreUrl` in `androidApps.json`. Added Price Calculator, PregApp and Panam (all by Envisage Systems Inc on Play) with their icons and screenshots from the Play listings, so the site now shows 7 live apps. Fixed the stray empty segment in the apps list meta line when `releaseYear` is missing.
- Dec 12, 2026: added Gearwise (OBD2 car app, `space.abhijithkm.gearwise`, not on Play yet so `playStoreUrl` is null) on branch `feature/gearwise`, with its icon and 6 framed Play screenshots. Its privacy policy was written from the app's source: no network requests, backup off, location only while a trip records. Added an optional `privacy.storedOnDevice` list to the schema; when set, the policy lists what stays on the device instead of saying the app stores nothing. Play privacy URL: `https://abhijithkm.space/apps/gearwise/privacy/`. Set `playStoreUrl` once the listing is live.
- Dec 20, 2026: Gearwise went live on Google Play; set its `playStoreUrl` in `androidApps.json` on branch `feature/gearwise-live`, so the site now shows 8 live apps.
- Dec 23 to 25, 2026: audited the live site and built the animations on branch `feature/phone-motion`, with fixes for what the audit found in the same code: sideways overflow that pushed the menu button off phone screens, section links and Back landing at the top, sections staying invisible on short screens, hero and nav links dead while loading, app icons hidden under the nav on laptops, prerendered pages blanking, and Shopping List wrongly listed as on Google Play.
- Dec 26, 2026: added Download Manager (free Windows app, landing page at `https://abhijithkm.space/new-download-manager/`) to the Projects list on branch `feature/download-manager`, with a picture of its landing page. The list is no longer web only, so the section and the hero now say "web and desktop".
- Dec 28, 2026: the app was renamed. The Projects list now says Otter Download Manager, on branch `feature/otter-name`, with a new picture of its landing page. The address is the same.
- Dec 28, 2026: the app's repository is now `otter-download-manager`, so its landing page moved to `https://abhijithkm.space/otter-download-manager/`. GitHub Pages does not forward the old address, so `public/new-download-manager/index.html` does, on branch `feature/otter-address`. Keep that page: links to the old address were shared. It only works while no repository is called `new-download-manager`.
