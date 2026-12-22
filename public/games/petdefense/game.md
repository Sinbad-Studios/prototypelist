# Paws vs Pests — Game Design Document

Dec 21, 2026

## Overview

Paws vs Pests (working title) is a free-to-play strategy tower defense game for players who want depth. Rival cats and dogs team up to defend the house from three pest families: rodents, reptiles and insects.

**Pitch:** Place pets along the pests' paths, build packs and odd-couple combos, and counter pest traits with the right upgrades, wave after wave.

**Design pillars**

1. **Placement is strategy.** Where a pet stands matters as much as what it is. Dogs grow stronger in packs, cats in isolation, and specific cat + dog pairs unlock combos.
2. **Every pest is a question.** Pest traits (Swarm, Armored, Flying, Camo and more) demand specific answers, and each wave shows which traits are coming.
3. **Hard, fair and readable.** Fixed wave seeds, no randomness in ranked modes, and nothing that adds power for sale.
4. **Cute surface, sharp core.** Slapstick cartoon pets on top of systems built for the most demanding players.

**Audience:** Strategy and tower defense veterans aged 16 and up who play for mastery, medals and leaderboards. A gentle early game lets casual players in too.

**Platform:** Mobile (iOS and Android) first, with PC/Steam a strong candidate later. The engine and platform decision is still open.

**Business model:** Free to play. Revenue comes from cosmetics and limited consumables. Every pet and upgrade can be earned through play.

## Core gameplay

Pests follow fixed paths toward the food bowl. The player spends Treats, the in-match currency, to place and upgrade pets. Every pest that reaches the bowl costs lives, and the match is lost at zero.

**Match loop**

1. Read the next wave's trait icons.
2. Place, upgrade or sell pets with the Treats you have.
3. Start the wave and use the abilities of tier-5 pets.
4. Earn Treats from kills and the end-of-wave bonus, then repeat.

**Placement grid.** Pets sit on a hidden grid of tiles. Two pets are adjacent if they are within 1 tile of each other, diagonals included. Adjacency drives all synergy.

**Synergy rules**

| Rule | Condition | Effect |
| --- | --- | --- |
| Pack Bonus | Each adjacent dog, up to 4 | Every dog in the pack gets +8% attack speed and +5% range per packmate |
| Alpha | A pack of 4 or more | The highest-tier dog becomes Alpha: its ability charges 25% faster |
| Territorial | Each adjacent cat | Both cats lose 10% damage, up to -30% |
| Lone Hunter | A cat with no pets adjacent | +15% crit chance |
| Odd Couple | A specific cat + dog pair adjacent | Unlocks a combo effect (below) |

**Odd Couple combos (launch set)**

| Cat | Dog | Combo |
| --- | --- | --- |
| Yarn Weaver | Shepherd | Herded pests are pulled into yarn traps and rooted for 1.5 s |
| Tabby Sniper | Beagle | Pests the Beagle reveals take +25% crit damage from the Tabby |
| Alley Brawler | Bulldog | Shred armor stacks twice as fast on pests in their shared range |
| Witch Cat | Retriever | The Retriever fetches potions that refund a Witch Cat ability charge |
| Lamp Cat | Terrier | Burrowed pests in the lit zone are forced to surface |

A cat in an Odd Couple pair keeps its Lone Hunter bonus despite the adjacent dog, but other adjacent cats still trigger Territorial. This makes mixed clusters (one cat, several dogs) the strongest shape, with the most to plan around.

**Targeting.** Each pet can target First, Last, Strong, Close or Trait (for example, Armored first). Snipers can also be given a manual target zone.

**Upgrades.** Each pet has 3 paths of 5 tiers. A pet can buy into at most 2 paths, and only one of them past tier 2. Tier 5 unlocks an active ability or a large passive effect. Selling refunds 70% of spent Treats.

## Pet roster

The launch roster has 10 pets: 5 cats and 5 dogs. Each has 3 upgrade paths, shown below by their tier-5 capstone. One new pet arrives each season.

**Cats: solo specialists** with high single-target damage, crits and natural camo detection.

| Pet | Role | Path 1 | Path 2 | Path 3 |
| --- | --- | --- | --- | --- |
| Tabby Sniper | Long-range single target | Laser Pointer: marks a pest so all pets deal +30% damage to it | Pounce: teleports to and one-shots any non-boss pest every 20 s | Night Eyes: global range, hits camo and flying |
| Yarn Weaver | Slow and control | Tangle Web: zone that roots pests for 2 s | Unravel: yarn strips Regen and shields | Cat's Cradle: links up to 5 pests so damage to one is shared |
| Alley Brawler | Close-range melee | Nine Lives: revives once per wave when overwhelmed | Scrapper: every hit adds stacking armor shred | Street Boss: frightens Rally pests, cancelling their buffs |
| Witch Cat | Magic area damage | Hex: anti-heal curse on everything in range | Familiar: summons a spectral cat that roams the path | Black Moon: stops all pests for 3 s (ability) |
| Lamp Cat | Light and support | Spotlight: reveals camo and burrowed pests in a wide cone | Moth Lure: pulls flying pests down to ground level | Heat Lamp: burns pests over time in its light |

**Dogs: pack units** with area damage, crowd control and economy.

| Pet | Role | Path 1 | Path 2 | Path 3 |
| --- | --- | --- | --- | --- |
| Shepherd | Herding and control | Round-Up: pushes pests back along the path | Border Patrol: blocks a path lane for 5 s | Pack Leader: doubles Pack Bonus for adjacent dogs |
| Bulldog | Armor breaking | Jaws: crushes armor outright on hit | Stubborn: cannot be frightened or stunned, plus aura immunity for packmates | Slobber: slows and makes pests take +15% damage |
| Beagle | Scouting | Nose for Trouble: reveals camo map-wide for 10 s (ability) | Howl: Wasp and Rally pests near it lose their buffs | Tracker: marked pests drop double Treats |
| Retriever | Economy | Fetch: collects bonus Treats each wave | Good Boy: discounts upgrades for adjacent pets by 10% | Golden: earns interest on banked Treats between waves |
| Terrier | Anti-burrow and swarm | Dig Down: strikes burrowed pests underground | Ratter: double damage against rodents | Frenzy: attack speed rises with every kill, reset each wave |

The numbers in this section are starting targets for prototyping. Balance will be set through playtesting.

## Pests, waves and bosses

There are 18 base pests in 3 families, each with 0 to 3 traits. Elite modifiers multiply them into dozens of variants without new art.

**Traits**

| Trait | Effect | Countered by |
| --- | --- | --- |
| Swarm | Many weak units that slip past single-target pets | Dog area damage, splash |
| Armored | Ignores the first X damage of each hit | Bulldog, Alley Brawler shred |
| Flying | Ignores ground slows and traps | Tabby Night Eyes, Lamp Cat Moth Lure |
| Camo | Cannot be targeted until revealed | Cats' detection, Beagle, Lamp Cat |
| Regen | Heals over time | Burst damage, Witch Cat Hex, Yarn Unravel |
| Burrow | Goes underground and cannot be targeted for a while | Terrier Dig Down, Lamp Cat Spotlight |
| Split | Releases smaller pests on death | Splash, overkill damage carries over |
| Rally | Speeds up and shields nearby pests | Priority targeting, Beagle Howl, Street Boss |

**Rodents: speed and numbers**

| Pest | Traits | Notes |
| --- | --- | --- |
| Field Mouse | none | Fast and fragile, the baseline pest |
| Pack Rat | none | Steals Treats if it escapes, and speeds up after stealing |
| Rat Runner | none | Dashes in bursts |
| Mole | Burrow | Surfaces near the end of the path |
| Sewer Rat | Regen | Leaves a trail that slows pets' attacks |
| Rat King (mini-boss) | Split | Splits into 8 rats on death |

**Reptiles: tanky and tricky**

| Pest | Traits | Notes |
| --- | --- | --- |
| Gecko | none | Climbs walls and takes shortcuts across the map |
| Skink | none | Drops its tail under heavy damage; the tail is a decoy |
| Chameleon | Camo | Changes its resistances every few seconds |
| Armadillo Lizard | Armored | Rolls up to block hits for a moment |
| Frilled Lizard | none | Frightens adjacent pets, pausing their attacks |
| Iguana (mini-boss) | Armored, Regen | Slow and heavy |

**Insects: variety and support**

| Pest | Traits | Notes |
| --- | --- | --- |
| Ant | Swarm | The most numerous pest |
| Beetle | Armored | Breaking the shell doubles damage taken |
| Moth | Flying | Drawn to light-based pets |
| Wasp | Flying, Rally | Buffs the pests around it |
| Cockroach | none | Revives once at 25% HP |
| Termite | none | Chews through obstacles and opens new paths mid-match |

**Elite modifiers** (later waves): Giant (3x HP, slower), Toxic (damages pets it passes), Shielded (absorbs a set amount of damage), Swift (+40% speed).

**Ecosystem interactions** (kept light for balance)

- Lizards that pass dead insects heal slightly, which rewards clearing insects first.
- Pack Rats that steal Treats speed up.
- Termites open new paths, which changes where pets are useful mid-match.

**Bosses** (multi-phase, every 20 waves on Hard)

1. **Rat King Prime:** phase 1 tanks damage; phase 2 splits into 4 Rat Kings, each of which splits again.
2. **Komodo Overlord:** armored and regenerating. Its venom bite stuns pets. It is vulnerable only after its bask phase.
3. **Hive Queen:** spawns Wasps and Ants and periodically flies over all pets. Killing her guard drones first wins the fight.
4. **The Exterminator** (final boss, Expert maps): a mixed-family invasion whose traits change each phase to counter the player's build.

**Wave design rules**

- **Teaching waves:** each new trait first appears on its own.
- **Check waves:** every 10 waves, a trait mix tests the whole build.
- **Rhythm:** waves alternate rush, swarm and tank, with short breathers to upgrade.
- **Fixed seeds:** the same map and difficulty always plays the same waves. Randomness is kept to Alley Rules and events.
- **Telegraphs:** the next wave's trait icons show before it starts.

## Progression and modes

All progression that adds power is earned through play. Gems can speed up cosmetic and consumable goals, never power.

**Account progression**

- **Owner Level:** account XP from every match. Unlocks roughly one pet every 2 to 3 levels early on; the full launch roster by about level 20.
- **Pet Mastery:** per-pet XP from matches that pet is placed in. It unlocks tiers 3 and 4 first, then tier 5. Kibble can speed this up slightly; gems cannot.
- **Pack Bonds:** an account-wide tree of small earned bonuses, for example dog packs need 1 fewer member, lone cats get +5% crit, or a free Beagle at match start. Points come from play and can be reset for free.

**Maps and difficulty**

| Map tier | Launch map | Hazard |
| --- | --- | --- |
| Beginner | Backyard | None; teaching paths |
| Intermediate | Kitchen | Stove burns pests and pets in its zone |
| Advanced | Basement | Dark zones where camo detection is needed |
| Expert | Barn at Night | Termite-opened paths and moving hay bales |

Each map has Easy (40 waves), Medium (60) and Hard (80) difficulties, with more pest HP, speed and bosses. Medals per map and difficulty unlock cosmetics and Pack Bond points.

**Hard modes** (consumables off, each with its own medal)

| Mode | Rule |
| --- | --- |
| Purebred | One pet species only; no synergy combos |
| Stray Only | No upgrades past tier 2, no selling, no extra lives |
| Alley Rules | A random restricted roster each attempt |
| Pestilence | Pests heal, move faster and gain extra traits |
| Infinite Waves | Endless after the final wave, with a leaderboard for furthest wave |

**Social and live modes**

- **Daily and weekly challenges:** fixed rules and seeds, one leaderboard per challenge.
- **Co-op (2 to 4 players):** split map zones, with synergy working across teammates' pets. One player plays cat side and one dog side for Odd Couple combos.
- **Boss Raids:** a weekly limited boss with tiered rewards.
- **Challenge Editor:** players set the rules and share them by code.

**After launch:** Race mode (asynchronous, fastest clear of a fixed challenge). **Out of scope for launch:** player-vs-player pest sending, guilds and trading.

## Monetization and economy

Revenue comes from cosmetics, which carry the main share, and limited consumables. Pets, upgrades and maps are never sold.

**Currencies**

| Currency | Source | Spent on |
| --- | --- | --- |
| Treats | Kills and wave bonuses, inside a match only | Placing and upgrading pets; resets every match, never sold |
| Kibble | Every match, quests, medals | Pet XP boosts, crafting consumables |
| Gems | Real-money purchase; small amounts from the free pass track, dailies and achievements | Cosmetics, the paid pass, consumables |

**Cosmetics**

- Pet skins (pirate tabby, astronaut corgi) and projectile skins for yarn, tennis balls and other attacks.
- Map themes, pest defeat animations (a mouse escaping by tiny hot-air balloon) and emotes.
- Seasonal battle pass with a free and a paid track. Every gameplay unlock is on the free track; the paid track is cosmetic only.

**Consumables**

| Consumable | Effect |
| --- | --- |
| Catnip Surge | +30% attack speed for all pets for 15 s |
| Dog Whistle | Moves every dog to its best pack position |
| Squeaky Decoy | Pulls pests back along the path |
| Extra Life Bowl | +20 lives |
| Head Start | Bonus starting Treats |

**Rules that keep it from becoming pay-to-win**

1. Every consumable can also be crafted from Kibble. Crafting one should take about 1 to 2 matches of play.
2. Consumables are off in leaderboards, daily challenges, hard modes and medal runs. A medal earned with consumables gets a star marker.
3. At most 3 consumables per match.
4. No permanent stat boosts are ever sold. Pet power comes only from earned XP.
5. Continuing after a loss costs a consumable and removes the run from medal and leaderboard eligibility.

**Live-service cadence**

- An event every 2 to 3 weeks: a new pest variant, a limited map and a cosmetic reward track.
- A new pet each season, on the free pass track and also unlockable with Kibble.
- A weekly community goal, for example kill 1 billion ants across all players.

## Art and audio direction

The look is cozy slapstick cartoon, but it must stay readable during dense late waves.

**Visual style**

- 2D hand-drawn characters with thick outlines and a top-down 3/4 view of household spaces.
- Pets look expressive and grumpy-cute. Cats are sleek and angular; dogs are round and bouncy, so a player can tell the two apart at a glance.
- Pest families each have a color key: rodents in grays and browns, reptiles in greens, insects in dark glossy tones.
- Traits always show as a small icon over the pest (shield for Armored, wings for Flying, dotted outline for Camo), the same icons used in wave telegraphs.
- Synergy is visible: a pack shows a paw-print aura linking adjacent dogs, a cat's Territorial penalty shows a hiss icon, and an Odd Couple pair shows a heart-and-lightning link.

**Readability rules**

- Effects that matter to play (slows, armor shred, reveal) beat decorative effects in draw priority.
- A Reduce Effects setting for late waves and for cosmetic projectile skins.
- Color-blind modes, with trait icons never relying on color alone.

**Audio**

- Playful orchestral score with jazzy kitchen and spooky basement variants; intensity rises with wave density.
- Distinct sound for each trait's arrival, so experienced players can hear a Camo or Flying wave coming.
- Short meows, barks and squeaks, throttled so 200 ants on screen don't become noise.

## Launch scope and roadmap

The launch build ships 4 maps, the 10-pet roster, 18 pests with 4 bosses, the hard modes, daily challenges and the first battle pass.

```mermaid
flowchart LR
    P1["Prototype<br/>1 map, 4 pets<br/>Test synergy fun<br/>Placeholder art"]
    P2["Vertical slice<br/>1 polished map<br/>Final art style<br/>Core economy"]
    P3["Soft launch<br/>Limited regions<br/>Tune economy<br/>Test retention"]
    P4["Global launch<br/>4 maps, 10 pets<br/>Hard modes, pass<br/>Daily challenges"]
    P5["Live seasons<br/>New pet a season<br/>Events, 2-3 weeks<br/>Race mode"]
    P1 -->|"Gate: synergy is fun"| P2
    P2 -->|"Gate: slice approved"| P3
    P3 -->|"Gate: retention met"| P4
    P4 -->|"Gate: stable at scale"| P5
```

Each phase starts only when its gate passes. The first gate matters most: if placement synergy is not fun in a 4-pet prototype, the core design changes before any content is built. Dates depend on team size and budget, which are still open.

## Competitive landscape

Cat-themed tower defense games are common, but almost all are casual. None found puts cats and dogs on the same side against pests, or builds the game around placement synergy.

| Game | Overlap | Difference |
| --- | --- | --- |
| [Cats on Duty](https://store.epicgames.com/p/cats-on-duty-87b2ae) | Cats as towers | Mixes in RTS and match-3 resource gathering |
| [Ninja Cats vs Samurai Dogs](https://kotaku.com/games/ninja-cats-vs-samurai-dogs) | Cats and dogs in tower defense | They are enemies; the player picks a side |
| [Reigning Cats](https://store.steampowered.com/app/398110?tab=3) | Cat classes with jobs and modes | Dogs are the enemy; adds a pet-sim layer |
| [Catnap Defense](https://frvr.com/play/catnapdefense/) | Each cat type is a tower | Casual browser game, cats only |
| [Defense Meow](https://apps.apple.com/us/app/id1588823562) | Cats vs mice, free to play | Casual; gacha cat recruitment |
| [MouseHaul](https://apps.apple.com/us/app/mousehaul/id6450314953) | Cats vs mice, free to play | Casual, cats only |
| [Cats and Mouse Battle for Cake](https://apps.apple.com/us/app/id1586452052) | Cats vs mice, free to play | Casual, cats only |
| [King of Bugs](https://apps.apple.com/us/app/id977978735?l=en-us) | Insect enemies | No pets; 4 tower types |
| [Defender Dogs](https://Www.Construct.net/en/free-online-games/defender-dogs-50118/play) | Dogs as defenders | Cats are the enemy |

[Ultima TD](https://www.metacritic.com/game/ultima-td/) rewards several towers of one type in play, which is the closest synergy system found, but it is count-based, not placement-based.

**Positioning**

- Lead with depth: the trait and counter system, upgrade paths and hard modes. "Cats vs mice on mobile" alone is crowded and casual.
- The rivals-as-allies premise sets the game apart, and the rivalry is part of the rules.
- Market the fair model openly against gacha competitors.

This was a quick search, not a full market scan. Downloads, ratings and update activity were not checked.

## Risks and open questions

**Risks**

| Risk | Mitigation |
| --- | --- |
| Consumable revenue pushes free play to feel grindy | Keep Kibble income visible; crafting a consumable costs 1 to 2 matches |
| Synergy rules become too complex to read | Show auras and links on the map; preview the synergy result before placing |
| Players perceive pay-to-win | Consumables off in all ranked and medal modes; publish the rules |
| Late waves become unreadable | Effect-priority rules, a Reduce Effects setting, trait icons on every pest |
| Live-service content cost | Elite modifiers and the Challenge Editor generate variety without new art |
| Crowded "cats vs mice" mobile market | Position on depth and the cat-and-dog alliance, not the theme alone |

**Open questions**

- [ ] Engine and launch platform: mobile first, PC first, or both together?
- [ ] Final game title, after a trademark and store-name check.
- [ ] Team size and budget, which set the launch scope.
- [ ] Is co-op in the launch build or the first season?
- [ ] Gem prices and battle-pass price.
- [ ] Age rating target and data rules for leaderboards in each region.
