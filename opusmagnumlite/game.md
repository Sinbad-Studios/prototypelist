# Orbit Foundry

**Pitch:** a hex-grid programming puzzle game set in an orbital refinery. You program drone arms that grab raw ore and fuse it into ship parts. Each contract is scored on Credits, Cycles and Footprint. Between contracts you spend your earnings on better tools and on retry tokens, so you can come back and beat your own score.

## Core loop (3–8 minute contracts)
- **Deck:** a hex-grid refinery floor. Ore comes in through **intake ports**, and finished parts leave through the **output dock**.
- **Drones:** you place drone arms on the deck. Each one can grab, drop, rotate, extend, retract and pivot what it's holding.
- **Fusers:** fixed deck tiles that bond two adjacent ore pieces together, or break a bond. Ship parts are small molecules of ore, such as a 3-piece hull plate or a 5-piece thruster core.
- **Tape:** every drone has an instruction tape on a shared timeline. You press Run, the tapes loop, and the contract is done when N parts have shipped.
- **Collisions fail the run:** if two drones or two loose pieces hit each other, the sim stops and highlights the crash. Fixing crashes is most of the puzzle.
- **Three scores:** Credits (the build cost of the drones and fusers you placed), Cycles (the time to ship N parts) and Footprint (the hexes your machine used). Each score is shown against a histogram of other players' scores. This is the hook that makes people come back to optimize.

## Tools & retries (the differentiator)
**Tools** are bought in the Shop with soft or hard currency. Each one either opens up new solutions or lowers one score directly:
- **Twin-Claw drone:** grabs with two opposite claws at once
- **Track rail:** moves a drone along a fixed path
- **Phase Fuser:** bonds pieces and converts one ore type into another in a single step
- **Splitter:** breaks a molecule in half in one cycle
- **Overclock chip:** −1 cycle on every drop for the drone it's fitted to
- **Compact Housing:** a drone that takes up one less hex of footprint

Tools level up with blueprint fragments. A higher level gives a small cost or speed bonus, never a new rule.

**Retries:**
- **Test runs are always free** and unlimited. You can tinker as much as you like.
- **A scored submission costs one Retry token.** Only scored runs reach the histograms and leaderboards, and your best submission is the one that counts.
- Tokens regenerate at 1 every 20 minutes, up to 5. You can also earn them from medals or ads, or buy them.

**Fairness rule:** every contract must be solvable with starter tools, with a score that can still reach Gold. If you use a bought tool, your run is tagged **Assisted** and goes on a separate leaderboard. The **Pure** board stays skill-only. If you break this rule, the programming-puzzle crowd will call the game pay-to-win and leave reviews saying so.

## Meta layers
1. **Sector map:** about 15 contracts per sector. Each sector ends with a capital-ship blueprint, a multi-stage contract whose parts feed into each other.
2. **Station:** spend credits on station modules that unlock new deck sizes, more tape length and cosmetic themes.
3. **Rush Orders:** one weekly contract with a shared leaderboard and separate Pure and Assisted brackets. Top brackets pay out Alloy and exclusive skins.
4. **Blueprint sharing:** export any solution as a looping GIF or short clip. Satisfying machine loops are this genre's natural viral content.

## Economy
- **Credits (soft):** earned from contracts and score medals. Spent on station modules, basic tools and tool levels.
- **Alloy (hard):** spent on premium tools, retry bundles and skins.
- **Retry tokens:** regenerate over time, capped at 5. Bought tokens go over the cap.
- **Blueprint fragments:** dropped by medals and Rush Orders. Used to level tools.
- **Medals:** Bronze, Silver and Gold per score axis per contract, which gives up to 9 medals a contract. Medals are the main credit faucet and the main reason to replay.

## Monetization (target mix of about 75% IAP and 25% ads)
- **IAP:** tool packs, retry bundles, a starter pack for days 1–3, Alloy packs, and a sector pass with a premium track around $9.99. Cosmetic drone skins and deck themes. No gacha at launch. Tools are sold directly at fixed prices.
- **Ads:** rewarded only, for +1 retry token or 2× credits on a contract. No interstitials. They break flow in a puzzle game where people think between runs.
- **Pitch the purchases as convenience and expression:** a tool makes a solution shorter or cleaner, but it never decides whether you can finish.

## LiveOps
- **Weekly:** Rush Order, plus a community challenge such as "ship 6 hull plates in 40 cycles or less."
- **Monthly:** a new sector with one new tool introduced through it.
- **Content:** about 15 hand-made contracts a month. Rush Orders can reuse sector mechanics with new targets.

## Tech
- **Deterministic sim:** fixed timestep with integer hex coordinates and no floats in game logic. The server replays a submitted tape to validate the score, because leaderboards will be cheated otherwise.
- **Tooling that matters most:** a contract editor, plus a solver bot that confirms every contract can be beaten with starter tools and estimates the Gold thresholds. Without the bot, the fairness rule can't be enforced.
- **Client:** Unity 2D, or a web build for a fast prototype. The tape editor needs to work with touch from day one, because it's the hardest UI in the game.
- **Backend:** PlayFab, Nakama or a custom service for leaderboards, replay validation and the economy. Remote config, A/B testing and an events pipeline.
- **Art:** clean industrial sci-fi, readable from a distance. Ore types need distinct shapes as well as colors, for colorblind players. Drone skins are the main cosmetic surface.

## Roadmap (rough)

| Phase | Scope | Team | Time |
|---|---|---|---|
| Prototype | Sim, tape editor, 15 contracts, Shop with 3 tools, retry tokens | 2 devs, 1 artist | 6–8 weeks |
| CPI test | 3–5 video creatives built from machine-loop GIFs | +UA contractor | 2 weeks |
| Soft launch | Sector map, station, full Shop, IAP, histograms | ~8 people | +4 months |
| Leaderboards | Pure and Assisted boards, Rush Orders, replay validation | same | +2 months |
| Global | LiveOps cadence locked, blueprint sharing | 10–12 people | month 9–12 |

## Kill gates (rough targets)
- **Prototype:** median session of at least 10 minutes, and at least 50% of testers finish contract 5. If the tutorial loses most players, the input model is wrong.
- **CPI test:** machine-loop creatives get a strong IPM. If they can't sell the fantasy, the audience is too small for paid UA.
- **Soft launch:** D1 at least 35%, D7 at least 12%, payer conversion at least 2.5%. If retention is good but payers are low, the tools aren't tempting enough. Check whether players can see what a tool would have saved them.

## Honest risks
1. **Niche audience.** Programming puzzles skew toward PC and hardcore players. Mobile reach depends on how gentle the first 10 contracts are.
2. **The tape editor on touch is hard.** A bad timeline UI will kill the game before the puzzles get a chance.
3. **Selling score improvements can anger purists.** The Pure/Assisted split is the mitigation, but the messaging has to be clear from the first purchase.
4. **Content cost.** Good contracts are hand-made and take time to tune, and the solver bot only checks that they're solvable, not that they're fun.

## Recommendation
Build the prototype with the sim, 10 contracts, 3 buyable tools and retry tokens, and leave out the meta. The question to answer is whether buying a tool to beat your own score feels rewarding or cheap. If it feels cheap, the business model doesn't work.
