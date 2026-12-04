# Hex Heist
 
**Pitch:** a hex-sort puzzle game where clearing tiles powers up a heist crew. Between levels you build a hideout and raid other players' vaults.
 
## Core loop (60–90 second levels)
- **Board:** a hex grid holding stacks of colored tiles. You drag an incoming stack onto a cell. Matching top tiles on adjacent stacks slide together, and a stack of 10 same-color tiles clears.
- **Each level is a vault** with an objective, such as clear X gold tiles or break Y locks, within a move limit.
- **Blockers:** locks need a clear next to them, lasers block a row until disabled, and safes need several hits.
- **Crew charge:** each color belongs to one crew slot. Clearing that color fills the crew member's meter, and a full meter lets you tap to fire their ability.
- **Fail state:** the board fills up or you run out of moves. You're then offered a continue for gems or a rewarded ad. In puzzle games this continue offer brings in the most revenue.
 
## Crew (the differentiator)
Four slots, each mapped to one color:
- **Hacker:** clears a row or line
- **Muscle:** smashes blockers in a radius
- **Driver:** gives +3 moves
- **Safecracker:** turns random tiles into a color you pick
- **Lookout:** previews the next 3 incoming stacks
 
Crew members have rarity tiers, level up with soft currency and star up with duplicate shards. Set bonuses (for example, a 2-piece "Old Crew" bonus) drive collecting.
 
**Key design rule:** every level must be beatable with the starter crew. A better crew means fewer fails and faster clears, not access to content. If you break this rule, the puzzle audience will tank your ratings and call it pay-to-win.
 
## Meta layers
1. **Heist map:** city districts of about 20 levels each, ending in a multi-phase boss vault.
2. **Hideout:** spend loot to build rooms, a light version of the Royal Match decor loop. Rooms give passive buffs and also set your vault's defenses.
3. **Async raids:** clearing levels earns raid tickets. A raid is a short special board built from the target player's hideout, where their defenses act as blockers. You steal a share of their unbanked loot, and they get a revenge raid.
4. **Clubs:** members can request lives, run co-op "Team Heist" events and trade crew cards.
 
## Economy
- **Cash (soft currency):** earned from levels and raids, spent on hideout builds and crew levels.
- **Gems (hard currency):** spent on continues, boosters and recruitment.
- **Crew shards:** used to recruit and upgrade crew.
- **Lives:** 5, regenerating every 30 minutes. This is the standard puzzle pacing gate.
- **Hot vs banked loot:** loot stays raidable until you bank it at the hideout. That gives players a reason to come back without punishing them too hard.
 
## Monetization (target mix of about 70% IAP and 30% ads)
- **IAP:** continues, a starter pack for days 1–3, gem packs, and a season pass with a premium track around $9.99. Recruitment is gacha with displayed odds and a pity counter, which you need for app store compliance and to stay safe in markets like Belgium and the Netherlands. Personalized offers come later.
- **Ads:** rewarded only, for extra moves, double loot and one free daily recruit. If you add interstitials at all, limit them to non-payers after level 20 and cap them.
- **Stay clearly on the non-gambling side:** no cash-out and no tradeable value outside the game. Keep the mechanics and branding fully separate from any iGaming products.
 
## LiveOps
- **Weekly:** Team Heist (a co-op meter for the club), races (first to clear N levels) and crew card albums. Album trading is a Monopoly GO-style engine.
- **Monthly:** a themed season with a new crew member.
- **Content:** 50–100 new levels a month after launch. That's your permanent cost center.
 
## Tech
- **Client:** Unity 2D. Keep board logic deterministic so the server can replay and validate it.
- **Backend:** Nakama, PlayFab or a custom service. Raid outcomes and loot transfers must be validated on the server, because that's where the cheating will happen.
- **Tooling that matters most:** a level editor plus a bot solver that plays each level thousands of times to measure win rates. Without the solver, difficulty tuning becomes guesswork.
- **Stack:** remote config plus A/B testing, AppsFlyer or Adjust for attribution, and an events pipeline into a warehouse.
- **Art:** stylized 60s caper, flat and graphic. An AI sprite pipeline could cut the cost of crew portraits and variants a lot. Board tiles should stay hand-tuned for readability.
 
## Roadmap (rough)
 
| Phase | Scope | Team | Time |
|---|---|---|---|
| Prototype | Board, crew charge, 30 levels | 2 devs, 1 artist | 4–6 weeks |
| CPI test | 3–5 video creatives in tier-1 proxy geos | +UA contractor | 2 weeks |
| Soft launch | Map, crew, hideout, IAP, lives. No raids | ~8 people | +4 months |
| Raids + clubs | Async PvP, events | same | +2–3 months |
| Global | LiveOps cadence locked | 10–12 people | month 9–12 |
 
## Kill gates (rough targets)
- **CPI test:** a strong IPM and puzzle-competitive CPI. If both are weak after 3 rounds of creatives, kill it or rethink the theme.
- **Soft launch:** D1 at least 40%, D7 at least 15%, D30 at least 6%, payer conversion at least 3%. If D7 is good but payer conversion is weak, the crew layer isn't creating enough desire.
 
## Honest risks
1. **Hex sort is now a commodity mechanic.** CPI will probably be fine, but lifetime value depends entirely on the crew and raids. If the crew feels cosmetic, you've built a Hexa Sort clone with extra cost.
2. **The audiences clash.** Raid players (the Coin Master crowd) and puzzle players (the Royal Match crowd) aren't the same people, and raids could push puzzle players away. Mitigation: launch with PvE raids against bot vaults, then A/B test real PvP.
3. **Crew power vs. fairness** is a balancing problem you'll be handling forever.
4. **UA economics:** puzzle is one of the most expensive categories to buy installs in. In tier-1 markets you need a payback window that holds up, or you'll be stuck growing slowly in SEA-only markets.
 
## Recommendation
Build the prototype with the crew charge mechanic only and leave out the meta. If tapping a full crew meter isn't satisfying on its own, nothing on top of it will save the game.
 