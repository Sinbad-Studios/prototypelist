# Toy Tide Workshop — browser update

Owner request: include the latest `projects/supermarket-tycoon` concept build in
the existing client repository. This replaces the older browser copy at
`/play/supermarket-tycoon`. At the owner's request, the displayed app/card name is
now **Toy Tide Workshop**, matching the current browser concept. The existing
`supermarket-tycoon` game ID/route remains so tracking/status/reference records
continue to identify the same game.

Catch floating wooden toy kits, process them into star blocks, carry/stock the
gift counter, sell orders and collect round tokens. The original continuous
scenario retains its six upgrades, movement, anchors, prices, timing and unlocks.
New artwork includes generated toy/staff materials, coherent toy-brick/token
models, workshop scenery and image-backed controls. Original staff rigs, UVs,
animation data, original audio and required third-party notices remain.

This is a compiled gameplay concept reskin with typed presentation/tooling, not
an authored TypeScript gameplay simulation or a new full commercial campaign.
Reload/replay resets the scenario; no new saves or levels are claimed. There is
no visible game/studio branding or store/download/export action in the preview.

The sixteen runtime files (about 24.8 MB) are under
`public/games/supermarket-tycoon/`. Only paths admitted by the project's browser
server allowlist were copied. Raw references, TypeScript, maps, prompts, unused
legacy output, APKs and native scaffolding are excluded. The existing playtest
shim is added to the HTML head. Normal `npm ci` / `npm run build` includes the
complete browser build; no parent-workspace access or new database row is needed.
Per-level telemetry remains uninstrumented; existing session/rating tracking is
retained. Browser resources necessarily remain capturable by users/extensions.

The listing icon uses the client's standard 512x512 self-contained SVG with PNG
artwork at `public/icons/supermarket-tycoon.svg`; a JPEG screenshot is refreshed.
The current client site has no gameplay-video field/player. Game responses use
the existing no-download/no-popup sandbox policy.

Client QA records runtime hashes in `qa/supermarket-client-files.json` and browser
checks in `qa/supermarket-client-update.json`. Actual native-guide pointer play
exercises catch, carry, stocking, sale and token collection in Chromium; WebKit
also verifies real movement. Both cover desktop, phone portrait, landscape and
small-phone layout, loaded/contained image graphics, HUD bounds, missing/external
requests, private-path 404s and blocked download/popups. These are desktop browser
engines, not physical-device certification or a new natural-full-win claim.

The source project's existing natural full-completion/replay and 199-class,
configuration/rig/geometry evidence remain separate. During client checking, a
missing native ground-guide texture binding (`RF.a`) was found and restored to
the existing generated arrow. No rule/configuration/class-body changes were
needed; source invariants and strict TypeScript were rerun successfully.

Production compilation/typecheck passed. Unit results remain 309 passing and
six failures in unchanged older games; no Supermarket assertions failed. The
full report is `qa/supermarket-client-unit-tests.json`.

## Live verification

The client update was pushed as `174e4c3` and verified at
`https://prototype.sinbadstudios.com/play/supermarket-tycoon` on 2026-12-14.
All eighteen runtime/media hashes match the deployed files, including the SVG
thumbnail and JPEG screenshot. Hash records use Git's canonical LF text line
endings; notice content is preserved. The live Chromium catch/carry/stock/sale/
token-collection check and WebKit pointer-movement check passed, along with all
eight responsive cases and download/popup checks. Source/reference/map paths are
denied (403 or 404) rather than served. See `qa/supermarket-client-live.json` and
`qa/supermarket-client-public-hashes.json`. No manual per-game check by the owner
was required for these live verification steps.
