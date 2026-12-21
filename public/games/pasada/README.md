# Pasada

*Barya lang po sa umaga!*

Open **index.html** in a current browser. For phones, serve the folder from a static web host and visit the same URL each time. There are no dependencies, build commands, accounts or network requests. Landscape is the intended layout.

## Project layout

Keep index.html and README.md at the root. The js/ folder contains the game scripts and embedded voice clips, css/ holds the stylesheet, and assets/ contains the sunset icons. Keep all three folders alongside index.html when copying or hosting the game.

## Getting started

On your first Start Shift, choose the guided tutorial or skip to route selection. Practice pauses at the pickup and drop-off and uses real fare controls. It does not change your wallet, ratings, or shift count. Replay it from **? → Practice shift**. Returning drivers who have already completed a shift can go straight to route selection.

The tutorial uses on-screen actions. On desktop, select **?** during a shift to pause and view keyboard and mouse controls. Touch users can open **Pause → How to play**.

Use **1–5** to add ₱1, ₱5, ₱10, ₱20 and ₱50 respectively. **Backspace** clears the tray and **Enter** gives the selected change. For ₱7, press **2, 1, 1, Enter**. Each accepted press flashes the denomination. The last one stays green until you select another, clear the tray or give change.

Press **Space** once to pull over and again to go. Holding it does not repeat the action. You can also tap Pull over or Go.

Use the speaker button or **Pause → Audio** to adjust or mute music, sound effects and passenger voices separately. The browser saves each setting. Audio starts after your first interaction.

The original 32-bar instrumental picks up speed during rush hour. The engine responds to acceleration and gear changes. Listen for different coin pitches, a horn when traffic stops suddenly, and the sound of rain and wipers. Music and effects soften while passengers speak.

Each group gets a passenger voice when it boards. Listen for “Bayad po!” or “Manong, bayad po!” when a fare is ready, a reminder about change, and “Salamat po!” at drop-off. Drop-off calls take priority over fare reminders. Regular shifts shuffle “Para po!”, “Sa tabi lang po!” and “Lugar lang po!” without repeating the same phrase twice in succession. The tutorial uses “Para po!”.

The game bundles 23 synthesized Filipino takes in js/voices.js, generated offline with OmniVoice. Web Audio plays them with slight variations in pace and stereo position. No speech model or online service is needed to play.

## Simulated purchases and ads

All prices and ads are fictional. No payment details, account, network connection or advertising SDK are used. Shop offers a one-time ₱150 starter fund, a repeatable ₱500 cash pack, Ocean Blue paint and removal of between-shift ads. Confirming a demo purchase grants the item without deducting game currency.

Optional three-second ads grant ₱25 in Shop, double positive net earnings once per shift, or refill 55% fuel once when empty. Cancelling grants nothing. A skippable interstitial runs after every third completed route since this update. Removing interstitials leaves optional rewards available.

## Debug settings

Open the gear on the title screen or **Pause → Debug settings**. Debug mode defaults to off and persists locally. Enable it to see FPS, renderer, route distance, pickup distance and estimated braking distance. Preview either ad format without granting a reward. The simulated decline applies to the next confirmed purchase only and resets on reload or when debug mode is disabled.

## First shift

1. Select Start Shift and choose Barangay for a 2 km auto-cruising route. Press A for the left lane or D for the right. Hold W for gas or S to brake. The on-screen controls work with touch or mouse. Avoid cones and cars.
2. Watch for the yellow curb marking and the highlighted **Pull over** button. Press Space or tap it when prompted. The jeepney steers in and brakes gradually. The prompt accounts for speed, rain, hills and brake upgrades. Riders only board at a full curbside stop from 3 m before the group to 8 m past it. If you stop short, press Go and try again. Once you pass the zone, the pickup is missed.

   A red bubble displays the passenger’s drop-off call. If voices are muted, two chimes signal the stop when sound effects are enabled. Stop within 45 m of the destination. Allow braking distance before the yellow bar runs out. Press Space or tap Go to continue. Blocking traffic away from stops costs ₱3.
3. The first rider pays ₱20 for a ₱13 trip. Tap ₱5, ₱1, ₱1 and Give ₱7. For exact payment, give ₱0. Clear resets the tray. A mistake costs ₱2 and requires another attempt.
4. Count change while cruising or parked. Regular fares are ₱13 per person and discounted fares are ₱11 in this fictional economy. Groups share a payment and patience bar. Later stops can add a second payment. Requests are served in order. Settle outstanding fares before dropping those riders off.
5. Finish the route to bank earnings after expenses. The pause menu also lets you end early. Spend cash in Garage. Organizer levels reveal the change earlier as patience falls.

The browser stores the wallet, upgrades, design, route unlocks, route ratings, simulated purchases, sound preference, shift count and best rating under jeepney-v1 in localStorage. Active shifts are temporary. Clearing site data erases progress. File URL storage varies by browser. If storage fails, the wallet shows “unsaved”. All ads and purchases are local simulations with no payment or tracking.

## Routes and garage

Select Start Shift to choose a fictional route. Drop off at least three riders and reach the terminal to unlock the next route. An early exit still pays out but cannot unlock a route. Each cleared route shows its best rating. Existing saves begin with Barangay because previous versions did not track completed routes.

| Order | Route | Distance | Challenge |
| --- | --- | --- | --- |
| 1 | Barangay | 2 km | Flat neighborhood streets |
| 2 | Quezon City | 2.3 km | Faster cars and gentle grades |
| 3 | Cubao | 1.8 km | Crowded markets and closely spaced pickups |
| 4 | Manila | 2.1 km | Slow traffic, bends and frequent signals |
| 5 | Provincial | 3 km | Rolling farmland and the tightest fuel budget |
| 6 | Baguio | 2.4 km | Steep climbs, downhill braking and winding pine roads |

The jeepney follows bends automatically. Hills affect cruise speed, braking and fuel use. A shift with frequent pickups can take over five minutes.

In Garage, select Customize jeepney to preview four standard paints, four decals and a signboard of up to 12 characters. Ocean Blue becomes available with its simulated shop purchase. Save design applies the changes to the title screen and cockpit. Narrow screens hide the cockpit nameplate to keep the gauges readable.

## Road events

- Zebra crossings have a nine-second pedestrian countdown. Hold Brake until the warning clears. Failing to yield costs ₱10.
- Some lead cars stop for eight seconds. Watch for flashing lights and the blocked lane warning. Brake or switch lanes.
- Biglang ulan brings rain, a windshield wiper and 25% less braking force for 370 m. Start braking earlier.
- Rush hour slows cruise and traffic for 485 m. Groups of two to four arrive at closer intervals. Watch the seat counter before pulling over.

Debug actions apply to the current save. Add ₱1,000 per tap, unlock all routes, or unlock all jeepneys with enough bays for the full fleet. Existing drivers keep their assignments. Reset game progress requires confirmation, ends any current shift and clears progression including demo purchases. Audio and debug preferences stay unchanged. The tutorial is available again on the next Start Shift.

### Trigger road events

With debug mode on, open **Pause → Debug settings → Trigger road events** in any regular shift. From the title screen, **Debug settings → Trigger road events** starts a normal Barangay shift when you choose an event. These tests affect normal driving, fares and penalties. Practice shifts keep their guided sequence.

- **Rain** activates rain and reduced braking grip.
- **Rush hour** slows cruising and traffic, increases waiting groups and adds pickups in longer gaps.
- **Pedestrian crossing** starts a nine-second crossing ahead.
- **Sudden traffic stop** blocks your selected lane with a stopped vehicle for eight seconds.

Combine events or repeat a hazard to restart it ahead. Hazards need at least 35 m of route remaining. Rain and rush hour stay active until cleared or the shift ends. Choose **Clear test events** or turn off debug mode to remove manual events. Scheduled events and existing passengers remain.

## Terminal and passive income

Open Terminal from the title screen. You start with the Classic and two bays. The first working fleet costs ₱260. Buy the Haribon, select its bay, hire Lito and assign an unlocked route. The title screen shows collectible income beside Terminal. Select Collect to transfer whole pesos to your wallet.

| Model | Price | Seats | Fuel saved | Base per minute |
| --- | ---: | ---: | ---: | ---: |
| Classic | Included | 18 | 0% | ₱2 |
| Haribon | ₱200 | 20 | 5% | ₱3 |
| Lakbay | ₱340 | 16 | 26% | ₱4 |
| Maharlika | ₱520 | 24 | 10% | ₱5 |

- Select Drive this jeepney to change your personal vehicle. Your driver waits while you use it, then resumes their previous assignment when you switch. Garage designs are saved per vehicle. Upgrades and Ocean Blue ownership apply across the fleet.
- Hire Lito for ₱60, Nena for ₱110 or Jun for ₱160. They add ₱0, ₱1 or ₱2 per minute respectively. Move a driver to the roster to reassign them without paying twice. Park a jeepney to suspend its income.
- Expand to three bays for ₱180 and four for another ₱360. Each expansion adds ₱1 per minute per dispatched driver. Each route beyond Barangay adds another ₱1 per minute per step in the unlock order. Dispatch shows the resulting net rate.
- Income accumulates during play and while closed, up to eight hours of active dispatch between collections. Earnings use the local clock. Changes in rate apply only from the time of the change. Partial pesos carry forward. Use one tab per save to avoid conflicting updates.
- Phase 5 saves receive a Classic and a two-bay terminal automatically. Active routes still require manual completion to unlock the next one.

## Graphics

js/street.js builds low-poly scenery, route signs, vehicles, pedestrians and traffic signals directly in WebGL. Lighting, road shading and visibility change with the weather. js/cockpit.js draws a steering wheel, painted hood and animated side mirrors over either road renderer. The mirrors show decorative scenery and do not track traffic. Browsers without WebGL use the Canvas road automatically. The game works from local files without a game engine, CDN or asset downloads.

## Implementation and Codex roadmap

Keep each phase independently playable. Use desktop browser checks for every phase. Physical Android and iOS testing is optional. Preserve existing saves when adding fields.

| Phase | Scope | Acceptance check |
| --- | --- | --- |
| 1 · Implemented | index.html and css/style.css hold the interface. js/art.js draws original SVG scenery and the jeepney. js/game.js draws a perspective Canvas road and runs the simulation. | Start, switch lanes, brake, pull over and resume. |
| 2 · Implemented | Passenger groups, 18 seats, fare queue, patience, traffic, fuel and settlement | Test wrong and correct change, skip a stop, deliver a group, finish and check earnings. |
| 3 · Implemented | Local progression, brakes, fan, organizer, simulated refill and payout ads, starter fund and paint | Reopen after upgrading. Verify one-time purchases and single doubling per shift. |
| 4 · Implemented | Pedestrian crossings, sudden stops, rain and rush hour. Target 3–5 minute sessions. | Test concurrent touches, visibility changes and stop prompts during hazards. Ensure hazards leave a safe response window. |
| 5 · Implemented | js/routes.js configures six routes with different traffic, terrain and distances. Includes sequential unlocks, route ratings and jeepney customization. | Complete each route with baseline equipment and verify unlocks survive reloads. |
| 6 · Implemented | Native WebGL driving, four jeepneys, three hired drivers, terminal expansion and capped passive earnings. | Verify WebGL and Canvas fallback, migrate an existing save and check dispatch, reassignment, collection and offline earnings. |








