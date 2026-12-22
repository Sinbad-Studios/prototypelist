# Change log
## 2026-12-22 - MagniFlick: Classic and Endless modes, stars, flick counter and consumables

- The main menu and the stage picker now split Classic Mode (the 16 handcrafted stages) from Endless Mode (the generated arenas, which used to follow stage 16). Clearing a Classic stage unlocks the next one. Endless is a run from Wave 1 that ends when the flicks run out or the puck hits plasma, and it keeps the highest wave and best score. Reset in a run past Wave 1 asks for a second tap.
- Classic stages earn 1 to 3 stars: 3 for using up to a third of the stage's flicks (rounded up), 2 for up to two thirds, 1 for any clear. The best result is saved per stage and shown in the picker. Stage Clear pops the stars in, shows flicks used out of the limit and offers Retry for 3★. Flicks added by Extra Flicks or a Second Chance don't loosen the star limits.
- The bottom HUD shows "FLICKS: 4 / 6" with one mini puck per flick. Each dims as it is fired, and the counter pulses amber to red on the last one.
- Four consumables sit in a tray beside the counter: Shield (bounces off the next plasma wall), Freeze Time (6 s for moving pieces and core shields), Extra Flicks (+2, also from the out-of-flicks card) and Destroyer (shatters the next block, magnet, bumper, weight or core shield without deflecting the shot). The aim preview takes an active item into account. An item that would do nothing in the arena isn't spent.
- Items cost Flux (one) or Gems (three) in a new Armory section, or a rewarded ad for one. The Tactical Kit bundle and two new Polarity Pass tiers (40 and 60 cores) also give them. Tapping an empty slot opens a Buy / Watch Ad prompt.
- An open drawer or prompt now pauses the arena. A Second Chance adds two flicks to those left (it used to set them to two). The Double Flux ad returns to the Stage Clear card.
## 2026-12-22 - Draw-a-Bridge: dev mode

- Add a Dev mode switch under Settings > Developer (or add ?dev=1 to the address; ?dev=0 turns it off). It opens all 32 levels, every Marketplace car, ink, material and nitro tank to equip for free, shows unlimited coins and bulbs, and makes hints free. A red DEV badge shows next to the coins and in the game HUD.
- Dev mode leaves real progress alone: wins in dev mode aren't saved, dev hint use is kept apart, and items equipped but never bought fall back to the defaults when it's switched off.

## 2026-12-22 - EchoVault: pause menu, debug tools and fixed vault layouts

- Every vault number now has one fixed layout, so a vault can be studied and replayed. Before, each try built a new maze.
- Extra walls that would seal the way to the keycard or the hatch are left out. On phone-sized screens this could happen from Vault 9 on, and with fixed layouts a retry could not get around it. The first 60 vaults are checked at five screen sizes.
- A ☰ button (or Escape) pauses the vault and opens a menu: Resume, Restart, Sonar Lab, Threat Intel and Exit to Main Menu. Escape closes an open Sonar Lab or Threat Intel first.
- A DBG button opens testing tools: God Mode, full-map X-Ray, skip to the next vault, +1,000 shards and refill all gadgets.
- Shorter shop texts and simpler synthesized sounds. The top bar is tighter so the new buttons fit on a 375 px wide phone.

## 2026-12-17 - Draw-a-Bridge: terrain, two-road levels and 8 new levels

- Add curved terrain (rolling hills, steep slopes, valley pits, floating islands, overhangs) and rock ceilings for tunnels. Grass is drawn on any ground that faces up, and shape snapping uses every grass edge.
- Add two-road levels: a high road and a low road reach the same flag. Coloured chips show each road; finishing by a road stamps it, and stamping both gives a free hint bulb. Hints show the cheaper road first and can switch to the other road.
- Add 8 levels mixed into the list (now 32): Rolling Hills (3), Two Roads (7), Tunnel Vision (12), High or Low (17), Overhang Alley (20), Valley Run (23), Switchback (27) and Grand Tour (31). Every road on every level has a hint checked to win when traced 1.5 px off, and star targets come from the cheapest solution found.
- Existing saves move their stars, best ink, bonus coins and hints to the renumbered levels, and keep the same furthest level unlocked. Metal now unlocks at Termite Trouble (level 18).

## 2026-12-16 - Draw-a-Bridge: bridge materials, shape tools and hints

- Add four bridge materials, picked from a tray under the stage: Wood (x1 ink), Metal (x2 ink, termites can't chew it, free from level 14), Rubber (x1.5 ink, pops the car up so a short pad can hop a gap, 150 coins) and Ice (x0.5 ink, no grip, 120 coins). Wood behaves exactly as before, so existing level solutions still work.
- Add shape tools on the pencil (tap it again): Free, Line (snaps to 15 degree steps), Arc (set both ends, drag the bend handle, then Place) and Ramp. Ends snap to cliff corners and line ends; a Snap toggle turns it off.
- Add lightbulb hints: show the ends of a working bridge (1 bulb), the whole bridge as a gold outline (1 bulb, caps the level at 2 stars) or watch it solved (40 coins, caps at 1 star). Start with 3 bulbs, earn 1 per 3 new stars, buy more for 25 coins. Every hint bridge is checked to win even when traced 1.5 px off.
- Marketplace gains a Materials tab; the Nitro tab is now Boosts and also sells hint bulbs.

## 2026-12-21 - MagniFlick: combo bounce on shattered cores
- Shattering a core now bounces the puck off its surface instead of letting it pass through at 85% speed. The bounce keeps 92% of the speed (5% more per chain step, up to five), never less than 380 px/s and never more than 900 px/s, so the puck can reach another core without flying out of control.
- Cores shattered within 2 s of flight time of each other in one flick form a chain. Each bounce turns up to 8° toward the best-aligned core still standing within 330 px, 4° more per chain step, up to 20°.
- Chain rewards: score is 250 × the chain count, each step after the first adds 10 Flux, and a x3 chain hands one flick back (once per flick, never above the stage's limit).
- Feedback: debris flies the way the puck was heading, a second gold ring and a rising triad chord play from x2 on, "x2", "x3"… callouts float up from the core, and a COMBO counter with a timer bar shows at the bottom of the arena.
- The aim preview now includes cores: a core the shot would shatter gets a dashed ring (and its chain count from the second on) and the line carries on along the bounce; a matching-pole core bounces the line as it does the puck.
- The bounce runs inside the fixed 120 Hz step shared by live flight, Bullet-Time and the preview, so it is the same at any display rate. The start guide has a Combo Bounce line.
## 2026-12-21 - MagniFlick: interactive first-time tutorial
- A new player's first Stage 1 run is now a five-step tutorial played on the real arena, in place of the five-card guide that used to open first: pull back and flick, tap to flip N ⇄ S while the puck slides, aim past the magnet and watch the line bend, press and hold for 0.35x Bullet-Time, then shatter the core. Each step waits for the player to do it.
- A one-line coach strip at the top of the arena names the step and has a Skip button. The puck, magnet and core get a pulsing ring on their step, a hand shows the pull-back, tap and hold gestures, and the polarity and Focus buttons glow when they are the control to use. The strip takes no touches, drops to the bottom when the puck rests near the top, and fades while the puck or the aim line passes under it.
- The tutorial can't be failed: flicks are refilled when they run out, a core shattered before the last step is put back when the puck stops, and a step missed on three flights in a row is passed.
- Clearing the stage on the last step shows "Tutorial Complete" and pays a one-time +50 Flux starter bonus. The result is saved with the rest of the progress, so the tutorial doesn't start again.
- The ? button and "How to Play" still open the controls guide, which now has a Replay Interactive Tutorial button. Reset starts a running tutorial over, picking another stage ends it, and an open Armory, Pass, stage picker or guide hides it until closed.
## 2026-12-21 - EchoVault: in-game training, Nitro Sprint and first-encounter coaching
- New players get a six-step training on Vault 01, shown as a small banner under the HUD while they play: tap PING, hold PING, move, pick up the keycard, use Nitro, reach the hatch. The control to use glows, and the keycard and hatch get a pulsing ring on their step. SKIP ends it, and the menu has a Replay Tactical Tutorial button.
- Steps done out of order are skipped instead of sticking (keycard picked up early, Nitro already spent), and reaching the hatch always ends the training.
- Add Nitro Sprint Boost, a Sonar Lab gadget (90 shards, carry 2): 1.85x speed for 3 seconds on the NITRO button or Shift. Training gives one for free.
- The first time a Sweep Drone, Listener Turret or Stalker Hound appears, a banner names it and says how to get past it. The Sonar Lab shows a one-time gear briefing.
- The whole PING button is now the touch target, and the virtual stick moves at full speed at any drag distance.
## 2026-12-16 - Vanguard Duel v9.0: mobile play, card inspector, combat sound and signature moves
- Mobile: the game fits the visible screen (`100svh` / `100dvh`) and stays clear of notches. The battle screen can't scroll or bounce while cards are dragged. The campaign map, stage modal and deck manager scroll with momentum without moving the page. Buttons are at least 44×44 px, the energy orb sits bottom-left and Fight bottom-right, and under 900 px wide the hand shows only whole cards.
- On touch screens, tap a card to select it (it lifts with a gold glow and "Tap an Ally Hero to Equip"), then tap its hero on the stage or in the strip to queue it. Dragging still works, and a mouse click still queues in one step.
- Hold a card in the hand for 220 ms to open a large card inspector above the hand (beside it on short landscape screens): cost, name, rarity, equip tag, action text, target, ATK, SHD, class matchup and combo. Letting go closes it without playing the card; sliding up 18 px turns it into a drag.
- Combat sound: layered synthesized effects per weapon (melee whoosh, sub-bass thump and blade ring; bow, crossbow, pistol and rifle shots), a shield chime and block clang, a C5–E5–G5–B5 heal arpeggio, a crit / STRONG boom that dips the music, a snap when a card is queued and a whoosh on undo. Each hit varies pitch and gain by up to ±6%.
- Every Unique and Majestic card (92) plays its own signature move with wind-up, release and impact effects. Majestic moves zoom the camera to 1.35× and play at 0.35×, including Majestic cards that don't attack. Damage and rules are unchanged.
## 2026-12-16 - MagniFlick: magnet blocks, new arena pieces and 16 stages
- The -S and +N magnets are now bevelled square blocks with a diamond core, corner brackets, side notches and their label, so they no longer look like the round target cores. Magnets and grey blocks collide as the rounded squares they are drawn as.
- Add neutral grey blocks (no charge, solid ricochet walls), pieces on set paths (back-and-forth rails and orbits, with dashed tracks) for cores, magnets and grey bars, violet polarity gates that flip the puck N ⇄ S as it crosses, hex flip bumpers that bounce the puck and flip its pole, light and heavy octagon weights that slide when hit and trade momentum by mass, heavy magnets (bigger block, field ×1.4, pull ×2) and portal pairs that keep the puck's speed and heading, with a short cooldown and re-arm so it can't loop.
- Live flight and the aim preview now run the same step on a copy of the arena, so the preview follows moving pieces, gates, bumper flips, weights and portals; it changes colour where the pole flips, breaks at portals, stops at plasma walls, and updates every frame while aiming. Bullet-Time still runs the identical path at 0.35x. Cores stay out of the preview, as before.
- Rework the campaign into 16 stages that bring in one piece at a time (grey blocks on stage 2, gate 3, moving targets 7, moving obstacles 8, heavy magnet 9, weights 11, bumpers 12, portals 13) with a card naming each new piece, and grey blocks that never get fewer from stage to stage. Endless stages (17 and up) are seeded, mix every piece, add grey blocks with depth, keep a puck-width gap between pieces and a clear straight line to the first three cores. A brute-force check clears stages 1-46 within their flick budgets.
- Add a fifth tutorial step, an Arena Field Guide. The stage picker's endless button now opens stage 17 (it used to say Stage 9+ but open stage 10). Bounce sounds only play on real bounces, and a puck pressed against a piece can no longer gain speed from repeated bounce boosts.
## 2026-12-16 - MagniFlick: -S and +N obstacles act as real poles
- The -S and +N obstacle magnets now pull an opposite-polarity puck toward their centre and push a matching one away, in live flight (Bullet-Time included) and in the aim preview, which use the same solver. Their field was so weak (8 px/s² at 60 px, against flicks of up to 860 px/s) that a medium or full-power pass bent the path by 1° or less; it is now about 640 px/s² there, fading to zero at the dashed ring, so a full-power pass curves about 10° and a medium one about 25°. Target cores keep their original faint field.
- The aim preview bounces off the obstacles the way the puck does. A puck pulled onto an obstacle settles against it instead of jittering in place, and a slow puck in a matching field is pushed clear instead of stopping inside it.
- Obstacle fields show a tinted disc and a brighter ring, and inside a field the puck shows an arrow toward an opposite pole or away from a matching one.
## 2026-12-16 - Add Vanguard Duel
- Add Vanguard Duel, a squad card battler: ten heroes and 180 cards, ten-stage chapters with a branching path, an elite and a boss, star ratings and stage replays, and four 3D arenas with anime-style heroes (three.js r170, vendored) and a 2D fallback.
- Both squads share energy across a queued hand. Drag a card onto its hero to see arrows and an HP forecast, then both sides resolve in speed order with class matchups (×1.38 strong, ×0.68 weak). Music and effects are synthesized in the browser.
- Between battles heroes regenerate 50 HP a minute or heal for gold, level up to 30 (rarer cards need higher levels) and pick from a four-slot loot draft of new cards and gold pouches. Purchases and ads are simulations; Settings → Debug starts untracked trials.
- Load the playtest shim and Sinbad splash, report each campaign stage start, win and loss, and add the icon and public.games migration. This replaces the earlier build reverted in d3998df.

## 2026-12-16 - Floor Boss: rebuilt as a blocky office tycoon

- Replace Floor Boss with a new phone-first build in a bright blocky style. Tasks arrive in each department and staff work them by themselves; the boss can take any task, and the boss's knowledge of that department sets how fast. Tapping WORK! speeds it up.
- Add a main menu with Continue, New Company (with a company name and Easy, Medium, Hard or Nightmare difficulty), How to Play and Settings. Best runs are kept per difficulty.
- Make the tower endless: build floors from 22 real departments, each with five kinds of work, then branch offices and numbered divisions. Buy other companies for daily profit; some bring a ready-made department, shown below the main tower.
- Staff now earn XP and level up, expect pay that matches their level, take titles from Junior to Director, and track energy, morale and stress. Underpaid or burned-out staff resign; rivals sometimes try to hire your best people. Coffee, snacks, lunch, raises, bonuses and days off keep them going.
- Add ways to lose that grow with the company: reputation (fired), 5 PM bills of salaries, rent and tax (bankrupt), quarterly board profit targets (ousted after two misses), and strikes that can end in mass resignation. Add recessions and booms, morning crises that the right departments prevent, and a walking inspector announced 30 seconds ahead.
- Add a shop with automation helpers, office upgrades, boss outfits and wallpapers, and demo coin packs (no payment is taken). Add synthesised sound effects and music with separate toggles.
- Add a developer mode (Settings or ?dev=1) with time, money, event and tower tools. Playtest reporting is paused while it is on. The game keeps the playtest shim and reports level starts, level-ups, day ends, new floors, acquisitions and game over.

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
