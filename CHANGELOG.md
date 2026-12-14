# Change log

## 2026-12-14 - Match the client's illustrated app-icon style

- Pull and preserve six upstream commits through 6a2e3de, including three new games and other developers' artwork updates.
- Replace our 19 screenshot/simple-symbol icons with generated close-up game illustrations, keeping optimized 512x512 SVG files, current app names and Anthony Castor bylines. Preserve runtime games, JPEG screenshots and other developers' icons.
- Record artwork hashes and phone/desktop card QA; development originals/prompts stay organized in the parent workspace, and future copy helpers preserve approved icon art. Build/typecheck passes; 327 unit assertions pass with six unchanged older-game failures.

## 2026-12-14 - Add Brain Twist

- Add Brain Twist, a tricky brain-teaser with 20 lateral-thinking levels (tap traps, draggable objects and question words, number-pad riddles, multiple choice), lightbulb hints and skips, synthesised sound effects with a mute toggle, and a no-scroll phone layout for portrait and landscape.
- Load the playtest shim and report progress at each level start and on finishing all 20. Add its icon and the public.games migration.

## 2026-12-14 - Add Live Wire

- Add Live Wire, a wire-sorting puzzle with hands-on repair tools that unlock every 3 blocks, Hint and Skip helpers and crew upgrades.
- Load the playtest shim and report progress at each block start, win and game over. Add its icon and the public.games migration.

## 2026-12-14 - Add Draw-a-Bridge

- Add Draw-a-Bridge, a physics drawing puzzle: draw ramps and bridges, press Play and get the toy car to the flag. 24 levels, with bees, spiders, ladybugs, saws, bridge-eating termites, moving platforms, wind and no-draw zones from level 7. Synthesised sound effects (pencil, engine, coin, crashes, win jingle) with a mute toggle. Every level checked solvable by a headless solver.
- Load the playtest shim and Sinbad splash, and report progress at each level start, win and game over. Add its icon, thumbnail and the public.games migration.

## 2026-12-14 - Use the client's developer-credit format

- Verify all 19 personal bylines live in 38 mobile/desktop card cases, with app titles preserved and another developer's existing byline unchanged. Record qa/developer-credit-live.json; authenticated admin browser testing is not claimed.

- Fetch origin and inspect other developers' existing separate `by <author>` card line; no newer remote commits were available at the start of this change.
- Credit our 19 entries as Anthony Castor, using the same card component and admin contributor data. Explicitly permit the personal byline while keeping studio artwork hidden; preserve other developers, original references and the public grid format.
- Describe session-only telemetry explicitly rather than deriving capability from the former Arkforge author value. Build/typecheck pass; the unit suite retains the same six older-game failures (309 pass).

## 2026-12-14 - Match card captions to app names

- Verify all seven names on the live site across card captions, decoded thumbnails, player headers, iframe accessible titles and browser metadata; record evidence in qa/client-app-names-live.json. Production build/typecheck passed.

- Replace Game 1–5 placeholders with Tidy Room, Bus Fever, Sand Blocks, Sandy Bus and Tasty Travels; rename the toy-workshop card to Toy Tide Workshop. Critter Defense already matches.
- Reuse the same catalog names for card captions, player headers, iframe accessibility titles, page metadata and admin labels. Keep slugs, session/status IDs, runtime artwork and original reference identities.
- Include a title-only database upsert migration without resetting status or feedback. Live database application is not claimed; the catalog controls the visible UI names.

## 2026-12-14 - Include Critter Defense three-map campaign

- Verify all 41 deployed runtime/media hashes and repeat three-map/24-viewport chooser/route/save plus bounded combat/control checks live in Chromium/Edge. Save public verification evidence in qa/.

- Add Lantern Garden, Crystal Tide and Emberleaf Ruins runtime scenery/terrain, authored enemy routes/deployment layouts and map-specific spacing around preserved native five-wave combat.
- Include map chooser/pause, next/retry and saved map selection/clears while retaining approved heroes, emerald/ruby starters, client game ID/tracking and reference link.
- Update metadata, standard SVG/JPEG artwork, runtime hashes and map/client QA. Preserve the distinction between referenced source campaign-win evidence and newly executed client map/navigation/gameplay checks; compiled combat is not an authored-source rewrite.

## 2026-12-14 - Update Critter Defense starter weapon artwork

- Verify the latest deployed starter build: all32 public runtime/media hashes match; fresh Chromium/Edge first-launch, pointer gameplay, reveals, masks and controls pass. Record live evidence in qa/.

- Copy the newest reviewed build: replace leek/matchstick starters with complete emerald sword/ruby dagger silhouettes fitted to original meshes. Preserve all approved characters, full presentation reskin, native timing/geometry/reach and paired masks.
- Correct comparison notes to disclose the two intentionally new alpha regions; preserve the other fourteen weapon-atlas regions. Record exact reviewed-build hash matches and fresh client first-launch/gameplay checks.
- Refresh the standard SVG thumbnail and JPEG screenshot from the actual untouched starting scene; retain existing client game ID, tracking, reference link and no-download presentation.

## 2026-12-14 - Update Supermarket Tycoon to the toy-workshop concept

- Verify the deployed player in Chromium/WebKit, all eighteen public runtime/media hashes, eight responsive cases and private-route denials; record live evidence and canonical LF notice-file hashing.

- Replace the older browser build with the Toy Tide Workshop reskin, preserving the existing catalog name/game ID, tracking and reference link. Include complete runtime assets and third-party notices without private sources/native packaging.
- Retain original continuous catch/carry/stock/sell/upgrade mechanics; update comparison disclosures, image-backed toy/workshop presentation, standard SVG thumbnail and JPEG screenshot.
- Restore the generated ground-guide arrow binding caught by client missing-request QA. Source rules/configuration, all 199 recovered class bodies (apart from the documented existing completion presentation replacement) and coherent rigs remain verified.
- Add scoped game sandbox headers and client browser/hash evidence. No authored gameplay-source acceptance, new persistence, physical-device/full-win certification or gameplay video is claimed.

## 2026-12-13 - Update Critter Defense client browser build

- Replace the older Critter browser adaptation with the approved anime characters, corrected original-size rotating weapons and matching interface/reveal/result presentation. Retain native gameplay and legitimate unit rewards.
- Preserve the client playtest shim and existing game ID, update comparison/disclosure metadata, add scoped sandbox headers, and refresh the standard SVG thumbnail and JPEG screenshot.
- Record runtime hashes and bounded Chromium/Edge iframe gameplay/control QA in qa/ and document scope in CRITTER-TEST-UPDATE.md. Windows WebKit lacks AudioContext and stalls in the supplied engine; no Safari pass, authored gameplay-source rewrite, full victory, APK or gameplay video is claimed.

## 2026-12-13 - Match the client's SVG thumbnail format

- Replace the five new WebP thumbnails with self-contained 512x512 SVG icons containing PNG gameplay artwork, following the existing image-backed client icons and standard public/icons/<slug>.svg paths.
- Update catalog paths, recorded icon hashes and media-format QA; preserve game builds, JPEG screenshots and existing client artwork.

## 2026-12-13 - Check client media format and fix admin thumbnails

- Fetch the client remote before auditing the current catalog and media components.
- Pass the configured image icon to the admin table and detail panel, retaining SVG fallback for older prototypes.
- Document that all five new games include WebP thumbnails and JPEG screenshots; the current client site has no gameplay-video field/player or screenshot gallery, and this handoff contains no gameplay videos.

## 2026-12-13 - Deliver five neutral browser test builds to the client repository

- Add compiled Tidy Room, Bus Fever, Sand Blocks, Sandy Bus and Tasty Travels builds under public/games with all runtime media/content, neutral catalog labels and real gameplay-image icons. Preserve upstream prototypes and the normal build configuration.
- Add the existing playtest shim, explicit session-only telemetry metadata and an idempotent five-game database seed migration; do not claim live SQL application or per-level events.
- Add scoped no-download sandbox headers while preserving same-origin iframe play, gameplay and third-party notices. Do not include APKs, archives, original/source exports or source maps.
- Record this repo, path, remote and branch as the client delivery target in AGENTS.md, README and CLIENT-TEST-BUILDS.md. Test-build handoff does not certify all five authored gameplay sources as complete.

## 2026-12-09 - Temporarily hide studio branding for client review

- Hide imported-game studio bylines and neutralize studio-name mentions in rendered comparison metadata; retain provenance in source records.
- Hide studio/copyright artwork in loading screens, menus and game canvases with transparent same-size delivery assets. Replace reviewed studio-only embedded Lumber/Arrow images without changing gameplay logic or mixed gameplay atlases.
- Remove studio publisher/copyright HTML metadata from these client copies. Preserve game titles, third-party notices, saves, original source projects and the separate HTML delivery folder.
- Temporary presentation change: revert this commit to restore the client's prior branding.

## 2026-12-07 - Add reference and modification disclosures

- Add original/reference titles, Play Store package links, evidence basis and listing verification status to all fourteen imported game records.
- Distinguish nine independent TypeScript reconstructions from five supplied-playable adaptations, including retained content, authored changes, missing/unverified features and five original-export fingerprints.
- Add internal reference overview, per-game comparison pages and downloadable JSON, linked from internal cards and preview headers. Preserve the public playtest site's separation and game runtime files.
- Flag the Slime Tower embedded store destination as not primary-verified and disclose the Arrow Pro 3D / Cube Topia 3D title mismatch. No numerical similarity estimate or full commercial-game parity is claimed.

## 2026-12-07 - Add fourteen Arkforge browser games

- Copy browser HTML/assets into public/games with screenshots and catalog entries; retain existing prototypes and normal build setup.
- Include the existing playtest shim and SQL migration for listing status, sessions and ratings. Per-level progress is not instrumented in these imported builds.
- Leave Buttonwood out. No APKs or external parent workspace are required to serve these games.
