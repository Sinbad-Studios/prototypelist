# Petal Patch

**Pitch:** a cozy hex-sort puzzle set in a cottage garden. Bloom stacks of petals to call your garden friends for help, grow and decorate your own garden between levels, and visit friends' gardens to water their plants and leave gifts.

Petal Patch runs on the Hex Heist engine with a different audience. Hex Heist aims at the caper/raid crowd. Petal Patch aims at the cozy-puzzle and decor crowd (the Gardenscapes and Royal Match audience, which skews female and 30+). Since the board logic is shared, the two skins can be A/B tested against each other in CPI tests.

## Core loop (60–90 second levels)
- **Board:** a hex garden bed holding pots of colored petals. You drag a pot from the tray onto an empty hex. Matching top petals on neighboring pots gather together, and 10 of one color on top **bloom** and clear.
- **Each level is a garden bed** with a goal, such as pick X petals, gather golden blooms, pull weeds or tame brambles, within a limited number of **waterings** (moves).
- **Garden obstacles:** weeds (1 bloom next to them), brambles (3), and frost crystals that chill a whole row so you can't plant there until they thaw.
- **Friend meters:** each petal color belongs to one garden friend. Blooming that color fills their meter, and a full meter lets you tap them for help.
- **Fail state:** out of water or no room to plant. The copy stays gentle ("Give your garden a little more love?"). Continues cost blossoms or a rewarded "rain shower" ad, and the price rises each time.

## Garden friends (the differentiator)
Four slots, each tied to a petal color:
- **Bee:** pollinates a whole row (clears it and thaws frost there)
- **Hedgehog:** roots out weeds and brambles in a small area
- **Rain Cloud:** +3 waterings
- **Butterfly:** cross-pollinates the top petals of 5 pots into a color you pick
- **Hummingbird:** shows the next 3 seed pots and reshuffles the tray

Friends have outfits and seasonal variants (a Bee in a sun hat, a Hedgehog with a scarf) that level up with seeds and grow with duplicate stickers. Collecting a set ("Spring Meadow" friends) gives a small bonus and a garden decoration.

**Key design rule:** every bed must be finishable with the starter friends. Better friends mean fewer continues and higher star ratings, never access to content. The designer tools in the prototype test this with the bot solver.

## Meta layers
1. **Garden map:** seasons of about 20 beds each, ending in a multi-stage **Flower Show** bed.
2. **Your cottage garden:** spend seeds on restoring and decorating areas (greenhouse, pond, tea corner, fairy-light arbor). Each area tells a light story with a recurring cast (a retired neighbor, a florist friend). This is the main reason to keep playing.
3. **Garden visits (replaces raids):** clearing beds earns watering cans. Visit a friend's or neighbor's garden, water their plants for a quick mini-board, and both of you get a bonus. Gifts (cuttings, rare seeds) can be left for them to find. Nothing is ever stolen or lost.
4. **Garden Club:** clubs share lives, run co-op "Community Garden" events where everyone's blooms fill a shared meter, and swap friend stickers.

## Economy
- **Seeds (soft currency):** earned from beds and visits, spent on decorating and friend levels.
- **Blossoms 🌸 (hard currency):** spent on continues, boosters and premium friend outfits.
- **Friend stickers:** used to unlock and grow friends; tradeable with club members.
- **Lives:** 5, regenerating every 30 minutes.
- **Daily bloom:** a free daily garden reward that grows the longer the streak runs, with a one-day "frost protection" so a missed day doesn't wipe the streak.

## Monetization (target about 65% IAP, 35% ads)
- **IAP:** continues (the biggest line), a starter "Seed Basket" for days 1–3, blossom packs, decor bundles (themed garden sets: Japanese tea garden, English rose garden, wildflower meadow) and a **Bloom Pass** season pass with free and premium tracks around $7.99–$9.99. Decor is the natural spend for this audience, because it is visible, personal and shows up when friends visit.
- **Friend recruitment:** sticker packs with displayed odds and a pity counter. Keep it to cosmetics and convenience, not power walls.
- **Ads:** rewarded only, for extra waterings, double seeds and a free daily sticker pack. Interstitials are limited to non-payers after level 20 and capped.

## LiveOps
- **Weekly:** Community Garden co-op, bloom races (first to finish N beds), sticker albums.
- **Monthly:** a seasonal flower festival (cherry blossom, lavender harvest, autumn dahlias, winter poinsettia) with a new friend or outfit and a limited decor set.
- **Content:** 50–100 new beds a month after launch, plus at least one new decor set each month.

## Tech
Same as Hex Heist: Unity 2D client with deterministic board logic, a server that validates visit rewards and gifts, a level editor plus bot solver for difficulty tuning, remote config and A/B testing. The prototype's single-file engine is shared with Hex Heist.

## Art direction
Light, warm and soft: linen and sage backgrounds, pastel but high-contrast petal colors, rounded type (Fredoka/Nunito), squishy buttons with gentle shadows. Each petal color also has a different petal count on its flower mark (3–8 petals), so colors stay readable for color-blind players. Garden friends are small, friendly animals rather than people, which keeps the cast broad and avoids leaning on stereotypes about who plays.

## Prototype changes vs Hex Heist
- Same rules, same engine, same solver.
- Re-themed obstacles: lock → weed, safe → bramble, laser → frost row.
- Each bed has 2–3 more waterings and Bed 1 has a lower target. Starter-crew solver win rates (100 seeds): 100 / 87 / 86 / 63 / 66% vs Hex Heist's 100 / 80 / 73 / 53 / 52%. The Flower Show still takes some work.
- Softer copy throughout: "In full bloom!", "Not quite yet", "Rest for now".

## Honest risks
1. **The cozy-decor category is crowded and expensive.** Playrix and Dream Games set the art bar. Without strong garden art and a story the meta won't hold players, whatever the board does.
2. **Hex sort is a commodity mechanic.** The garden friends and decor have to carry lifetime value.
3. **Don't overdo the "for women" framing.** Theme, tone and pacing do the targeting. Store creatives should sell the cozy garden and the satisfying bloom, not pink-it-and-shrink-it.
4. **Visits need real social density.** Launch with bot neighbors (a cast of characters' gardens) and add real friends after soft launch.

## Recommendation
Run Petal Patch and Hex Heist creatives side by side in the CPI test on the same gameplay footage. If Petal Patch wins on IPM and CPI among women 25–54 in tier-1 markets, take the garden skin forward and drop raids from the roadmap entirely.
