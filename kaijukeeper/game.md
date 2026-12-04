# Kaiju Keeper
 
**Pitch:** short rampage runs where your kaiju grows mid-run from street-sized to skyline-sized. Between runs you hatch, breed and evolve a collection of monsters on an island lab.
 
## Core loop (90-second rampage)
- **Movement:** the kaiju walks forward through a city block on its own. Swipe to steer, tap to stomp or eat.
- **Growth tiers (1 to 5):** eating cars, buses and buildings fills a growth meter. Each new tier visibly scales the kaiju up and lets it smash bigger objects. Tier 1 can eat cars and kiosks; tier 5 eats skyscrapers. This is the hole.io / Giant Rush growth hook, and it's your best ad creative.
- **Threats:** tanks, helicopters and jets shoot at you. At low tiers you dodge them; at high tiers you eat them. Damage shrinks you, so taking hits costs growth.
- **Finale:** a boss mech at the end of the block. Your tier when you reach it sets how hard the fight is.
- **Score:** destruction value turns into coins, and runs drop eggs and DNA.
- **Fail state:** you shrink to zero or lose to the boss. You get a revive offer for gems or a rewarded ad.
 
## Kaiju system (the differentiator)
- **Modular build:** every kaiju is made of parts: body type (lizard, ape, crab, insect, serpent), element (fire, ice, electric, toxic, cosmic) and a trait (for example, tail sweep, wing glide or acid spit).
- **Element matchups:** each city has a type, such as an ice harbor town or a neon electric district. Bringing the counter-element gives bonus growth. That gives players a reason to own a wide roster.
- **Breeding:** combine two kaiju to make an egg that inherits parts. There's a chance of a mutation, meaning a rare part.
- **Evolution:** 3 stages, each a visual upgrade that players chase.
- **Collection book:** around 60 combinations at launch, growing to 200 or more through parts alone.
 
The modular parts system is the answer to the content-treadmill risk. You ship new parts, not whole new monsters, and combinations multiply the content.
 
## Meta layers
1. **City map:** world regions (Tokyo-ish, NYC-ish, Lagos-ish and so on), each with 15–20 blocks and a boss.
2. **Island lab:** habitats for your kaiju that generate idle coins. Upgrading habitats unlocks higher breeding tiers.
3. **Hatchery:** egg hatch timers (from 30 minutes up to 8 hours). This is the main reason to come back.
4. **Boss raids (later):** co-op async damage against a weekly mega-mech, with club leaderboards.
 
## Economy
- **Coins:** earned from destruction, spent on habitats and kaiju levels.
- **DNA by element:** used to evolve and to craft a targeted breed.
- **Eggs:** dropped by runs, bred, or bought.
- **Gems:** used to skip hatch timers, revive, and buy premium eggs.
- **Energy:** optional. Hatch timers already pace players, so you could skip energy and let people play runs freely. More runs means more ad impressions.
 
## Monetization (expect about 50/50 IAP and ads, more ad-heavy than Hex Heist)
- **IAP:** premium eggs (gacha with displayed odds and pity), hatch skips, a starter pack, and a season pass with an exclusive evolution skin.
- **Ads:** rewarded for revives, 2× destruction, a free daily egg and a mutation reroll. Interstitials between runs for non-payers are more acceptable here than in puzzle games.
- **ARPDAU:** expect it to be lower than a puzzle game, with cheaper CPI to balance it.
 
## LiveOps
- **Weekly:** a city event (new theme and boss) and a limited-time part.
- **Monthly:** a season featuring a legendary kaiju line.
- **Ongoing:** new parts every 2 weeks, which is cheap because they're modular.
 
## Tech
- **Client:** Unity with low-poly 3D. Growth scaling reads much better in 3D than 2D, and modular rigs make swapping parts trivial.
- **Destruction:** pre-fractured, pooled props, not real physics. Performance on low-end Android is a hard requirement for SEA, LATAM and India volume.
- **Backend:** server-authoritative gacha, breeding results and economy. Runs can be client-side with sanity checks.
- **Art pipeline:** generate part variants and element skins with AI, but get a human pass on silhouettes. Kaiju need to read at thumbnail size.
 
## Roadmap (rough)
 
| Phase | Scope | Team | Time |
|---|---|---|---|
| Prototype | 1 city block, growth tiers, 3 kaiju | 2 devs, 1 3D artist | 4–5 weeks |
| CPI test | Growth-moment creatives | +UA contractor | 2 weeks |
| Soft launch | Map, breeding, hatchery, lab, IAP | ~7 people | +4 months |
| Raids + clubs | Co-op boss raids, events | same | +2 months |
| Global | Biweekly parts cadence | 8–10 people | month 8–10 |
 
## Kill gates (rough targets)
- **CPI test:** growth genres usually test well. If this one doesn't, the theme or the camera is wrong.
- **Soft launch:** D1 at least 40%, D7 at least 12%, D30 at least 4%. If D1 is strong and D7 falls off, the hatchery and breeding loop isn't pulling players back. Fix that before scaling.
 
## Honest risks
1. **Kids and gacha.** Kaiju appeal strongly to under-13s, and pairing that with gacha invites FTC/COPPA, UK Age Appropriate Design Code and app store scrutiny. Design and market for 13+, run age gating, and avoid kid-coded art. This is the biggest non-obvious risk.
2. **Growth runners have weak retention.** Hole.io-style games get cheap installs and then churn. The breeding meta has to land, or this becomes a short-lived ad-revenue game.
3. **IP lookalikes.** Toho and Legendary protect Godzilla and Kong aggressively. Keep designs clearly original, with no atomic breath that looks like a reskin of theirs.
4. **Breeding complexity.** Casual players bounce off systems with too many options. Hide the depth until around day 3.
5. **Performance.** Destruction effects on a low-end (around $90) Android phone will expose shortcuts.
 
## Compared with Hex Heist
This is cheaper to validate and makes better creatives, but has a lower revenue ceiling and a real regulatory edge because of the young audience. Hex Heist has higher ARPDAU but costs more to acquire players and to build.
 
## Recommendation
Prototype only the growth run. If going from tier 4 to tier 5 doesn't make a tester grin, the meta won't save it.
 