# Illustrated app icons — 2026-12-14

The owner requested icons visually similar to the other developers' polished
app-store artwork. Our 19 icons now use generated, game-specific close-up objects
or mascots, bright backgrounds, clean silhouettes and dimensional highlights.
They replace screenshot crops and older simple symbols. No title, developer
name, studio logo or gameplay interface is painted into the new artwork.

Files retain the client convention: `public/icons/<slug>.svg`, 512x512, containing
one optimized PNG. The current family totals about 2.7 MB across all 19 files.
Existing card rounding/lazy loading, actual app captions and `by Anthony Castor`
credits remain. Gameplay runtimes and JPEG screenshots are unchanged. Other
developers' icons and the six upstream commits pulled before this work are
preserved.

Art was made with the built-in image_gen tool. Normal editable originals live in
the development workspace at `projects/<slug>/assets/images/client-app-icon.png`.
`branding/client-icons/generation.json` records the exact prompt set and generated
source paths; `branding/client-icons/manifest.json` records original/output
hashes. They are development records, not required by the client build. Only the
finished SVG icons are required here; normal npm build has no parent-workspace
or image-generation dependency. The game-copy helpers now prefer this approved
art instead of restoring screenshot icons during later gameplay updates.

Client delivery hashes: `qa/illustrated-app-icons.json`. Browser QA:
`qa/illustrated-icons-browser.json` covers all 19 icons at phone/desktop sizes,
decoded dimensions, served-byte hashes, and preserved app names/personal
credits. Build/typecheck passes. The unit suite has 327 passes and the same six
failures in unchanged older games; see `qa/illustrated-icons-unit-tests.json`.
Icon changes do not certify additional gameplay/source conversion or voting.
