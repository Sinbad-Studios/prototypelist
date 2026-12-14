<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Owner client-delivery instructions (2026-12-13)

This is the client repository: `D:\Development\AndroidDevelopment\prototypelist`,
remote `https://github.com/Sinbad-Studios/prototypelist`, branch `main`.
The owner explicitly authorized committing/pushing the five new compiled browser
test builds here. Do not stop at an external `htmlbuildclient` staging copy or
ask the owner to repeat this target when continuing this delivery.

Put complete runtime builds under `public/games/<slug>/`; register them in the
catalog, include a real game icon and a Supabase game-row migration. Use the
normal existing Next.js build and playtest iframe/shim. Preserve upstream work.
Do not add build-time dependencies on the parent Android workspace.

These five previews are build-only tests: no intentional studio/game/ownership
branding, promotional CTA or visible level labels. Do not inject a studio splash.
Keep third-party notices and gameplay/progress/results. No source/reference
exports, maps, APKs, credentials or signing files belong in public game output.
Session/rating tracking may be integrated without fabricating per-level events.

Run scoped QA/build/typecheck, commit and push authorized client changes, verify
the remote hash, and report whether the SQL migration was applied. Test-build
publication is not acceptance of all five editable gameplay implementations.
See `CLIENT-TEST-BUILDS.md` for the exact handoff and current limitations.

The owner also requested updating the existing Critter Defense browser build
from `projects/critter-defense` on 2026-12-13. This client artifact update is
authorized for commit/push here; preserve unrelated local-only project/source
work. Follow `CRITTER-TEST-UPDATE.md` and its compiled-gameplay scope disclosure.

On 2026-12-14 the owner also authorized including the updated Supermarket Tycoon
Toy Tide Workshop compiled browser build here. Preserve its existing game ID,
client tracking/status and reference link; use standard SVG thumbnails and the
normal build. See `SUPERMARKET-TEST-UPDATE.md`. This scoped client build update is
authorized for commit/push; source/reference/native work remains separate.

Latest Critter request (2026-12-14): copy the newer emerald-sword/ruby-dagger
starter build. Those two alpha regions intentionally replace the old leek and
matchstick; do not restore them using historical whole-atlas alpha assumptions.
Preserve native meshes/timing and the other approved art. Client build update,
QA and commit/push are authorized; see CRITTER-TEST-UPDATE.md.

The owner's next Critter update on 2026-12-14 adds three authored maps, chooser,
next/retry and saved clears. Include all nine runtime map PNGs and the current
host, preserve approved heroes/weapons, and update client metadata/artwork/QA.
Commit/push this client build as requested. See source MAPS-HANDOFF.md and client
CRITTER-TEST-UPDATE.md; distinguish authored map/progression work from preserved
compiled combat and referenced source campaign-win tests from new client checks.

Owner naming correction (2026-12-14): thumbnail/card captions must match current
app names. Use Tidy Room, Bus Fever, Sand Blocks, Sandy Bus, Tasty Travels and
Toy Tide Workshop; Critter Defense already matches. Do not restore numbered
Game 1–5 placeholders or the retired Supermarket Tycoon display title. Preserve
slugs, tracking/status and original reference identities. Client catalog names
also drive player headers, metadata and admin names. This is a display-name
correction, not permission to add branding inside the neutral game canvases.

Owner developer-name request (2026-12-14): use the existing separate card byline
format `by Anthony Castor` for our fourteen imported games and five new previews.
Keep studio artwork hidden and preserve other developers' credits and original
reference identities. `showAuthorCredit` explicitly allows this personal credit
alongside `hideStudioBranding`; admin contributor data uses the same author.
Public player grids retain their existing no-byline format. Do not rename app
titles to include the author or add personal names to game artwork. Telemetry
capability must use `progressTracking`, not tests against an author's name.

Owner icon-style request (2026-12-14): our19 listing icons use the approved
generated illustrated app-icon family, not screenshot crops. Keep the standard
512x512 SVG paths, personal credits and app names. Preserve these illustrations
when refreshing gameplay builds; do not regenerate screenshot icons over them.
Only our icons are replaced; preserve other developers' assets. See APP-ICON-ART.md.
