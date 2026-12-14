# Client test-build delivery — 2026-12-13

## Target and owner authorization

This is the client's delivery repository:

- Local: `D:\Development\AndroidDevelopment\prototypelist`
- Remote: `https://github.com/Sinbad-Studios/prototypelist`
- Branch: `main`

The owner explicitly requested committing and pushing the five new browser test
builds here. Preparing `htmlbuildclient/games` alone is staging, not completion
of this client-repo instruction. Do not require the owner to identify this repo
again when continuing this handoff. Existing upstream games and site behavior
must be preserved.

## Included builds

Owner naming correction, 2026-12-14: card captions use the actual app names
below. The same catalog titles drive player headers, metadata and admin labels.
`20261214010000_align_client_app_names.sql` aligns database titles while keeping
slugs/status/feedback. This migration is included, not applied to the live
database here; visible UI titles come directly from the client catalog.

| Client label | Game folder / play route | Status |
| --- | --- | --- |
| Tidy Room | `/play/tidy-room` | Supplied 201-object room and saved-room creator; its source record declares scoped local completion |
| Bus Fever | `/play/bus-fever` | Work-in-progress test build |
| Sand Blocks | `/play/sand-blocks` | Work-in-progress test build |
| Sandy Bus | `/play/sandy-bus` | Work-in-progress test build |
| Tasty Travels | `/play/tasty-travels` | Work-in-progress test build |

The five complete compiled outputs are under `public/games/<slug>/`. Their
runtime files total about 95 MB. Normal `npm ci` and `npm run build` include
them; the deployment does not need the parent Android workspace, APKs or source
projects. No new build machinery is required. Game content JSON is runtime data
and must remain alongside assets/scripts. `lib/new01-test-games.json` supplies
the listing records; real screenshot-based SVG icons are included.

## Presentation and playtest integration

These previews intentionally have neutral labels: no studio/game ownership
branding, promotional/store/download CTA or visible in-game level labels. The
client splash is not injected into these five games. Tutorials, progress/capacity
counters, real content and result/retry flows remain. Existing prototypes retain
their presentation. Studio bylines are suppressed by the existing hide flag.

Only the existing playtest shim is added to each copied HTML head. It routes
direct game entry into the client `/play/<slug>` page and supports existing
session/input/rating tracking. The internal host is an untracked preview; the
public host retains the existing registration/status/feedback behavior.
`progressTracking: "session-only"` explicitly identifies the absence of per-level
events; no fabricated levels are emitted.

`next.config.ts` adds no-download/no-popup sandbox response headers only for
these five game directories. The same-origin iframe remains allowed. For an
alternative static server, apply equivalent headers; a copied `.htaccess` would
not configure Next.js. Browser-delivered resources remain observable/capturable;
no absolute anti-copy/IDM protection is claimed.

## Database step

Apply `supabase/migrations/20261213000000_add_new01_browser_tests.sql` once on the
existing Supabase project. It adds five game rows without resetting existing
statuses. A frontend push/build does not execute SQL migrations. Until applied,
listing can use the existing default status but session/rating inserts for these
slugs can fail their foreign-key check. The handoff does not claim that this SQL
has been applied to the client's live database.

## Scope, provenance and checks

This is a compiled runtime handoff for testing, not delivery/acceptance of all
five editable TypeScript gameplay sources. Four implementations remain in
progress; Tidy Room's completion record is limited to its supplied room/creator.
No source/reference files, original HTML exports, source maps, Android packages,
archives, credentials, signing files or private QA are served in these builds.
Third-party runtime notices are retained. Client QA manifests record delivered
file hashes and the sole entry-point shim modification.

Before pushing updates: preserve upstream changes; verify listing, icons, SQL
rows, copied hashes, actual browser input, local asset loading, responsive fit
and download/private-path restrictions. Run the normal client build/typecheck.
Record inherited failures separately rather than claiming they were introduced
or silently suppressing them. Commit and push the reviewed client files, verify
the remote branch hash, and state the migration status in the handoff.

## Verification recorded for this handoff

Media-format follow-up: fetched `origin/main` on 2026-12-13 before reviewing the
current client schema, listing and dashboard. The existing catalog has no video
or screenshot-gallery field, and the site has no gameplay-video component. Each
new game includes a real 512x512 SVG listing thumbnail and a 960x600 JPEG under
`public/screenshots/`; those screenshots are delivered assets, not a rendered
gallery. No gameplay video was included. The admin table and detail panel now
use the same optional catalog icon as the public/internal lists, with SVG fallback
for older entries. The five icons now follow the client's standard
`public/icons/<slug>.svg` paths and its existing embedded-PNG SVG convention;
the earlier WebP thumbnails were replaced at the owner's request. Authenticated admin browser QA was not performed in this
follow-up; production compilation verifies that the server passes the icon field
through to both dashboard image locations.

- Normal production build and TypeScript check passed.
- All 563 delivered runtime files match the recorded SHA-256 hashes.
- All five listing links and SVG icons are present in the rendered homepage.
- Chromium and WebKit each loaded and accepted pointer input in all five games
  inside the client player at a mobile viewport; desktop fit also passed.
- Game asset requests succeeded; sandbox download/popup attempts were blocked;
  checked source-map, source, reference and credential paths returned 404.
- Unit suite: 309 passed, six failed in unchanged older games. Bombbreaker lacks
  its expected head shim; Fishapocalypse, Grimatch, Bombbreaker, Deadstep and
  HordesSurvivor lack the expected progress call. Their runtime files were not
  modified by this handoff. No new-game unit assertions failed.

Evidence: `qa/new01-test-builds.json`, `qa/new01-test-qa.json` and
`qa/new01-unit-tests.json`. The migration remains unapplied to the live database.
