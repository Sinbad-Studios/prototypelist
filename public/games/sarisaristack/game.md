# Sari-Sari Stack
 
**Pitch:** a shelf-sorting puzzle set in a Filipino sari-sari store. Match items into facings of three to restock the shelves, serve the neighbors queuing at the window before closing time, and grow a tiny tindahan into the heart of the barangay.
 
## Where it sits
Goods-sort and triple-match shelf games are a proven, crowded hybrid-casual category. The mechanic converts well in ads, but it's commodity. The differentiation has to come from three things:
1. **A sorting move nobody else has:** tingi (selling by the piece) and hanging sachet strips.
2. **A customer layer** that gives every match a purpose instead of just clearing the board.
3. **Cultural specificity with a global reskin path:** sari-sari, then warung, kirana, tiendita, bodega and konbini.
 
## Core loop (one shift takes about 2–3 minutes)
- **Shelves:** 3-slot shelf segments, with hidden rows behind the front row (standard goods-sort depth).
- **Facing:** drag items between slots. When 3 identical items line up on a segment, their labels snap forward into a clean facing with a shine and a soft *tok*. That segment is stocked.
- **Window queue:** neighbors arrive with orders ("2 noodles, 1 coffee 3-in-1, 1 sardines"). Tapping a stocked facing sells to the customer at the front. Serve them before their patience runs out.
- **Shift goal:** serve N customers before closing time. Stars come from speed and from customers left happy.
- **Fail state:** closing time hits with customers unserved, or the shelves lock up. You can extend the shift with a rewarded ad or gems.
 
## The distinct "click" (protect this above everything)
### 1. Tingi split
Some items arrive as **bulk packs**. Drag a pack onto the counter and it bursts into individual sachets or pieces that fan out, which is exactly how a real sari-sari store sells. One pack becomes 3, 6 or 12 pieces that can complete facings anywhere. It's a satisfying burst moment and a real strategic choice: split now for flexibility, or keep the pack and save shelf space.
 
### 2. Sachet strips
A **hanging strip rail** across the top of the store, the iconic look of sachets of shampoo, coffee and seasoning hanging in rows. Drop sachets onto strips; 3 of the same in a row lets you *rip* the strip with a quick swipe down, which fills orders instantly. That tearing swipe is the signature gesture, unique to this game and very readable in ads.
 
### 3. The window sale
Every match leads to a payoff: the item slides across the counter, a coin drops into the lata (tin can register), and the customer reacts. Matching becomes serving someone, not just clearing.
 
## Blockers and level mechanics (introduced gradually)
- **Brownout:** a shelf section goes dark and items show only as silhouettes until power returns after a timer or a generator booster.
- **Rain leak:** a dripping slot. Anything left there for 3 moves gets soggy and has to be discarded.
- **Ants:** spread to adjacent sweet items unless you clear the source.
- **Delivery truck:** a timed event that drops a crate onto a random shelf, so you have to make room.
- **Rush hour:** the queue doubles for 20 seconds.
- **Suki:** a regular who only buys a specific brand and tips well. Prioritize them.
- **Utang customer:** asks for credit. Serve them and they pay back tomorrow with a bonus, which feeds the meta.
 
Content rule: **no cigarettes, alcohol or lottery tickets**, even though real sari-sari stores sell them. They would push up the age rating and complicate store review.
 
## Meta layers
1. **Store growth:** tindahan, then sari-sari with a counter, then a mini-mart, then a neighborhood grocery. Each tier adds shelf types (cooler, rice dispenser, egg tray, ice candy freezer) that bring new mechanics.
2. **Barangay map:** your store's success upgrades the neighborhood: fix the basketball court, light the street, fund the fiesta. Gives a sense of place à la Homescapes, but outdoors and communal.
3. **Neighbors as characters:** Aling Nena (gossip, tips with news), Kuya tricycle driver, the after-school kids, Lola Ising (pays in kakanin). Short story beats unlock as you serve them. This is the emotional hook.
4. **Suppliers:** unlock product categories (snacks, canned goods, school supplies, load cards, frozen goods), each with its own item behavior.
5. **Utang notebook:** a login and retention hook. Credit you extended yesterday comes back today with interest or gifts. Light, warm, never punitive.
 
## Economy
- **Coins:** earned from sales, spent on store upgrades and decor.
- **Gems:** spent on continues, boosters and premium decor.
- **Lives:** 5, regenerating every 30 minutes.
- **Boosters:**
  - *Kariton* (cart): pulls 3 matching items off the shelves
  - *Shuffle*
  - *Generator:* ends a brownout
  - *Extra time*
  - *Tingi knife:* splits any pack instantly
- **Stars:** spent on barangay map projects (the Homescapes pattern, where stars build the meta).
 
## Monetization (target mix of about 55% IAP and 45% ads)
- **IAP:** continues (the biggest revenue line in puzzle games), booster bundles, a starter pack, decor packs (store signage, paint, a jeepney-style counter, fiesta banderitas), and a season pass.
- **Ads:** rewarded for extra time, a free booster, double coins and an early utang payback. Interstitials only after level 20, capped, for non-payers.
- **FMCG sponsorship (the unique lever):** real consumer-goods companies in the Philippines already invest heavily in sari-sari store programs. In-game sponsored product lines, brand-week events and branded store skins are a revenue line that no Western goods-sort game can offer here. Treat it as upside, not the base plan. Sales cycles are slow, and you need enough scale first.
 
## Global reskin path (how this escapes a low-ARPU home market)
 
| Region | Skin | Notes |
|---|---|---|
| Philippines | Sari-sari | Launch and authenticity base |
| Indonesia | Warung | Huge DAU pool, same tingi culture |
| India | Kirana | Massive volume, low ARPU, ad-driven |
| Mexico / LATAM | Tiendita | Strong casual market |
| US | Bodega | Tier-1 ARPU, cat-in-the-bodega charm |
| Japan | Konbini | High ARPU, a different shelf aesthetic |
 
Same core engine; swap items, characters, music and blockers (a bodega cat instead of ants). Build the content pipeline for this from day one.
 
## LiveOps
- **Weekly:** a store event such as *Back to School*, *Payday Rush* (payday falls on the 15th and the 30th), or *Typhoon Prep* (stock canned goods and batteries before the timer).
- **Seasonal:** Pasko (the longest Christmas season in the world, which makes for a natural 4-month event arc), fiesta, Undas, and summer ice-candy season.
- **Content:** 50–100 levels a month. Same level editor and solver requirement as any puzzle game.
 
## Tech
- **Client:** Unity. Use 3D-rendered items under a fixed 2.5D camera. Goods-sort games get their tactile feel from items with volume and weight, and flat 2D sprites feel cheaper.
- **Sachet strips:** faked cloth or bone animation for the tear. Make the swipe feel physical.
- **Level tooling:** an editor plus a bot solver that simulates win rates per level, which is essential for difficulty curves.
- **Backend:** light. Economy, remote config, A/B tests, and a utang timer that runs on the server.
- **Art:** around 300 or more unique products over time, so this is volume work. Original brand designs only. An AI-assisted pipeline fits product packaging well, but readability at thumbnail size needs a human pass.
 
## Roadmap (rough)
 
| Phase | Scope | Team | Time |
|---|---|---|---|
| Prototype | Shelves, facings, tingi split, sachet strips, 30 levels | 2 devs, 1 artist | 4–5 weeks |
| CPI test | Strip-rip and tingi-burst creatives, PH plus one tier-1 proxy geo | +UA contractor | 2 weeks |
| Soft launch | Customers, store growth, barangay map, IAP | ~7 people | +4 months |
| LiveOps | Events, utang, decor store | same | +2 months |
| Reskin #1 | Warung (Indonesia) or Bodega (US), based on data | +1 artist | +2 months |
 
## Kill gates (rough targets)
- **Prototype:** testers instinctively look for packs to split and strips to rip. If they ignore both and play it like a plain goods sort, the differentiation has failed.
- **CPI test:** the strip-rip creative has to beat a plain goods-sort baseline creative. If it doesn't, the click isn't distinct enough.
- **Soft launch:** D1 at least 40%, D7 at least 15%, D30 at least 5%, payer conversion at least 2.5% (tier-1 geos).
 
## Honest risks
1. **Saturation.** The category is crowded and competitors spend heavily on UA. If tingi and strips don't show up clearly in a 15-second ad, you're paying commodity CPIs for a commodity game.
2. **Low home-market ARPU.** The Philippines installs cheaply but monetizes weakly. The PH-only version is a validation market, not a business. The reskin path is the real business plan.
3. **Trademarks.** Recognizable local brands are tempting and dangerous. Use original packaging only, unless a sponsor deal licenses a real brand.
4. **Misleading-ad temptation.** The category is notorious for fake "help Lola, she's crying" ads that don't match gameplay. Store policies and ad regulators are cracking down. Keep creatives honest.
5. **Customer layer vs. puzzle clarity.** Too many simultaneous goals (queue, timer, blockers) overwhelms casual players. Introduce the queue late (level 5 or later) and keep it forgiving.
6. **Art volume.** Hundreds of SKUs per skin. Underestimate this and the reskin plan stalls.
 
## Compared with the others
- **vs Tower Tumble:** both are cheap to validate. Sari-Sari has a stronger brand identity and a unique sponsorship lever, but a weaker home market.
- **vs Hex Heist:** lower revenue ceiling, much lower build and UA risk.
- **vs Deuce Run:** both regional-first. Sari-Sari is broader casual (skews female and family) and has a clearer global reskin path. Deuce Run has better word-of-mouth potential.
- **Strategic fit:** the strongest cultural authenticity of all the concepts, and the only one with a credible B2B revenue line (FMCG sponsorships), which suits your network.
 
## Recommendation
Prototype only the shelves plus tingi split plus sachet strips, with no customers and no meta. If ripping a strip of three coffee sachets isn't the most satisfying thing on the screen, rework it before adding anything else. The customer layer comes second; the click is the whole bet.
 