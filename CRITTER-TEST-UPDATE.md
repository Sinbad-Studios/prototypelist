# Critter Defense browser update — 2026-12-13

## Latest update — three-map campaign, 2026-12-14

The latest owner-requested build adds Lantern Garden, Crystal Tide and Emberleaf
Ruins. These are newly authored environments/routes/deployment layouts, not
recovered commercial levels. Each uses the native five-wave combat, while legal
placement cells and enemy spacing vary by map. All approved anime heroes and the
corrected emerald/ruby starters remain. The home-shaped **Choose map** button
pauses the battle and opens three image-backed cards; choosing one starts a new
battle. Wins save clears and offer the next map; losses offer retry without a
clear. The final win returns to the chooser. Selection/clears use the versioned
`critter-anime-maps-v1` localStorage key; an unfinished battle is not serialized.

The current build has 39 runtime files (about 45.7 MB), including nine separate map
PNGs. Only runtime scenery/floor/road images are shipped, without source boards,
prompts, reference files or source maps. This is a typed map/progression extension
around compiled Cocos combat, not a complete authored combat rewrite. It retains
the same client game ID, play route, reference link and session/rating shim;
per-map/level telemetry is still uninstrumented. The SVG thumbnail and JPEG
screenshot are refreshed for the new starting map.

New client QA checks all three maps and four viewport sizes in Chromium and
installed Edge, including actual chooser navigation/pause/return, native route/
grid binding, contained loaded images, viewport fit and saved selection without
a URL query. Existing pointer merge/reveal, starting weapon, paired-mask and
control checks also run on this build. `qa/critter-client-maps.json` and
`qa/critter-map-delivery.json` record those checks and the copy's exact map asset/
module matches to prior reviewed project evidence. The source project's three
five-wave wins, natural loss/retry and saved clears are referenced separately;
that campaign test used the uniform Cocos clock at 4x (loss at 6x), without grants. This
client copy step does not claim a newly rerun full campaign. The known Windows
WebKit audio limitation remains.

Published client map build: `157141e`. Live verification passed at
`https://prototype.sinbadstudios.com/play/critter-defense`: all 41 runtime/media
hashes match; all three maps pass chooser/route/layout/saved-selection checks
across 24 Chromium/Edge map/viewport cases. Live native-guide merges/reveals,
untouched starter binding, paired masks and controls also pass. Evidence:
`qa/critter-client-live.json`, `qa/critter-client-public-hashes.json` and
`qa/critter-client-maps-live.json`.

## Latest update — 2026-12-14 starter weapons

The owner requested the newer project build after the initial client update.
The actual level-zero starters now use a complete emerald crystal sword and
ruby crystal dagger, replacing the former leek and matchstick silhouettes.
These two packed regions intentionally have new transparency; do not describe
the entire weapon atlas as retaining original alpha. The other fourteen packed
weapon regions are unchanged. Approved anime characters and the full interface,
reveal and result reskin remain.

Original frame/UV meshes, pivots, native clip timing/counts/scales, collision
reach and complementary weapon masks remain. The new sprites fit uniformly
inside the original UV triangles; no giant rings or old RGB fragments are added.
The client host and attack atlas exactly match the project's latest reviewed
starter build. `qa/critter-starter-delivery.json` records those hashes and
explicitly distinguishes existing source fixture evidence from new client QA.
The source's earlier whole-atlas exact-alpha/v2 records are historical for the
two changed starter regions.

The current client checks include untouched first-launch LV1 rig binding and
capture before pointer input, followed by actual placement/merges/reveals,
paired-mask alignment and controls in Chromium and installed Edge. The standard
512x512 SVG thumbnail and JPEG screenshot are refreshed from this starter scene.
The known Windows WebKit missing-AudioContext limitation below still applies.

The starter update was pushed as `195be4e` and checked live at
`https://prototype.sinbadstudios.com/play/critter-defense`. All32 runtime/media
hashes match, including the new weapon atlas and refreshed SVG/JPEG artwork.
Live untouched-start capture/binding, real merges/reveals, paired-mask alignment,
pause/resume/mute and responsive checks pass in Chromium and installed Edge.
See `qa/critter-client-live.json` and `qa/critter-client-public-hashes.json`.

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
