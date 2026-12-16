# Change log
## 2026-12-16 - Add Vanguard Duel
- Add Vanguard Duel, a squad card battler: ten heroes and 180 cards, ten-stage chapters with a branching path, an elite and a boss, star ratings and stage replays, and four 3D arenas with anime-style heroes (three.js r170, vendored) and a 2D fallback.
- Both squads share energy across a queued hand. Drag a card onto its hero to see arrows and an HP forecast, then both sides resolve in speed order with class matchups (×1.38 strong, ×0.68 weak). Music and effects are synthesized in the browser.
- Between battles heroes regenerate 50 HP a minute or heal for gold, level up to 30 (rarer cards need higher levels) and pick from a four-slot loot draft of new cards and gold pouches. Purchases and ads are simulations; Settings → Debug starts untracked trials.
- Load the playtest shim and Sinbad splash, report each campaign stage start, win and loss, and add the icon and public.games migration. This replaces the earlier build reverted in d3998df.

## 2026-12-15 - Draw-a-Bridge: boost, menus, marketplace and music

- Add a hold-to-boost nitro button during runs (Shift or Right arrow on PC) with a limited tank, flames and engine rev; it also pushes the car mid-air. Normal driving physics are unchanged, so every level stays solvable without boosting.
- Add a main menu, an in-game pause menu (Esc), a Settings screen (music and sound volume, mute, hazard routes, vibration, reset progress) and a looping synthesised soundtrack on its own volume bus.
- Add coins (10 per new star, 15 per first bonus coin, 2 per replay win) and a Marketplace with six car skins, six ink colours and three nitro tank upgrades, saved in local storage.

## 2026-12-15 - Add FuseBox

- Add FuseBox, a live power-grid puzzle with 30 handcrafted missions, layered relay trays, solver-checked endless grids, a three-board Daily Blitz, Circuit Credits and toolkit upgrades.
- Load the playtest shim and Sinbad splash and report campaign starts, wins and blackouts. Add the icon and public.games migration.
- Add music: "Static Motion" on the main menu and "Long Time Coming" in missions and the Daily Blitz, both by Kevin MacLeod (incompetech.com) under CC BY 4.0. The old track fades out before the new one fades in, so they never overlap. Music follows the Sound toggle, has a saved volume slider, and is credited in Settings.
- End the round as soon as a snip or burnout leaves no way to balance every district, then open the Retry sheet. Outside the Daily Blitz, a mock rewarded ad offers one second chance per board: it rewinds to just before the loss, clears the heat and adds 15 seconds. If the ad fails, stalls or is skipped, Retry stays free. The coolant ad uses the same mock.

## 2026-12-15 - Update GlassBalance and MagniFlick

- GlassBalance: new build with an interactive step-by-step tutorial on first play (with practice and skip), a Controls & Physics guide, and sound and menu buttons in the HUD.
- MagniFlick: new build with a start screen, a step-through tutorial, and the stage picker, Armory and Pass moved into the top bar. Handcrafted stages still lead into procedural ones.
- Both keep the playtest shim and report progress at each stage start, clear or win, and game over. MagniFlick now counts stages from 0 internally, so it reports stage + 1, and it only reports once the player has launched rather than on page load.

## 2026-12-14 - Add Brain Twist

- Add Brain Twist, a tricky brain-teaser with 20 lateral-thinking levels (tap traps, draggable objects and question words, number-pad riddles, multiple choice), lightbulb hints and skips, synthesised sound effects with a mute toggle, and a no-scroll phone layout for portrait and landscape.
- Load the playtest shim and report progress at each level start and on finishing all 20. Add its icon and the public.games migration.

## 2026-12-14 - Add Live Wire

- Add Live Wire, a wire-sorting puzzle with hands-on repair tools that unlock every 3 blocks, Hint and Skip helpers and crew upgrades.
- Load the playtest shim and report progress at each block start, win and game over. Add its icon and the public.games migration.

## 2026-12-14 - Add Draw-a-Bridge

- Add Draw-a-Bridge, a physics drawing puzzle: draw ramps and bridges, press Play and get the toy car to the flag. 24 levels, with bees, spiders, ladybugs, saws, bridge-eating termites, moving platforms, wind and no-draw zones from level 7. Synthesised sound effects (pencil, engine, coin, crashes, win jingle) with a mute toggle. Every level checked solvable by a headless solver.
- Load the playtest shim and Sinbad splash, and report progress at each level start, win and game over. Add its icon, thumbnail and the public.games migration.
