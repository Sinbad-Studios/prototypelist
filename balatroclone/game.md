# Deuce Run (working title)

**Pitch:** a Balatro-style score-chasing roguelike built on Big Two (Pusoy Dos in the Philippines, Choh Dai Di in Hong Kong, Da Lao Er in mainland China). Each table has a score target. You draw a hand, play up to five cards at a time as legal Big Two combos, and stack adders and multipliers to clear the target before you run out of plays. What makes it Big Two and not poker is **the Chain**: beat your own last play, the way you'd beat a rival's in Big Two, and your multiplier climbs.

## The variance (what's different from Balatro)

| | Balatro | Deuce Run |
|---|---|---|
| Goal | Beat the score target | Same: beat the table's score target |
| Legal plays | Any poker hand of 1–5 cards | Only Big Two combos: single, pair, triple, or a 5-card hand. **No 4-card plays**: two pair doesn't exist, and four of a kind must carry a kicker |
| Card order | Ace high, suits equal | 3 lowest, **2 highest**. Suits rank ♦ < ♣ < ♥ < ♠ and are worth chips |
| Sequencing | Each hand scores on its own | **The Chain:** a play that beats your previous play (same size, higher) multiplies your score. Order matters |
| Bosses | Boss blinds with a debuff | Named rivals who break a Big Two rule at their table |
| Rule breaking | Jokers modify scoring | Charms modify scoring **and** Big Two's rules (rank order, legal combos, chain rules) |
| Business model | Premium | F2P hybrid-casual |

The Chain is the differentiator. Balatro asks "what's the best hand I can make right now?" Deuce Run also asks "what should I play *first* so my next play can beat it?" That's the core skill of real Big Two, turned into a solo scoring puzzle.

## Core loop (one table takes about 2–3 minutes)
- **Draw:** an 8-card hand from your 52-card deck.
- **Play:** select 1, 2, 3 or 5 cards that form a legal Big Two combo. It scores **Chips × Mult**, then you draw back up to 8.
- **Swap:** instead of playing, discard up to 5 cards and redraw.
- **Budget:** 5 plays and 3 swaps per table (charms and characters change this).
- **Clear:** reach the score target before your plays run out. Leftover plays and swaps pay bonus gold.
- **Fail:** run out of plays below the target and the run ends. A rewarded ad offers one extra play, once per run.

## Scoring
**Score = (combo chips + card chips + chip adders) × (combo mult + mult adders) × multipliers × Chain**

Effects resolve in this order: chip adders (+Chips), then mult adders (+Mult), then multipliers (×Mult), then the Chain.

**Combo base values** (first-pass numbers, to be tuned, deliberately not Balatro's table):

| Combo | Chips | Mult |
|---|---|---|
| Single | 10 | 1 |
| Pair | 20 | 2 |
| Triple | 40 | 3 |
| Straight | 50 | 3 |
| Flush | 50 | 4 |
| Full House | 70 | 4 |
| Four of a Kind + 1 | 100 | 6 |
| Straight Flush | 150 | 8 |

**Card chips follow Big Two order:** 3–10 score their face value, J 11, Q 12, K 13, A 14, and the **2 is worth 20**. Suits add ♦ +0, ♣ +1, ♥ +2, ♠ +3. The 2♠ is the most valuable card in the deck, as it is at the table.

**Straights** follow Big Two rules: no wrapping and no 2s, unless a charm says otherwise.

## The Chain (the Big Two mechanic)
Every play lands on **the pile**.
- If your play **beats the top of the pile** under Big Two rules (same size, higher combo), the Chain grows: ×1 → ×1.5 → ×2 → ×3 → ×4.
- If it doesn't (different size, or lower), you **lead** fresh: the Chain resets to ×1 and the new play starts the pile.
- **Take the trick:** if a play extends the Chain with a 2, or with a bomb (four + 1 or straight flush), it doubles the current Chain multiplier for that play, then the pile clears.

So a table becomes a sequencing puzzle. Lead a low pair, top it with a higher pair, then close the trick with a pair of 2s. Or skip the Chain and dump your biggest five-card hand for raw value. Swaps let you fish for the next link.

## Run structure
- **8 venues × 3 tables:** a carinderia back room, a Mong Kok mahjong parlour, a Shenzhen rooftop and so on. Targets scale per table. Venues are flavor, not casino imagery (see risks).
- **Table 3 of each venue is a rival boss** with a rule break:
  - *The Banker:* 2s rank lowest and score as 3s at this table
  - *Tita Lourdes:* takes your highest card from each hand you draw
  - *The Twins:* pairs and triples don't extend the Chain
  - *Ghost:* 3 cards in each draw are dealt face-down until played
  - *The Mirror:* every play must be the same size as your last
  - *Kuya Rico:* only one swap at this table
- **Optional skip:** skip a regular table to take a reward tag, as a risk-for-reward choice.
- **Shop between tables:** charms, card enhancements, combo upgrades and one-shot talismans.

## Charms (the joker equivalent; 5 slots)
Write effects that are original, not copied from Balatro's jokers. Aim for a mix of the four types:

**Chip adders (+Chips)**
- **Night Market:** pairs +40 Chips
- **Spade Ace:** each ♠ played +8 Chips
- **Deuce Hoard:** +15 Chips for each 2 left in your hand
- **Paper Lantern:** singles +30 Chips

**Mult adders (+Mult)**
- **Jeepney:** straights +5 Mult
- **Lucky Eight:** +8 Mult for each 8 played
- **Patience:** +2 Mult for each swap you have left
- **Bahay Kubo:** full houses +6 Mult

**Multipliers (×Mult)**
- **Dump Truck:** a single of 3–6 scores ×3
- **Bomb Squad:** four + 1 and straight flushes ×2.5
- **Last Call:** your final play of the table ×3
- **Red Envelope:** ×1.5 if every card played is ♥ or ♦

**Chain and rule breakers**
- **Flush Rush:** flushes beat four of a kind, for the Chain
- **Three of Clubs:** the 3♣ is wild
- **Long Straight:** 6- and 7-card straights are legal
- **Reverse Psychology:** once per table, lower beats higher for the Chain
- **Unbroken:** the first Chain reset each table doesn't reset
- **Size Up:** a pair can beat a single, and a triple can beat a pair, for the Chain

**Economy**
- **Tax Man:** +1 gold per unused play at table end
- **Piggy Bank:** +1 gold per 5 gold held (max 5)

## Card enhancements (applied to cards in your deck)
- **Gilded:** +3 gold when played
- **Ironclad:** +25 Chips, and it can't be destroyed
- **Phantom:** counts as either adjacent rank
- **Echo:** returns to your hand once per table after being played
- **Jade:** ×1.5 Mult when played

Deck building also covers removing cards (thin your deck toward the combos you want) and duplicating cards (a deck with three 2♠ is legal and very funny).

## Talismans (one-shot consumables, hold 2)
Enhance a card, destroy up to 2 cards, copy a card, add +1 play this table, peek at the next 5 draws, or extend the Chain by one step on your next play.

**Combo upgrades** are sold separately in the shop. Each one permanently levels a combo type, for example "Pair Lv2: +15 Chips, +1 Mult."

## Meta (the hybrid-casual layer)
1. **Characters:** each has a starting deck and a passive.
   - Hustler: an extra charm slot
   - Lola: +1 swap per table
   - Dealer: a 9-card hand
   - Lolo: starts with a deck of only 3s through 9s plus four 2s
2. **Unlock codex:** new charms enter the run pool through achievements. Balatro's unlock loop is part of why it retains so well.
3. **Daily table:** the same seed for everyone, with a leaderboard.
4. **Clubs (later):** weekly club score races.
5. **Chaos Mode (the big later bet):** async versus, where two players get the same seed and the same shops, and the higher final score wins. Real-time 4-player Big Two with drafted charms comes after that.

## Economy
- **Gold:** in-run only, spent in the shop.
- **Coins:** meta currency from finished runs, spent on characters and cosmetics.
- **Gems:** premium currency.
- **Tickets:** gate starting runs. Use generous regen, or skip tickets entirely and monetize with ads.

## Monetization (the hard part)
Balatro is premium with no monetization, and that purity is part of its appeal. Selling run power in a score-chasing roguelike damages trust. Recommended model:
- **Cosmetics:** card backs, table felts, venue themes, character skins. In card games these sell very well.
- **Season pass:** cosmetic track plus earlier unlocks of characters and codex entries. Content, not power.
- **Rewarded ads:** reroll the shop, one extra play per run, double coins, one free talisman per run.
- **Optional premium unlock:** a one-time purchase that removes ads and doubles coin gain. A Balatro-style audience will pay for this.
- **Avoid:** gacha for charms and buying in-run power.
- **Expected mix:** roughly 40% IAP and 60% ads. ARPDAU will be lower than the other concepts; retention has to carry it.

## LiveOps
- **Daily:** a seeded table plus leaderboard.
- **Weekly:** a guest rival boss with a new rule break.
- **Monthly:** a new character plus a charm set, plus a themed venue (Lunar New Year, Pasko, Mid-Autumn).

## Tech
- **Client:** Unity 2D. Card games are light; the polish goes into card feel (snap, flip, score count-up, Chain escalation).
- **Scoring engine:** the real engineering work. Use a deterministic, data-driven effect pipeline (chip adders, then mult adders, then multipliers, then the Chain) so 80+ charms compose without special cases, plus a simulator that plays thousands of seeded runs to tune targets and catch broken combos.
- **No opponent AI** in the solo game. That removes the old plan's biggest technical risk.
- **Seeded deterministic RNG:** for daily tables, Chaos Mode seed matches and server-side replay validation.
- **Backend:** light. Leaderboards and async Chaos Mode come first; real-time later (Nakama, Photon or Colyseus).
- **Art:** cards, charms and characters are a good fit for an AI-assisted 2D pipeline. Pick an art direction distinct from Balatro's look so it isn't read as a clone.

## Roadmap (rough)

| Phase | Scope | Team | Time |
|---|---|---|---|
| Prototype | Scoring, the Chain, 1 venue, 3 rival bosses, 20 charms, shop | 1–2 devs, 1 artist | 3–5 weeks |
| Playtest + CPI | Big Two markets (PH, HK, TW, SG, MY, VN) plus a Western roguelike test | +UA contractor | 2–3 weeks |
| Soft launch | 8 venues, 4 characters, 80 charms, codex, cosmetics | ~6 people | +4 months |
| LiveOps | Daily table, clubs, events | same | +2 months |
| Chaos Mode | Async seed races, then real-time | +2 devs | +3–4 months |

## Kill gates (rough targets)
- **Prototype:** players choose to sequence for the Chain instead of always dumping their biggest hand. If the Chain doesn't change decisions, this is just Balatro with fewer hand types. Testers who don't know Big Two learn the combo rules within 2 tables.
- **Soft launch:** D1 at least 45%, D7 at least 18%, D30 at least 8%. Also track runs per DAU (target at least 2.5), codex unlock rate and the share of plays that extend a Chain.

## Honest risks
1. **Clone optics are now the top risk.** A score-target structure with charms and a shop sits very close to Balatro. Game mechanics aren't protected, but presentation can be. Separation has to come from the Chain, Big Two's combo rules and rank order, the named rivals and a distinct art direction. Don't copy the look, the joker effects, the UI layout or the base scoring table.
2. **The market is crowded.** "Balatro but X" is a saturated pattern on PC, including mahjong versions and at least one Big Two roguelike. The theme isn't the moat. The moat is mobile F2P, the Chain, regional distribution in Big Two markets and Chaos Mode.
3. **Gambling perception.** Balatro itself ran into a high European age rating over its gambling imagery. Big Two is played for money in parts of Asia. Keep it far from casino visuals (no chips, no slot imagery, no "bet"), or the "simulated gambling" classification will hurt UA and store featuring. Keep this game fully separate from any iGaming products.
4. **F2P conflict.** The audience that loves Balatro hates pay-to-win. Get monetization wrong and reviews will tank. Cosmetics and ads plus a premium unlock is lower revenue but safer.
5. **Fewer combo types than poker.** Big Two has no two pair and no 4-card plays, so there are fewer hand types to build around. The Chain, rule-breaking charms and combo upgrades have to supply the build variety.
6. **Big Two unfamiliarity in the West.** Huge familiarity in SEA and Greater China, little elsewhere. The solo format helps, because you only need to learn the combos, not table etiquette. Onboarding still matters.

## Compared with the others
- **vs Hex Heist / Kaiju Keeper:** much lower UA dependence if it hits, because roguelike card games spread through word of mouth and streamers. Lower ARPDAU.
- **vs Dungeon Swipe:** similar cost and similar game-feel risk. Better retention profile and a stronger regional angle.
- **Strategic fit:** the best match for distribution across the Philippines, Hong Kong and Shenzhen.

## Recommendation
Build the scoring engine, the Chain and 20 charms first, with no meta. If one table is a fun puzzle about play order without any progression, everything else is packaging.
