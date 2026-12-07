import ARKFORGE_GAMES from './arkforge-games.json';
import type { GameReference } from './game-reference';
// The prototype catalog. Status (testing / preapproved / approved / shelved) lives in the
// database; everything shown on the list page lives here.
export type Game = {
  slug: string;
  title: string;
  author: string;
  category: string;
  description: string;
  notes?: string;
  /** Page loaded in the play frame. Local games live in public/games/<slug>/. */
  src: string;
  /** Hosted elsewhere: we can track time played but not levels. */
  external: boolean;
  /** Original reference identity and documented modification scope, when reviewed. */
  reference?: GameReference;
};

export const GAMES: Game[] = [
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
    "description": "A 2D fishing action game built in Unity. Guide your grapple through the water, reel in your catch, and shoot airborne fish to earn coins for upgrades.",
    "src": "https://jameroluke.github.io/Fishapocalypse/",
    "external": true
  },
  {
    "slug": "grimatch",
    "title": "Grimatch",
    "author": "jameroluke",
    "category": "Match-3",
    "description": "A dark fantasy match-3 dungeon crawler built in Unity. Match swords, shields, magic and food to fight enemies and survive. Choose dungeon routes, collect treasure, and manage your lantern energy before time runs out.",
    "src": "https://jameroluke.github.io/Grimatch/",
    "external": true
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
    "description": "Flip one tile or drag through touching tiles of the same type to flip them together. Line up three or more to trigger cascades, earn bombs with bigger matches, and complete level goals before your moves run out.",
    "src": "/games/fliphappens/index.html",
    "external": false
  },
  {
    "slug": "mutiny",
    "title": "Mutiny",
    "author": "jameroluke",
    "category": "Match-3",
    "description": "Slide rows and columns to match tiles, bank abilities to clear obstacles, and collect DNA to mutate as you outrun lab security. Spend credits between runs on permanent upgrades.",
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
  ...ARKFORGE_GAMES,
];

export const gameBySlug = (slug: string) => GAMES.find((g) => g.slug === slug);
