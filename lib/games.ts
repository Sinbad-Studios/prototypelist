import NEW01_TEST_GAMES from './new01-test-games.json';
import ARKFORGE_GAMES from './arkforge-games.json';
import type { GameReference } from './game-reference';
import { GAMES_ORIGIN } from './site';
// The prototype catalog. Status (testing / preapproved / approved / shelved) lives in the
// database; everything shown on the list page lives here.
export type Game = {
  slug: string;
  title: string;
  author: string;
  category: string;
  description: string;
  notes?: string;
  /** Page loaded in the play frame, written as /games/<slug>/...: each game lives in its own
   *  Sinbad-Studios/ss-<slug> repo, and the path is rewritten to that repo's GitHub Pages site. */
  src: string;
  /** Hosted elsewhere: we can track time played but not levels. */
  external: boolean;
  /** Original reference identity and documented modification scope, when reviewed. */
  reference?: GameReference;
  /** Temporary client-review presentation flag; provenance remains recorded. */
  hideStudioBranding?: boolean;
  /** Owner-requested personal byline can remain visible with studio artwork hidden. */
  showAuthorCredit?: boolean;
  /** Explicitly disclose imports without per-level telemetry. */
  progressTracking?: 'levels' | 'session-only';
  /** Real gameplay-image thumbnail; older prototypes keep their SVG icon path. */
  icon?: string;
};

const CATALOG: Game[] = [
  {
    "slug": "dungeonswipe",
    "title": "Dungeon Swipe",
    "author": "wnoveno",
    "category": "Merge Puzzle",
    "description": "A 2048-style merge board where every merge is an attack. Swipe to merge swords, shields and potions while an enemy counts down to its next hit. Short roguelite floors, with heroes and gear as the meta.",
    "notes": "Infinite replayability: new content can come from new enemy types and tile types. Revenue from in-app purchases of upgrades and skins.",
    "src": "/games/dungeonswipe/index.html",
    "external": false
  },
  {
    "slug": "hexheist",
    "title": "Hex Heist",
    "author": "wnoveno",
    "category": "Sort Puzzle",
    "description": "A hex-sort puzzle game where clearing tiles powers up a heist crew. Between levels you build a hideout and raid other players' vaults.",
    "notes": "Infinite replayability by creating new maps and vault types, possibly with color sequences or new tile types.",
    "src": "/games/hexheist/index.html",
    "external": false
  },
  {
    "slug": "fishapocalypse",
    "title": "Fishapocalypse",
    "author": "jameroluke",
    "category": "Action",
    "description": "Steer your hook past debris, reel in your catch, and shoot airborne fish. Dive through 30 levels across three regions, spend Fish Bucks on gear and consumables, and defeat bosses to unlock new waters.",
    "src": "/games/fishapocalypse/index.html",
    "external": false
  },
  {
    "slug": "grimatch",
    "title": "Grimatch",
    "author": "jameroluke",
    "category": "Match-3",
    "description": "Match swords, shields, magic and food to survive a dungeon expedition. Choose a route, collect relics, and keep your lantern lit as you push toward the final boss or extract early.",
    "src": "/games/grimatch/index.html",
    "external": false
  },
  {
    "slug": "lockhunt",
    "title": "Lock Hunt",
    "author": "mikerenevo",
    "category": "Casual",
    "description": "Track the golden lock through a shuffle and pick it out from the decoys. Each wrong guess costs a key.",
    "src": "/games/lockhunt/index.html",
    "external": false
  },
  {
    "slug": "dungeondash",
    "title": "Dungeon Dash",
    "author": "mikerenevo",
    "category": "Roguelite",
    "description": "Dash across grid-based dungeons and clear all the enemies to advance to the next procedurally generated floor.",
    "src": "/games/dungeondash/index.html",
    "external": false
  },
  {
    "slug": "polehop",
    "title": "Pole Hop",
    "author": "mikerenevo",
    "category": "Arcade",
    "description": "Pull back, aim, and release to leap from pole to pole. Collect coins along the way and keep out of the water.",
    "src": "/games/polehop/index.html",
    "external": false
  },
  {
    "slug": "bombbreaker",
    "title": "Bomb Breaker",
    "author": "mikerenevo",
    "category": "Arcade",
    "description": "Aim and launch bombs to blast descending bricks before they cross the danger line.",
    "src": "/games/bombbreaker/index.html",
    "external": false
  },
  {
    "slug": "castleflick",
    "title": "Castle Flick",
    "author": "mikerenevo",
    "category": "Tower Defense",
    "description": "Swipe enemies off the battlefield to defend your castle. Spend earned gold on upgrades and unlock a flame attack.",
    "src": "/games/castleflick/index.html",
    "external": false
  },
  {
    "slug": "opusmagnumlite",
    "title": "Orbit Foundry",
    "author": "wnoveno",
    "category": "Programming Puzzle",
    "description": "A hex-grid programming puzzle game. Program drone arms to fuse raw ore into ship parts, scored on cost, cycles and area. Earnings buy better tools and retry tokens to push your scores lower.",
    "notes": "No free-to-play competitor found on mobile. Replayability comes from optimizing scores against histograms. Revenue from tools and retry tokens, with tool-assisted runs on a separate leaderboard so it isn't pay-to-win.",
    "src": "/games/opusmagnumlite/index.html",
    "external": false
  },
  {
    "slug": "sarisaristack",
    "title": "Sari-Sari Stack",
    "author": "wnoveno",
    "category": "Sort Puzzle",
    "description": "A shelf-sorting puzzle set in a Filipino sari-sari store. Line up facings of three, split bundles tingi on the counter, and hang sachets on strips you rip with a swipe, all before closing time.",
    "notes": "Prototype covers the core click (shelves, tingi split, sachet strips) plus a simulated Tiangge Market so testers can see every revenue line, and playtest panels that track the split/rip kill gate and store behaviour. Monetization route (target about 55% IAP, 45% ads): 1) Continues, the biggest line: +30 seconds at closing time, first by rewarded ad, then for rising gem prices. 2) Boosters (Kariton, Extra time, Tingi knife), sold for gems or coins and in bundles. 3) Starter pack and gem packs (₱49–₱499, $0.99–$9.99). 4) Store skins and decor: paint jobs, fiesta banderitas, jeepney counter. 5) Payday Pass season pass with free and premium reward tracks. 6) Rewarded ads for free boosters, coins, double coins and continues; capped interstitials only after level 20 for non-payers. 7) FMCG branding: sponsored product lines, brand-week events and branded store skins from consumer-goods companies, as upside once there is scale. 8) Country localization reskins on the same engine (warung for Indonesia, kirana for India, tiendita for Latin America, bodega for the US, konbini for Japan), which carry the business beyond the low-ARPU Philippine launch market.",
    "src": "/games/sarisaristack/index.html",
    "external": false
  },
  {
    "slug": "pachinkobastion",
    "title": "Pachinko Bastion",
    "author": "mikerenevo",
    "category": "Tower Defense",
    "description": "Drag to aim an auto-firing cannon and defend your wall against waves of enemies. Choose upgrades between waves and spend earned coins on permanent skills.",
    "src": "/games/pachinkobastion/index.html",
    "external": false
  },
  {
    "slug": "fliphappens",
    "title": "Flip Happens",
    "author": "jameroluke",
    "category": "Match-3",
    "description": "Flip tiles to match three or more and trigger cascades. Take on Flip Challenges and spend stars to restore arcade rooms, unlock board frames, and reveal new story chapters.",
    "src": "/games/fliphappens/index.html",
    "external": false,
    "icon": "/icons/fliphappens.png"
  },
  {
    "slug": "mutiny",
    "title": "Mutiny",
    "author": "jameroluke",
    "category": "Match-3",
    "description": "Outrun lab security in an endless chase. Slide rows and columns to match tiles, bank abilities to clear obstacles, and collect DNA to mutate. Spend credits between runs on permanent upgrades.",
    "src": "/games/mutiny/index.html",
    "external": false
  },
  {
    "slug": "tidepop",
    "title": "Tide Pop",
    "author": "Sindubadu",
    "category": "Match-3",
    "description": "A reef match-3 adventure. Swap pieces to line up three or more, break through sand, nets and barnacle rocks, and meet each level's goals before your moves run out. Use beach boosters like the Shovel, Rake and Water Gun, and earn stars as you travel the reef map through five worlds.",
    "src": "/games/tidepop/index.html",
    "external": false
  },
  {
    "slug": "petalpatch",
    "title": "Petal Patch",
    "author": "wnoveno",
    "category": "Sort Puzzle",
    "description": "A cozy flower-garden take on Hex Heist. Drag pots of petals onto a hex garden bed, bloom stacks of ten, and call garden friends like Bee, Hedgehog, Rain Cloud and Butterfly for help. Pull weeds, tame brambles and thaw frost to bring each bed into full bloom.",
    "notes": "Same engine as Hex Heist, re-themed for the cozy-puzzle and decor audience, so the two skins can be compared in CPI tests. The meta swaps raids for garden decorating and friendly garden visits (water a friend's plants and leave gifts; nothing is stolen). Revenue from continues, decor bundles, a Bloom Pass season pass and rewarded ads.",
    "src": "/games/petalpatch/index.html",
    "external": false
  },
  {
    "slug": "jellyjam",
    "title": "Jelly Jam",
    "author": "mikerenevo",
    "category": "Merge Puzzle",
    "description": "Drag to aim and release jelly monsters. Merge jellies of the same type and level, chain combos, and use Swap, Blast, and Freeze to keep descending waves above the danger line.",
    "src": "/games/jellyjam/index.html",
    "external": false
  },
  {
    "slug": "honk-out",
    "title": "Honk Out",
    "author": "kvillafranca",
    "category": "Sort Puzzle",
    "description": "A pick-up jam. Pets walk in down two roads, ride a turning boardwalk three abreast, and leave through its gap for the parking row. Their cars sit in an open cement lot with no painted bays, each wearing a roof arrow for the way it will drive. Tap a car with a clear run and it parks in one of four slots; tap a blocked one and it shunts into whatever is in the way. The pet whose print matches walks the road to its car, and a full car drives off.",
    "notes": "Procedurally generated levels: 10 to 18 cars, 29 to 56 pets and up to six prints by level 20, all verified clearable. Demo economy is wired in: shop with coin packs, a permanently unlocked slot, remove-ads and a starter bundle; VIP, Arrange and Jumble power-ups behind coins or rewarded ads; a rewarded second chance that waves a parked car off early; banner plus an interstitial every third level. Also has a VIP bay and two ad-locked slots, synthesised sound with a background surf bed and a mute toggle, and a developer panel (level jump, win level, cheats, debug overlay, auto-play).",
    "src": "/games/honk-out/index.html",
    "external": false
  },
  {
    "slug": "floor-boss",
    "title": "Floor Boss",
    "author": "kvillafranca",
    "category": "Management Sim",
    "description": "A blocky office tycoon for phones. Tasks pile up in every department and your staff work through them; when the pile grows, the boss does tasks too, at a speed set by the boss's knowledge of that department. Staff level up, want raises and promotions, get tired and stressed, and resign if underpaid or burned out. Build an endless tower of real departments (IT, Accounting, Legal, Cybersecurity and more, then branch offices), buy other companies, and keep the board happy. Lose by being fired, going bankrupt, being ousted by the board or a mass resignation.",
    "notes": "The hook is the boss stepping in: every task shows staff time against your own time, so you choose where your knowledge pays off. Late-game pressure grows with the company: rent per floor, rising tax, quarterly board profit targets (miss two in a row and you are out), recessions and booms, strikes, and morning crises (tax audit, cyberattack, lawsuit, lost client, burst pipe) that the right departments prevent. Walking inspector with 30-second warnings. Easy, Medium, Hard and Nightmare difficulties. Paid automation (supervisor, pantry, payroll clerk, recruiter, training coordinator, assistant manager, office manager). Demo economy: coin packs, a daily rewarded ad and second chances per difficulty; no payment is taken. Synthesised sound effects and music. Developer mode via Settings or ?dev=1, which pauses playtest reporting.",
    "src": "/games/floor-boss/index.html",
    "external": false
  },
  {
    "slug": "parapo",
    "title": "Para Po! • Jeepney Tycoon",
    "author": "mikerenevo",
    "category": "Management Sim",
    "description": "Time your taps to pick up jeepney passengers and earn tips. Spend fares on upgrades, hire a conductor, and unlock routes around the Philippines. Open a franchise to earn more on future trips.",
    "src": "/games/parapo/index.html",
    "external": false
  },
  {
    "slug": "deadstep",
    "title": "Deadstep",
    "author": "jameroluke",
    "category": "Roguelite",
    "description": "Swipe to move and fight through ten tactical dungeon rooms. Choose upgrades during each run, buy permanent talents between runs, and face the Slime King in the Forgotten Ruins.",
    "src": "/games/deadstep/index.html",
    "external": false
  },
  {
    "slug": "emojiblitz",
    "title": "Emoji Blitz",
    "author": "mikerenevo",
    "category": "Bullet Heaven",
    "description": "Dodge emoji hordes while your hero fires automatically. Collect XP, choose roguelike upgrades mid-run, and defeat bosses to rescue friends. Spend earned coins on permanent upgrades.",
    "src": "/games/emojiblitz/index.html",
    "external": false
  },
  {
    "slug": "deepdig",
    "icon": "/icons/deepdig-miners-find.png",
    "title": "Deep Dig",
    "author": "mikerenevo",
    "category": "Roguelite",
    "description": "Dig for ore, chain TNT blasts, and avoid lava before your energy runs out. Choose perks as you reach new depths and spend your haul on permanent upgrades for the next run.",
    "src": "/games/deepdig/index.html",
    "external": false
  },
  {
    "slug": "hordessurvivor",
    "title": "Hordes Survivor",
    "author": "acaparas-ai",
    "category": "Bullet Heaven",
    "description": "Survive endless monster hordes while your hero attacks automatically. Collect XP, level up, and pick upgrades to last as long as you can.",
    "src": "/games/hordessurvivor/index.html",
    "external": false
  },
  {
    "slug": "catlogic",
    "title": "Cat Logic — Reverse Purr-chology",
    "author": "jameroluke",
    "category": "Puzzle",
    "description": "Use each cat’s quirks to lure it away from your laptop, into a box, or away from dinner. Tap household objects and complete the objective before you run out of moves across ten levels.",
    "src": "/games/catlogic/index.html",
    "external": false
  },
  {
    "slug": "skystacker",
    "title": "Sky Stacker",
    "author": "wnoveno",
    "category": "Arcade",
    "description": "Tap to drop a sliding slab onto an isometric tower. Any overhang is sliced off and falls away, so every miss makes the tower narrower. Chain perfect drops to grow the slab back, and grab power-ups like Slow, Expand, Magnet, Shield and Double points. Classic mode has no items.",
    "src": "/games/skystacker/index.html",
    "external": false
  },
  {
    "slug": "tankbrawl",
    "title": "Tank Brawl",
    "author": "judeibay",
    "category": "Strategy",
    "description": "Artillery for up to six tanks. Pick one of six tank classes, set your angle and power, read the wind and blast the hills apart. Fight the AI in real time or take turns with friends on one device, free-for-all or in teams, across seven maps.",
    "src": "/games/tankbrawl/index.html",
    "external": false
  },
  {
    "slug": "emberhollow",
    "title": "Ember Hollow",
    "author": "judeibay",
    "category": "Puzzle",
    "description": "Guide Ember, a small living flame, across a floating forest island to relight a hundred cold hearths in ten worlds. Push rune stones, slide on ice, grow and shrink in the Cinder Caves, ride streams and portals, dodge chasing shades and aim sunbeams with mirrors. Sealed hearths hide a second puzzle of their own. Every room has an optimal path, and coins buy hints when you are stuck.",
    "src": "/games/emberhollow/index.html",
    "external": false
  },
  {
    "slug": "echovault",
    "title": "EchoVault",
    "author": "Joshua Paylaga (Deployer), Dave Dueñas",
    "category": "Stealth",
    "description": "Sneak through pitch-black, procedurally generated security vaults using sonar. Each ping reveals the walls around you but also alerts the guards, so time your pings, drop decoys and cloak to reach the exit. Shards from each cleared vault buy gadgets and perks.",
    "src": "/games/echovault/index.html",
    "external": false
  },
  {
    "slug": "glassbalance",
    "title": "GlassBalance",
    "author": "Joshua Paylaga (Deployer), Dave Dueñas",
    "category": "Simulation",
    "description": "Shape molten glass on a spinning blowpipe to match a commissioned silhouette. Hold the torch to soften and inflate the glass, hold the chill jet to lock curves, and swipe to keep the pipe spinning so it doesn't sag. Chill it while it's too hot and it shatters.",
    "src": "/games/glassbalance/index.html",
    "external": false
  },
  {
    "slug": "magniflick",
    "title": "MagniFlick",
    "author": "Joshua Paylaga (Deployer), Dave Dueñas",
    "category": "Arcade",
    "description": "Pull back and flick a magnetic puck around an arena to smash every core. Flip its polarity mid-flight to pull toward or push away from magnets, slow time to aim, and clear each stage before you run out of flicks. Earn up to three stars on each of 16 Classic stages, or see how many generated waves you survive in Endless mode.",
    "src": "/games/magniflick/index.html",
    "external": false
  },
  {
    "slug": "draw-a-bridge",
    "title": "Draw-a-Bridge",
    "author": "kvillafranca",
    "category": "Physics Puzzle",
    "description": "Drag to draw lines that become solid ramps and bridges, then press Play and watch a toy car drive across to the flag. From level 7, bees, spiders, ladybugs and spinning saws crash the car, termites chew through your lines mid-run, and moving platforms, wind zones and no-draw zones change how you build. Hold Boost for a nitro burst while the car drives. Use less ink for more stars across 24 levels, and spend earned coins in the Marketplace on car skins, ink colours and bigger nitro tanks. Build with four materials (wood; termite-proof metal; bouncy rubber; slippery, cheap ice) and Line, Arc and Ramp shapes that snap to cliff edges, and use lightbulb hints that reveal a checked, working bridge. 32 levels, with curved hills, tunnels, overhangs and floating islands, and two-road levels where a high road and a low road lead to the same flag.",
    "notes": "Dashed routes show where each hazard moves, and hazards always start from the same spot, so how long your bridge is decides when the car meets them. Every level has been checked as solvable by a headless solver, which also set the star thresholds.",
    "src": "/games/draw-a-bridge/index.html",
    "external": false
  },
  {
    "slug": "live-wire",
    "title": "Live Wire",
    "author": "kvillafranca",
    "category": "Sort Puzzle",
    "description": "A whole apartment block is in a brownout. Drag plugs between terminal rows until each tenant's row holds four plugs of their colour, before their patience runs out. Damaged wires must be repaired first, each with its own hands-on tool action: wrap tape over bare spots, crank pliers to twist strands, snip out burnt sections, crimp sleeves and more. Fill a row with a damaged wire still in it and the breaker trips.",
    "notes": "A new repair tool unlocks every 3 blocks (Tape, Pliers, Hands, Cutters, Crimper, Heat gun, Strippers, Iron, Breaker), each with an intro card, so players learn them one at a time. Wires need a single fix until Block 10, then repairs grow into random multi-step procedures (strip, twist, solder, seal, kill a live line). Hint highlights the next move and Skip has the crew do it; crew upgrades buy more of each, and finishing a block with no help doubles the coins.",
    "src": "/games/live-wire/index.html",
    "external": false
  },
  {
    "slug": "brain-twist",
    "title": "Brain Twist",
    "author": "kvillafranca",
    "category": "Puzzle",
    "description": "A tricky brain-teaser in the style of Brain Test, with Easy, Medium and Hard modes of 100 levels each, from deliberately silly to properly sneaky, where the obvious answer is usually wrong: drag the word GREEN out of the question onto a traffic light, shove a doormat aside to find a key, sink the sun so a baby can sleep, or spot the fifth star hiding in the level title. Tap, drag and type to outsmart each riddle.",
    "notes": "Levels 1-30 of each mode are hand-made; 31-100 mix around 70 hand-written riddles with seeded puzzle templates (odd one out, counting, sequences, maths, clocks, colour-word traps and more) that get harder as levels rise and stay the same every play. Dev mode (the Dev mode switch at the top of the home screen, or open the page with #dev) unlocks every level, makes hints and skips free and adds Prev / Hint / Solution / Solve / Next buttons; Solution gives the exact steps and answer for every level, with Show me highlighting the target on tap puzzles. Lightbulb economy: start with 5 and every solved level pays 1 back. Hints and skips cost 0/1, 1/2 and 2/3 lightbulbs in Easy, Medium and Hard, and Easy offers a free hint automatically after two wrong answers. Puzzles mix tap traps, draggable objects, draggable question words, number-pad riddles and multiple choice, with a short explanation of the trick after each solve. Synthesised sound effects with a mute toggle, and a layout that fits phones in portrait and landscape without scrolling. Progress is saved in the browser.",
    "src": "/games/brain-twist/index.html",
    "external": false
  },
  {
    "slug": "crownwood-campaign",
    "title": "Crownwood Campaign",
    "author": "Anthony Castor",
    "showAuthorCredit": true,
    "hideStudioBranding": true,
    "category": "Strategy",
    "description": "Build and defend an endless woodland frontier: recruit and upgrade your army, survive defenses, defeat capture bosses and expand a connected world. The separate thirty-mission story remains available.",
    "notes": "Authored TypeScript endless connected frontier with persistent camp, army and structures, repeated defense/capture-boss encounters, procedural map expansion, timed enemy arrivals and restored locomotion/attack playback. A clearly marked temporary late-game preview is available for review. Separate legacy story, local IndexedDB saves and offline challenges are retained. Ads, purchases and Remove Ads are clearly labelled local simulations with no charge or live game service. Original generated runtime worlds, cast, equipment, HUD and audio replace converted reference media; full campaign/quality acceptance remains open. Client ratings/session tracking and actual mission progress events are integrated.",
    "src": "/games/crownwood-campaign/index.html",
    "external": false,
    "progressTracking": "levels",
    "icon": "/icons/crownwood-campaign.svg"
  },
  ...ARKFORGE_GAMES.map(game => ({
    ...game,
    // Imported runtime telemetry is a capability, independent of its byline.
    progressTracking: 'session-only' as const,
    // Temporary review presentation only; keep original provenance in JSON.
    reference: game.hideStudioBranding ? { ...game.reference, modified: game.reference.modified.map(text => text.replaceAll('Arkforge', 'studio')) } : game.reference,
  })),
  ...NEW01_TEST_GAMES.map(game => ({ ...game, progressTracking: 'session-only' as const })),
  {
    "slug": "fusebox",
    "title": "FuseBox",
    "author": "Joshua Paylaga (Deployer), Dave Dueñas",
    "category": "Puzzle",
    "description": "Keep the city lit by balancing power across its districts. Snip cables, flip switches and drag jumpers between pins before the grid overheats. Clear 30 missions and take on endless grids or race the clock in the Daily Blitz.",
    "src": "/games/fusebox/index.html",
    "external": false
  },
  {
    "slug": "vanguardduel",
    "title": "Vanguard Duel",
    "author": "Joshua Paylaga (Deployer), Dave Dueñas",
    "category": "Strategy",
    "description": "Build a four-card deck for each hero and share energy across your squad. Drag cards onto your heroes to queue shields, combos and class counters, then watch both sides clash in speed order. Earn loot and XP and beat each chapter's boss to open the next.",
    "src": "/games/vanguardduel/index.html",
    "external": false
  },
  {
    "slug": "pasada",
    "title": "Pasada",
    "author": "jameroluke",
    "category": "Simulation",
    "description": "Drive a jeepney through traffic, pick up passengers and count out their change. Drop off at least three riders and reach the terminal to unlock the next route.",
    "src": "/games/pasada/index.html",
    "icon": "/games/pasada/assets/pasada.svg",
    "external": false
  },
  {
    "slug": "petdefense",
    "title": "Pet Defense",
    "author": "wnoveno",
    "category": "Strategy",
    "description": "Cats and dogs team up to defend the food bowl from rodents, reptiles and insects. Place pets to build dog packs, lone-hunter cats and odd-couple combos, pick 2 of 3 upgrade paths per pet, and counter each wave's traits.",
    "notes": "First playable build of the Paws vs Pests design: Backyard map, 10 pets, 18 pests and 3 bosses on Easy, Medium and Hard. Art generated locally with ComfyUI (SDXL).",
    "src": "/games/petdefense/index.html",
    "icon": "/games/petdefense/assets/pet-tabby.png",
    "external": false
  },
  {
    "slug": "horse-rush",
    "title": "Horse Rush",
    "author": "mikerenevo",
    "category": "Racing",
    "description": "Race your horse against seven rivals in a side-view sprint. Tap to stop the meter in the green zone for speed boosts, earn coins, and customize your horse and jockey.",
    "notes": "Portrait only.",
    "src": "/games/horse-rush/index.html",
    "external": false,
    "progressTracking": "session-only"
  },
  {
    "slug": "mecha-pirate",
    "title": "Mecha Pirate",
    "author": "wnoveno",
    "category": "Action",
    "description": "Fly an 18-metre pirate mech against Gravemaw, an 800-metre titan wading through an island city at sunset. Shoot out its wardstones, grapple on and cut the core before the ward returns. Three rounds, and a new city every time you load it.",
    "notes": "Desktop only: mouse and keyboard, or a gamepad. God mode for testing is on the title and pause screens, or press G.",
    "src": "/games/mecha-pirate/index.html",
    "external": false
  },
];

/** URL of a game's own site on GitHub Pages (repo Sinbad-Studios/ss-<slug>). */
export const pagesBase = (slug: string) => `${GAMES_ORIGIN}/ss-${slug}/`;

/** Point a game's /games/<slug>/ src and in-folder icon at its Pages site; leave everything else as is. */
function resolveSrc(game: Game): Game {
  const local = `/games/${game.slug}/`;
  const move = (path: string) => (path.startsWith(local) ? pagesBase(game.slug) + path.slice(local.length) : path);
  return { ...game, src: move(game.src), icon: game.icon && move(game.icon) };
}

export const GAMES: Game[] = CATALOG.map(resolveSrc);

export const gameBySlug = (slug: string) => GAMES.find((g) => g.slug === slug);
