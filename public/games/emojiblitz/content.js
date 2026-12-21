const rows = (s) =>
  s
    .trim()
    .split('\n')
    .map((line) => line.split('|'));
// World, terrain, mechanic, guardian, palette
const worlds = rows(`
🏘️|Smiley Plaza|Dodge marching formations|😈|Imp Lord|432982
🌻|Grin Gardens|Green flowers heal, thorns poison|🌻|Carnivorous King|146855
🌴|Laugh Lagoon|Changing currents|🐙|Kraken|126291
🌲|Wink Woods|Fog and ambushes|🐺|Shadow Wolf|184b39
🏰|Doom Palace|Cursed floor tiles|👹|Duke Ogre|601c67
🏔️|Frosty Heights|Momentum on ice|🥶|Frost Emperor|346999
🌋|Inferno Valley|Lava eruptions|🔥|Magma Titan|84253b
🍭|Candy Carnival|Bouncing invaders|🤡|Baron Clown|922f78
🌃|Neon City|Laser barriers|🤖|Overlord|23307d
⚰️|Haunted Hollow|Limited visibility|💀|Captain Skully|343254
🪐|Cosmic Chaos|Gravity wells|👽|Galaxy Devourer|31236e
👑|Emoji Citadel|Rotating realm hazards|😡|Lady Rage|721940
`);
const guardians = worlds
  .map((w) => w.slice(3, 5))
  .concat(
    rows(`
🎭|Masked Monarch
🐉|Vault Dragon
🌑|Eclipse
`),
  );
const modes = [
  'Campaign',
  'Endless',
  'Boss Rush',
  'Daily',
  'Blitz',
  'Kingdom Defense',
  'Gold Rush',
  'Random Chaos',
  'Hardcore',
  'Infinite Tower',
  'Nightmare',
  'Secret Vault',
  'Seasonal',
];
const objectives = [
  'Survive the invasion',
  'Open the marked cage and survive',
  'Defeat 3 elites and survive',
  'Protect the castle',
  'Defeat the guardian',
];
const heroes = rows(`
😀|Happy|0|+10% damage
😎|Cool|3|Freezing hits
🥳|Party|5|Larger blasts
😇|Angel|13|Regeneration
🤩|Star|0|Critical power
😉|Wink|7|Dodge
🥰|Love|15|Heal every 10 kills
😋|Yum|9|Double healing
🤗|Hug|4|Armor
🤓|Genius|2|Experience boost
🤠|Cowboy|6|Extra shot
🥷|Ninja|16|Automatic escape
🤖|Robot|14|Rapid fire
👽|Alien|12|Gravity pulse
🐲|Dragon|1|Burning trail
🤑|Money|17|More gold
🧚|Pixie|10|Extra attraction
🧛|Vampire|18|Life steal
🧙|Wizard|11|Longer effects
🦸|Super|19|Extra life
`);
const pets = rows(`
🐶|Pup|Fetch gems
😎|Cool|Freeze foes
🥳|Party|Bomb
😇|Angel|Heal
🤩|Star|Star volley
😉|Wink|Boomerang
🥰|Love|Heart pulse
😋|Yum|Poison
🤗|Hug|Shield
🤓|Genius|Lightning
🤠|Cowboy|Crossbow
🥷|Ninja|Shuriken
🤖|Robot|Laser
👽|Alien|Gravity
🐲|Dragon|Fireball
🤑|Money|Collect coins
🧚|Pixie|Bees
🧛|Vampire|Drain
🧙|Wizard|Meteor
👻|Ghost|Spectral lance
`);
// Passives double as permanent skill nodes, in three branches.
const skills = rows(`
💥|Big Bonk|pow|Damage +8%
⚡|Quick Draw|rate|Fire rate +8%
🍀|Lucky Hit|crit|Crit chance +5%
💫|Impact|impact|Crit damage +30%
🔱|Multi Shot|multi|Bonus shot · 50% damage, then 30% each
💢|Blast|area|Area +9%
🏹|Piercing|pierce|Pierce +1 · reduced damage after piercing
🔥|Ember|burn|Burn damage +2
❄️|Chill|ice|Slow hits
🗡️|Execute|execute|Boss damage +8%
❤️|Vitality|vit|Max HP +10 and heal
🛡️|Armor|armor|Reduce incoming damage by 7%
💚|Regen|regen|Heal 0.4 HP/s after 4s without damage
💨|Dodge|dodge|Evade +4%
🔵|Barrier|shield|Regain shield faster
👼|Revival|life|Extra life at half health
🔮|Mirror|reflect|Reflect 15 damage
🦇|Drain|drain|Heal 1 HP every 12 kills
🧊|Fortress|guard|Castle and shield strength
💊|Remedy|heal|Healing +20%
🧲|Gem Magnet|mag|Pickup range +30%
👟|Zoomies|spd|Speed +6%
💰|Greed|greed|Coins +10%
📚|Study|study|XP +15%
🎲|Reroll|roll|Extra reroll
🗝️|Fortune|luck|More loot
⏳|Duration|duration|Effects +20%
🐾|Bond|bond|Faster companions
💎|Prosperity|chest|Chest coins +10
🎯|Focus|focus|Projectile speed +15%
`);
// icon, title, cadence, behavior, recipe, evolved icon and title, description
const weapons = rows(`
⭐|Star Shot|.38|shot|2|🌌|Galaxy Barrage|Seeking stars
🔥|Fireball|.65|blast|0|🌋|Volcanic Eruption|Explosive burning hits
⚡|Chain Lightning|.85|chain|1|⛈️|Thunderstorm|Arcs between enemies
❄️|Ice Shard|.45|ice|20|🥶|Absolute Zero|Freezing bolts
🌀|Spin Blade|.32|orbit|21|🌪️|Blade Tornado|Orbiting blades
💣|Bomb|1.1|bomb|4|🎆|Fireworks Frenzy|Delayed blast
🏹|Crossbow|.6|pierce|7|🎇|Flare Lance|Piercing bolts
🔄|Boomerang|.72|return|6|♾️|Infinity Loop|Returning arc
🌈|Rainbow Beam|.74|beam|5|🌠|Aurora|Sweeping beam
☠️|Poison Cloud|1|cloud|10|🧪|Toxic Apocalypse|Toxic trail
🐝|Angry Bees|.48|seek|6|👑|Queen’s Swarm|Homing swarm
☄️|Meteor Shower|1.2|meteor|3|🌞|Solar Storm|Cluster strikes
🧲|Gravity Orb|1|well|26|🕳️|Black Hole|Pulls enemies in
🛡️|Holy Shield|1|shield|11|🔆|Divine Wall|Pulse and block
🔦|Laser|.42|laser|9|📡|Death Ray|Cuts through lines
💗|Heart Pulse|.83|pulse|12|💞|Heartquake|Radial waves
💠|Shuriken|.55|fan|13|🌸|Sakura Storm|Spinning fan
💰|Coin Toss|.5|coin|22|🏆|Jackpot|Generates coins
🩸|Fangs|.62|fang|17|🦇|Blood Moon|Drains life
🌊|Tidal Wave|.9|wave|18|🔱|Tsunami|Knocks enemies back
🧨|Mine|.9|mine|25|🚀|Rocket Trap|Triggers on contact
🔵|Bubble|.6|bubble|8|🧊|Ice Prison|Traps enemies
🎵|Echo|.88|echo|23|🎺|Symphony|Double pulse
🌵|Briar|.68|thorns|16|🌹|Rose Garden|Piercing circle
🕯️|Lantern|.75|flame|29|🐉|Dragon Breath|Flame cone
`);
const enemies = rows(`
😡|Angry|pursuit
👿|Demon|rush
💀|Brute|tank
🎯|Sniper|shoot
💣|Bomber|explode
👻|Ghost|fade
🛡️|Guardian|block
🦇|Bat|zigzag
🐍|Snake|weave
🧙|Mage|summon
🕷️|Spider|web
🧟|Zombie|revive
🧲|Magnet|pull
🎎|Doll|split
➕|Medic|heal
🐂|Bull|charge
🥷|Assassin|jump
🗿|Sentinel|shock
🐌|Slime|trail
🐝|Hornet|rush
👁️|Watcher|shoot
🦀|Crab|block
🦂|Scorpion|web
🐊|Croc|charge
🐡|Puffer|explode
🦉|Owl|weave
👾|Glitch|jump
🎃|Pumpkin|summon
🐙|Jelly|shock
🧞|Djinn|pull
🦠|Germ|split
🧊|Golem|tank
🌫️|Mist|fade
🦎|Lizard|revive
🧿|Oracle|heal
`);
const buildings = rows(`
🏰|Castle|Open the next world
🏠|Houses|More residents outdoors and +8 HP
🏦|Bank|Offline income +25%
⚒️|Blacksmith|Weapon damage +10%
🏥|Hospital|Healing +20%
📚|Library|One extra reroll
🏋️|Training ground|Mastery XP +25%
🐾|Sanctuary|Faster companions
🛒|Market|Discount field merchants
🎡|Carnival|Extra seasonal rewards
🏆|Museum|Bonus coins per trophy
🔮|Magic tower|Earlier evolutions and stronger evolved attacks
`);
const powers = rows(`
🧲|Super Magnet
💥|Screen Nuke
⏱️|Time Freeze
⭐|Invincibility
🔥|Frenzy
💰|Gold Rush
👑|Giant
🎯|Critical Rush
❤️|Health Pack
`);
const objects = rows(`
🎁|Chest
📦|Crate
⛲|Fountain
🗽|Blessing
🗿|Cursed shrine
🔒|Prison
🎰|Slots
🌀|Bonus portal
🛢️|Barrel
🛒|Merchant
`);
const elites = ['🔥', '❄️', '⚡', '🛡️', '💨', '💀'];
const seasons = ['❄️ Snow Festival', '🌸 Blossom Fair', '☀️ Sun Games', '🎃 Harvest Haunt'];
const day = () => Math.floor(Date.now() / 86400000),
  season = () => Math.floor(((new Date().getUTCMonth() + 1) % 12) / 3);

// Some older system emoji fonts draw Ninja as a missing-glyph box.
const ninjaFallback = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.font = '44px "Segoe UI Emoji", sans-serif';
  ctx.fillText('🥷', 6, 47);
  const pixels = ctx.getImageData(0, 0, 64, 64).data;
  for (let i = 0; i < pixels.length; i += 4)
    if (pixels[i + 3] > 160 && Math.abs(pixels[i] - pixels[i + 2]) > 24) return null;
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M49 27L63 13 60 32 62 42 46 36" fill="#9776d3" stroke="#160d31" stroke-width="3"/><circle cx="30" cy="33" r="28" fill="#352750" stroke="#100929" stroke-width="3"/><path d="M4 23Q29 11 56 23V32Q29 22 4 32Z" fill="#ac8ade"/><path d="M8 33Q30 26 52 33L48 45Q31 39 12 45Z" fill="#ffcf73"/><path d="M18 34L23 37M37 37L42 34" stroke="#170b28" stroke-width="4" stroke-linecap="round"/></svg>';
  const image = new Image();
  image.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
  return image;
})();
const portraitIcon = (symbol) =>
  symbol === '🥷' && ninjaFallback
    ? '<img class="ninja" alt="Ninja" src="' + ninjaFallback.src + '">'
    : symbol;
