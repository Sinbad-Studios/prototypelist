# Critter Defense browser update — 2026-12-13

At the owner's request, the updated local Critter Defense preview replaces the
older browser copy in this client repository. Route: `/play/critter-defense`.
No Android package is included or needed. No new game row/database migration is
required: this updates the existing `critter-defense` catalog and game ID.

The build contains the approved anime artwork for twelve hero tiers and four
enemies, matching interface/combat/reveal/result artwork, and corrected original-
size rotating weapons. Original weapon geometry, timing and paired masks remain.
The supplied placement, merging, combat, unit rewards and result/retry behavior
are retained. Reviewed store actions and branding paths remain hidden. There is
no new studio splash. Required runtime notices and original audio are retained.

This is compiled Cocos gameplay with TypeScript presentation changes, not an
accepted authored TypeScript gameplay rewrite or the complete Play Store game.
The existing reference title/package/Play Store link remain in comparison
metadata; modification notes now describe this anime update accurately. Session
and rating integration uses the existing shim; no per-level events are invented.

All thirty runtime files live under `public/games/critter-defense/` (about
34.6 MB), with the same-origin client shim added to the HTML head. Old runtime,
native scaffolding and unused branding/UI assets were removed from this folder.
The standard Next.js build includes the files without parent-workspace access.
The thumbnail follows `public/icons/critter-defense.svg`: a self-contained
512x512 SVG with PNG artwork. A JPEG screenshot is also refreshed. No gameplay
video integration is claimed; the current client site has no video field/player.

`next.config.ts` applies the same no-download/no-popup game sandbox used by the
five new test games. Game-initiated download/store actions are blocked, but
browser-delivered resources remain observable/capturable by users/extensions.
No source maps, source/reference exports, APKs or private source art notes ship.

Verification is recorded in `qa/critter-client-files.json` (all runtime hashes)
and `qa/critter-client-update.json` (client iframe browser regression). Checks
exercise actual native-guide pointer placement/merges/reveals, paired weapon
alignment, pause/resume/mute, responsive fit, missing/external requests and
download/popup restrictions in Chromium and installed Microsoft Edge. This bounded regression
does not certify a natural full-game victory. No physical-phone/native tests
are implied. Production compilation/typecheck also pass.

The unit suite still reports the same six failures in unchanged older games
(309 pass); no Critter assertions fail. See `qa/critter-client-unit-tests.json`.

Windows Playwright WebKit does not expose an AudioContext constructor in this
environment. The supplied Cocos audio preloader therefore stalls before scene
creation in that runner. This check did not pass; no Safari/iOS compatibility
claim is made. Its diagnostic is recorded with the client QA evidence.
