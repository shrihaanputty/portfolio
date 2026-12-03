// Village Map — the game: maps, sprites, scenes, the dojo game and the Village component's state and handlers.
// js/game-host.js runs it; the view it draws each frame is renderVillage() in js/village-view.js.

// ===== ANALYTICS: GoatCounter events (the script in index.html loads async and may be blocked: then this does nothing) =====
function trackEvent(name) {
  try {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: name, title: name, event: true });
    }
  } catch (e) {}
}
var ENTER_EVENTS = { TL: "enter-experience", TR: "enter-about-me", LX: "enter-hot-takes", BL: "enter-projects", RX: "enter-contact-me", BR: "enter-dojo" };

// ===== VILLAGE: collision map =====
// One character per 24 x 24 px tile of the village (8 x 8 px of the art; 80 across, 45 down): "." = walkable, "#" = blocked.
// Blocked = tree trunks and the lower half of every canopy, each building's footprint (walls, base and the bottom 40% of its roof),
// the train enclosure from its fence line, and the base of the fences, mailboxes, windmills and the signpost.
// To change it: press G in the village, click tiles to flip them, press P to copy the new map, and paste it here.
// Which village art is in use: "new" = the redrawn village (1456 x 819 art, shown at 1920 x 1080), "old" = the previous one.
// Everything for the old village (art, overlay, collision map, depth pieces, door spots, sprite size) is kept below, so
// switching this back to "old" restores it exactly.
var VILLAGE_SET = "new";
// --- previous village (kept as it was) ---
const VILLAGE_MAP_OLD = [
  "################################################################################",
  "################################################################################",
  "################################################################################",
  "################################################################################",
  "################################################################################",
  "################################################################################",
  "################################################################################",
  "################################################################################",
  "###########################################..#.#################################",
  "###########################################.#..#################################",
  "#########################....##############.#..#################################",
  "#########################....##############......#...#...#...#.#################",
  "#########################....###############...................#################",
  "#########################...################.......###########.#################",
  "#########################...###############........###########.#################",
  "#########################..........................###########.#################",
  "########################...........................###########.#################",
  "########.#.###########.............................###########.#################",
  "########...#########..............................############.#################",
  "########...#########..............................#............#################",
  "#######....#########......#...................................##.###############",
  "#######....########...........................................#..###############",
  "#######..........................................................###############",
  "#######..........................................................###############",
  "#######..........................................................###############",
  "#######..........................................................###############",
  "#######..........................................................###############",
  "#######..........................................................###############",
  "#######..........................................................###############",
  "#######............#########.....................................###############",
  "############################..............................######################",
  "############################..............................######################",
  "############################.............#########........######################",
  "############################.............#########..................#########...",
  "####################.....................#########..................#########...",
  "###################.....................##########..................#########...",
  "############.............................#########..................#########...",
  "############......................................##............................",
  "############....................................................................",
  "############....................................................................",
  "############....................................................................",
  "############....................................................................",
  "############################....................................................",
  "############################....................................................",
  "############################...................................................."
];
// --- redrawn village: built from the new art (24 px tiles = about 18 px of the 1456-wide image) ---
const VILLAGE_MAP_NEW = [
  "################################################################################",
  "################################################################################",
  "################################################################################",
  "##############################.##....###########################################",
  "##############################.........#########################################",
  "#############################...........########################################",
  "#############################...........################.#######################",
  "###########################.###############.###########....#####################",
  "###########################################.##.######.......####################",
  "##############################################.####...........##################",
  "##############################################..###............#################",
  "#########################....###############.....#.............#################",
  "#########################...######################............##################",
  "############......#######..#######################.#############################",
  "###########.........######.#######################.#############################",
  "###########.........######.................#######.#############################",
  "##########################.................####################.################",
  "########.###########.##....................#####################################",
  "########..##########.......................#####################################",
  "########..##########.............................####.......#.#.################",
  "########..##########......#..................................###.###############",
  "########....#######..........................................###.###############",
  "########.........................................................###############",
  "########.........................................................###############",
  "########.........................................................###############",
  "########.........................................................###############",
  "########.........................................................###############",
  "########..........#............................................#.###############",
  "########..........###########..................................#.###############",
  "########.#...#...############...............................#..###.#........####",
  "###########.###.#############.............................##########.........###",
  "#############################...........############......##########.........###",
  "#############################...........############.......##..##..##########..#",
  "#############################..........#############...............##########...",
  "####################..................##############...............##########...",
  "###############.###...................##############...............##########...",
  "####################..................##############...............##########...",
  "####################....................##.......###............................",
  "####################............................................................",
  "####################............................................................",
  "####################............................................................",
  "####################............................................................",
  "###############.###.###.###.....................................................",
  "###############################.###.###.###.###.###.###.###.###.###.###.###.###.",
  "################################################################################"
];
const VILLAGE_MAP = VILLAGE_SET === "new" ? VILLAGE_MAP_NEW : VILLAGE_MAP_OLD;
// ===== VILLAGE: the dirt path =====
// "=" = dirt path, "." = anything else (grass, or blocked: see VILLAGE_MAP). Same 24 px tiles as VILLAGE_MAP_NEW, read from the
// village art. Clicking a building walks him along the path, onto grass only where he has to (see walkTo).
const VILLAGE_DIRT_NEW = [
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "................................................................................",
  "...............................============.....................................",
  "...............................============.....................................",
  "...............................============.....................................",
  "...............................============..........====.......................",
  "..............................=============.........======......................",
  "...........====================================================.................",
  "...........====================================================.................",
  "...........==========......====================================.................",
  "...........========.........===================================.................",
  "...............................=============================.=..................",
  "...............................===========.......=========......................",
  "...............................==========..........======.......................",
  "...............................====.................=====.......................",
  "...............................===...................====.......................",
  "...............................====..................====.......................",
  "...............................====..................====.......................",
  "...............................====..................====.......................",
  ".....................====......====..................====.......................",
  ".....................=====....====...................====.......................",
  ".....................==============..................====.......................",
  ".....................==============........====......===========================",
  "..............................======......======....============================",
  "...............................=================================================",
  "...............................=================================================",
  "................................................................................",
  "................................................................................",
  "................................................................................"
];
const VILLAGE_DIRT = VILLAGE_SET === "new" ? VILLAGE_DIRT_NEW : null;
var GRASS_COST = 5;   // a building walk treats each grass tile like 6 dirt tiles, so it stays on the path unless there's no other way
// ===== VILLAGE: depth layering =====
// The parts he can walk BEHIND: roof tops, upper canopies, mailbox tops. x, y, w, h = the rectangle cut from the village art
// (artboard px); base = the object's base line. While his feet are above the base line, that piece is drawn over him and the dog.
// In debug mode (G) the rectangles are outlined in blue and each base line is drawn.
// The pieces come from a prepared copy of the art that keeps only the roofs, leaves and mailboxes (no grass or sand around them),
// so moving an edge or a base line just works. For a brand-new piece somewhere else, add whole: true and the full rectangle is redrawn.
const VILLAGE_FRONT_OLD = [
  { name: "HOT TAKES roof", x: 256, y: 301, w: 219, h: 164, base: 517 },
  { name: "EXPERIENCE roof", x: 694, y: 79, w: 274, h: 179, base: 357 },
  { name: "ABOUT ME roof", x: 1221, y: 145, w: 276, h: 285, base: 462 },
  { name: "DOJO roof (left)", x: 457, y: 588, w: 220, h: 165, base: 805 },
  { name: "PROJECTS roof (middle)", x: 984, y: 664, w: 221, h: 164, base: 877 },
  { name: "CONTACT ME roof", x: 1621, y: 668, w: 220, h: 164, base: 885 },
  { name: "mailbox (Experience)", x: 663, y: 283, w: 43, h: 76, base: 359 },
  { name: "mailbox (About Me)", x: 1194, y: 393, w: 41, h: 77, base: 470 },
  { name: "mailbox (Dojo)", x: 955, y: 799, w: 41, h: 76, base: 875 },
  { name: "trees left of Contact Me", x: 1383, y: 645, w: 210, h: 141, base: 795 },
  { name: "trees left of Projects", x: 168, y: 651, w: 306, h: 141, base: 801 },
  { name: "forest edge right of the flower patch", x: 552, y: 933, w: 114, h: 141, base: 1080 },
  { name: "forest edge below the flower patch", x: 267, y: 945, w: 306, h: 135, base: 1080 },
  { name: "forest edge along the bottom", x: 648, y: 1008, w: 1266, h: 72, base: 1080 }
];
// redrawn village: roofs, windmill tops, mailbox tops and the tree tops he can walk behind (cut from the new art)
const VILLAGE_FRONT_NEW = [
  { name: "HOT TAKES roof", x: 257, y: 301, w: 220, h: 166, base: 517 },
  { name: "EXPERIENCE roof", x: 696, y: 76, w: 274, h: 186, base: 366 },
  { name: "ABOUT ME roof", x: 1220, y: 144, w: 280, h: 288, base: 470 },
  { name: "DOJO roof", x: 456, y: 588, w: 223, h: 172, base: 808 },
  { name: "PROJECTS roof", x: 962, y: 660, w: 272, h: 168, base: 892 },
  { name: "CONTACT ME roof", x: 1620, y: 665, w: 223, h: 173, base: 886 },
  { name: "windmill (Experience)", x: 1024, y: 38, w: 88, h: 188, base: 255 },
  { name: "windmill (About Me)", x: 1452, y: 290, w: 92, h: 194, base: 515 },
  { name: "mailbox (Experience)", x: 664, y: 284, w: 44, h: 48, base: 360 },
  { name: "mailbox (About Me)", x: 1192, y: 392, w: 46, h: 50, base: 470 },
  { name: "mailbox (Projects)", x: 918, y: 802, w: 46, h: 50, base: 880 },
  { name: "tree tops 8-17", x: 168, y: 600, w: 288, h: 270, base: 870 },
  { name: "tree tops 15-16", x: 336, y: 912, w: 96, h: 168, base: 1080 },
  { name: "tree tops 19-27", x: 432, y: 912, w: 264, h: 168, base: 1080 },
  { name: "tree tops 58-62", x: 1368, y: 600, w: 168, h: 168, base: 768 },
  { name: "tree tops 64-64", x: 1512, y: 600, w: 54, h: 192, base: 792 },
  { name: "tree tops 66-66", x: 1560, y: 624, w: 6, h: 144, base: 768 }
];
const VILLAGE_FRONT = VILLAGE_SET === "new" ? VILLAGE_FRONT_NEW : VILLAGE_FRONT_OLD;
// the art and the cut-out overlay for each village (the overlay sits exactly on the art, at the same scale)
var VILLAGE_IMG = { old: { bg: "./assets/b4f10bcf93af109be2af82c5586b3ea8.png", front: "./assets/203fc594900cd78b13b968ca7898844a.png" }, new: { bg: "./assets/8bef4730c1235c256ba33a5b850d3a2f.png", front: "./assets/040024b1818b67c257a3ee804eb37b45.png" } }[VILLAGE_SET];

// ===== INTERIORS: collision maps =====
// Same idea, one map per building (48 px tiles on the 1920 x 1080 scene): "." = walkable floor, "#" = walls, furniture and people.
// To change one: press G inside that building, click tiles to flip them, press P to copy the new map, and paste it here.
// EXPERIENCE (cafe)
const EXPERIENCE_MAP = [
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "####.#####.#####..#.........############",
  "###..#####.####...............##########",
  "####..###.....................##########",
  "####..........................##########",
  "###.#####.###..###............##########",
  "###.#####.###.####............##########",
  "###.......###..###............##########",
  "###.......###...#.............##########",
  "##..####...####...............##########",
  "##.#####..#####....................#####",
  "#..#####..######......................##",
  "#..#####..#####.......................##",
  "#......................................#",
  "#.........................##############",
  "................##....##..##############",
  "########################################",
  "########################################",
  "########################################"
];
// ABOUT ME (house)
const ABOUT_MAP = [
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "###.............#####................###",
  "###.............#####.....###.......####",
  "###.............#####...#.###.#...######",
  "##..............#####...#######..#######",
  "##..............######...#####...#######",
  "##....######....######...#####...#######",
  "##....#######...######...........#######",
  "##....########...#####...........#######",
  "##....########.....................#####",
  "##....######.......................#####",
  "##...............................#######",
  "##..............######.........#########",
  "#...............#######......###########",
  "#...............########.....###########",
  "#...............########.....###########",
  "########################....############",
  "########################################",
  "########################################"
];
// HOT TAKES (shop)
const HOTTAKES_MAP = [
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "###########.................##......####",
  "###########.........................####",
  "###########........#####....####....####",
  "###########........#####....#####...####",
  "###########........#####....#####..#####",
  "###########........#####....#####.######",
  "###########........#####....#####.######",
  "###########.........................####",
  "##.........................########...##",
  "##.........................########...##",
  "###........................########..###",
  "###........................########..###",
  "###............##......##............###",
  "#.............###......###.............#",
  "##################....##################",
  "########################################",
  "########################################"
];
// CONTACT ME (train station)
const CONTACT_MAP = [
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########.....##...........##############",
  "#########...................############",
  "#########...................############",
  "#########...................############",
  "##...####...................############",
  "##..###########.............############",
  "##..###########.............############",
  "##...##########.............############",
  "#.....................................##",
  "#..############...................######",
  "#..############...................######",
  "#...##########.##......##.........######",
  "#..............##.....###.........######",
  "########################################",
  "########################################"
];
// DOJO
const DOJO_MAP = [
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "######.......##############.......######",
  "######.......##############.......######",
  "#####........##############.........####",
  "#####...##...##############...##..######",
  "#####...##....................##..######",
  "#####...##....................##..######",
  "#####..............................#####",
  "#####..###....................##...#####",
  "#####..###....................##...#####",
  "#####..###....................##...#####",
  "##.................................#####",
  "##.........#................#.......####",
  "##........##................##.........#",
  "#.........##................##.........#",
  "#.........##..###......##...##.........#",
  "#.........###.###......##..###.........#",
  "########################################",
  "########################################"
];

// PROJECTS (garage)
const GARAGE_MAP = [
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "########################################",
  "##############..#######..##.#####....###",
  "###...########...#####......#####....###",
  "###...########...#####......#####...####",
  "#####.########...#####......#####...####",
  "#####.########...#####....#######...####",
  "#####.########...#####....########..####",
  "#####.............####....#########.####",
  "####..###......................####.####",
  "#####.###...........................####",
  "#####.###.....................####..####",
  "#####.###.....................####..####",
  "###########....................###...###",
  "###########..........................###",
  "###########............................#",
  "##############............##############",
  "########################################"
];

// ===== SHRIHAAN'S DOJO: edit the fighters here (stats are out of 5) =====
// special = the name shown when it fires. ai = how the CPU plays this fighter:
//   reaction (ms between decisions, lower is sharper), block (chance to block a hit it sees coming),
//   aggression (how often it attacks when in range), combo (chance to go for punch-punch-kick), chaos (random moves),
//   jump (how often it jumps), duck (chance to duck under a punch it sees coming), low (share of its attacks that are low),
//   cross (chance to jump over you for a cross-up when close).
const FIGHTERS = {
  shrihaan:       { name: "SHRIHAAN",   title: "THE CHALLENGER", power: 3, speed: 4, defence: 3, playerOnly: true, special: "HOT TAKE" },
  master:         { name: "MASTER SHIFU", title: "THE UNDEFEATED", power: 5, speed: 3, defence: 5, special: "ANCIENT PALM",
                    ai: { reaction: 200, block: 0.6, aggression: 0.7, combo: 0.6, jump: 0.25, duck: 0.4, low: 0.35, cross: 0.5 } },                 // hard
  student_yellow: { name: "MONKEY",     title: "THE HYPE MAN",   power: 2, speed: 5, defence: 2, special: "HYPE RUSH",
                    ai: { reaction: 560, block: 0.08, aggression: 0.9, combo: 0.1, jump: 0.08, duck: 0.05, low: 0.1 } },                // easy
  student_red:    { name: "TIGRESS",    title: "THE BLUR",       power: 3, speed: 5, defence: 2, special: "BLUR STRIKE",
                    ai: { reaction: 320, block: 0.25, aggression: 0.8, combo: 0.3, jump: 0.2, duck: 0.2, low: 0.25 } },                // medium, fast
  student_blue:   { name: "CRANE",      title: "THE COOL HEAD",  power: 3, speed: 3, defence: 4, special: "ICE COOL",
                    ai: { reaction: 360, block: 0.6, aggression: 0.4, combo: 0.3, jump: 0.1, duck: 0.35, low: 0.25 } },                 // medium, patient
  student_green:  { name: "MANTIS",     title: "THE WALL",       power: 5, speed: 2, defence: 4, special: "THE WALL",
                    ai: { reaction: 440, block: 0.35, aggression: 0.65, combo: 0.2, jump: 0.06, duck: 0.15, low: 0.3 } },               // medium, slow but heavy
  dog:            { name: "WHISKEY",    title: "THE GOOD BOY",   power: 5, speed: 5, defence: 5, locked: true, special: "ZOOMIES",
                    ai: { reaction: 110, block: 0.85, aggression: 0.8, combo: 0.7, chaos: 0.08, jump: 0.35, duck: 0.6, low: 0.4, cross: 0.6 } }   // the secret boss: harder than Master Shifu
};

// ===== SHRIHAAN'S DOJO: fight tuning (every number for the fight lives here) =====
// The stage is 480 x 270 pixels; distances are in stage pixels, times in milliseconds.
const DOJO_TUNE = {
  hp: 150,                    // health for the match (one round decides it)
  roundTime: 90,              // seconds on the clock
  floorY: 230,                // where the feet stand (about 85% down, on the tatami)
  wallL: 26, wallR: 454,      // how far fighters can walk
  startL: 150, startR: 330,   // starting spots
  walkBase: 44, walkPerSpeed: 12,                  // walk speed in px/s = walkBase + walkPerSpeed x SPEED
  bodyHalf: 13, dogBodyHalf: 9, dogReach: 0.9,     // hitbox half-widths; Whiskey is smaller and reaches less far
  statCurve: 0.6,             // damage = base x (attacker POWER / defender DEFENCE) ^ statCurve. 1 = the full gap; lower evens out lopsided match-ups
  // ms = whole move, hitAt = when it connects, dmg = base damage (before the POWER / DEFENCE factor),
  // knock = knockback, stop = hit-stop freeze, meter = special meter gained, lunge = small step forward
  punch: { ms: 250, hitAt: 90,  reach: 40, dmg: 2.6, knock: 4, stop: 60,  shake: 0, meter: 9,  lunge: 6 },
  kick:  { ms: 400, hitAt: 170, reach: 52, dmg: 4.5, knock: 8, stop: 100, shake: 2, meter: 13, lunge: 0 },
  // jumping: time in the air, how high the feet get at the top (clears a standing head), sideways speed
  jump: { airMs: 600, height: 100, speed: 150 },
  // jump attacks (one per jump): activeMs = how long the attack can connect after it is pressed
  airPunch: { activeMs: 260, reach: 36, dmg: 3,   knock: 5,  stop: 60,  shake: 0, meter: 9 },
  airKick:  { activeMs: 320, reach: 48, dmg: 5,   knock: 9,  stop: 90,  shake: 2, meter: 13 },
  // low attacks (while ducking): a standing block does not stop them; the low kick is a sweep that knocks down
  lowPunch: { ms: 220, hitAt: 80,  reach: 36, dmg: 2.2, knock: 3,  stop: 50,  shake: 0, meter: 7,  lunge: 0 },
  lowKick:  { ms: 450, hitAt: 200, reach: 54, dmg: 5,   knock: 10, stop: 110, shake: 2, meter: 13, lunge: 0 },
  knockdown: { downMs: 600, safeMs: 300 },         // swept: on the floor, then briefly can't be hit while getting up
  // what goes over or under what (heights in stage pixels, measured at the feet of the fighter in the air)
  reachRules: { punchVsAir: 60, kickVsAir: 40, lowVsAir: 8, airVsDuck: 45, airVsAir: 50, fireballVsAir: 45, palmVsAir: 70 },
  blockDamage: 0.15,          // blocked hits do 15%
  blockPush: 5,
  hitstun: 300,
  combo: { gap: 750, mul: 1.5, knock: 20 },        // punch, punch, kick: finisher damage and knockback
  meterMax: 100, meterOnHurt: 5, meterOnBlocked: 3,
  special: {
    freeze: 400, stop: 140, shake: 5,
    fireball: { dmg: 14, speed: 240, knock: 16 },             // Shrihaan: HOT TAKE
    palm:     { dmg: 15, range: 70, knock: 34 },              // Master Shifu: ANCIENT PALM
    rush:     { dmg: 4.5, speed: 280, hits: 3, knock: 3 },      // Monkey: HYPE RUSH (damage per punch)
    blur:     { dmg: 14, knock: 22 },                         // Tigress: BLUR STRIKE
    counter:  { dmg: 16, ms: 1000, knock: 30 },               // Crane: ICE COOL
    stomp:    { dmg: 13, range: 150, knock: 40 },             // Mantis: THE WALL
    zoomies:  { dmg: 5, speed: 460, passes: 3, knock: 10 }    // Whiskey: ZOOMIES (damage per pass)
  },
  ko: { slow: 0.3, slowMs: 1000, holdMs: 2400 },   // K.O.: 30% speed for 1 second, then the K.O. banner
  controlsMs: 30000           // the controls screen before the first fight of a visit starts the fight by itself after this long
};

// ===== SHRIHAAN'S HOT TAKES: edit the takes here =====
// spice 1-2 = Mild, 3-4 = Spicy, 5 = Scorching. face: smug | shrug | serious | shocked
const HOT_TAKES = [
  { id: 1,  category: "ADS",       spice: 2, face: "smug",    text: "TV advertisements peaked in the 2000s." },
  { id: 2,  category: "BRANDING",  spice: 4, face: "serious", text: "Every brand rebrand since 2015 made the logo worse." },
  { id: 3,  category: "NOSTALGIA", spice: 3, face: "serious", text: "The lack of Cartoon Network and Pogo is ruining the newer generations." },
  { id: 4,  category: "LIFE",      spice: 2, face: "shrug",   text: "The last time you were truly not stressed was your school summer vacations." },
  { id: 5,  category: "DRINKS",    spice: 4, face: "smug",    text: "Coke Zero is the superior Coke." },
  { id: 6,  category: "DRINKS",    spice: 4, face: "smug",    text: "Watered-down soda in movie theatres is underrated." },
  { id: 7,  category: "FOOD",      spice: 5, face: "shocked", text: "Making good Maggi is a skill most people don't have." },
  { id: 8,  category: "FOOD",      spice: 3, face: "smug",    text: "Cheese and truffle make most foods better." },
  { id: 9,  category: "FOOD",      spice: 3, face: "smug",    text: "Chupa Chups is the best sour candy in India." },
  { id: 10, category: "LIFESTYLE", spice: 3, face: "smug",    text: "Board games night beats clubbing." },
  { id: 11, category: "LIFESTYLE", spice: 4, face: "shrug",   text: "Making your bed is pointless, unless you have guests." },
  { id: 12, category: "TECH",      spice: 2, face: "serious", text: "Voice notes should be illegal." },
  { id: 13, category: "PEOPLE",    spice: 4, face: "serious", text: "People should just stay silent instead of forcing small talk." },
  { id: 14, category: "LANGUAGE",  spice: 2, face: "smug",    text: "Hinglish is more expressive than English or Hindi alone." },
  { id: 15, category: "TECH",      spice: 5, face: "shocked", text: "People who prefer wired earphones are just performative." },
  { id: 16, category: "FASHION",   spice: 4, face: "smug",    text: "Crocs are amazing and the hate is completely unnecessary." },
  { id: 17, category: "PEOPLE",    spice: 3, face: "shrug",   text: "If you don't know what to get someone, it should be acceptable to just give cash." },
  { id: 18, category: "LIFE",      spice: 2, face: "shrug",   text: "Sunday evening is worse than Monday morning." },
  { id: 19, category: "LIFE",      spice: 3, face: "smug",    text: "Winter is the best season, and it's not close." },
  { id: 20, category: "TRAVEL",    spice: 2, face: "serious", text: "Goa is better than Pondicherry in every aspect." },
  { id: 21, category: "BANGALORE", spice: 2, face: "shrug",   text: "Bangalore's metro will be finished right when we stop commuting." },
  { id: 22, category: "SPORTS",    spice: 5, face: "shocked", text: "Pickleball is a useless sport." },
  { id: 23, category: "BOOKS",     spice: 2, face: "serious", text: "Most self-help books are one blog post stretched to 300 pages." }
];
const FINAL_TAKE = { final: true, face: "smug", text: "" };   // the last card of a pack: the DISAGREE score (see SCORE_LINES)

// ===== DISAGREE: the score on the last card, and what the conductor at Contact Me says about it =====
// The line under "YOU DISAGREED WITH X / Y" (by how many takes were disagreed with this visit).
function scoreLine(n) {
  if (n <= 0) return "Wow. We're basically the same person.";
  if (n <= 2) return "Mostly on the same page. Mostly.";
  if (n <= 4) return "Okay, we have things to discuss.";
  return "Oh, we definitely need to talk.";
}
// The conductor's greeting, only when you come from the last card's "Go to Contact Me" (one line at a time).
function argueLines(n) {
  if (!n) return ["Agreed with everything? Say hi anyway."];
  return ["You seem to have disagreed with " + n + " of my hot takes.", "Reach out on LinkedIn or email, and let's argue it out."];
}
var ARGUE_KEY = "shrihaan-hot-takes-note";   // sessionStorage: the one-time note from Hot Takes to Contact Me

// ===== LOADING SCREEN: edit the lines here (one is picked at random per stage) =====
const LOADER_LINES = {
  serious: ["Loading the village...", "Sweeping the paths...", "Waking up the dog..."],
  shrug:   ["Still faster than the Bangalore metro.", "Making Maggi. Properly.", "Untangling the voice notes..."],
  smug:    ["Pouring a Coke Zero...", "Polishing the Hot Wheels...", "Rearranging my hot takes..."],
  shocked: ["Wait, it's actually loading?!", "Oh no, it's working!", "Almost there. Don't blink."]
};
const LOADER_READY = "Ready. Let's go!";

// Phones and tablets (js/device.js): touch wording, bigger text and buttons. Always false on a laptop/desktop.
var TOUCH_UI = !!(typeof window !== "undefined" && window.DEVICE && window.DEVICE.touch);

// Test keys, off on the live site. true: G opens the collision overlay in a scene, P copies the map, U (in the dojo)
// unlocks Whiskey.
const DEBUG_KEYS = false;

// ===== CONTACT ME: edit your details here =====
const CONTACT = {
  EMAIL: "shrihaanputty@gmail.com",
  LINKEDIN: "https://www.linkedin.com/in/shrihaan-putty-65b975229/",
  RESUME: "./assets/d0880589de46a122c62ebaf4e22c153d.pdf"   // the resume PDF, downloaded by the station's RESUME ticket
};

var HT_IMG = {
  giftClosed: "./assets/853f8dbf5a03b16c1f3f5484ce406f96.png",
  giftLifting: "./assets/18c168d2fc864618bb26b0a5cf536386.png",
  giftOpen: "./assets/bae2eacf01b0b377b34b07ea8e915da1.png",
  back: "./assets/414c771471456e41d49f654665784b04.png",
  mild: "./assets/b7b383c6d680701e5ff49c19734d22ce.png",
  spicy: "./assets/9f67ef622428a539c0ce9eaecbeb1955.png",
  scorching: "./assets/51cedb16c3b713f8ec8968a5af97f68e.png",
  chilliFull: "./assets/51b5e560b77d3d782993cf6e9b29a910.png",
  chilliEmpty: "./assets/55cf2b166a67a2bc7b98745376e45b68.png",
  smug: "./assets/9245b041a190ac9e3d116703f725cf31.png",
  shrug: "./assets/7db56f1b70dbeb4ccd2c78b44ced10fe.png",
  serious: "./assets/48d099f454801f1c716a8dbc92e5e3f3.png",
  shocked: "./assets/7a7a85597c116fbe5a5272d9bfe97580.png"
};
function rarityOf(spice) { return spice >= 5 ? "scorching" : (spice >= 3 ? "spicy" : "mild"); }
// A fair random whole number from 0 to n-1 (crypto when the browser has it).
function randInt(n) {
  try {
    var c = window.crypto, buf = new Uint32Array(1), lim = Math.floor(4294967296 / n) * n;
    if (c && c.getRandomValues) { do { c.getRandomValues(buf); } while (buf[0] >= lim); return buf[0] % n; }
  } catch (e) {}
  return Math.floor(Math.random() * n);
}
function shuffle(arr) {   // Fisher-Yates
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = randInt(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
// The shuffle-bag: no take comes back until every take has been dealt once this session (bag.cycle = ids dealt
// this round). A take counts as seen as soon as it's dealt. Slots 1-4: Mild or Spicy. Slot 5, the rare slot: 40%
// Scorching, else Spicy. If that kind has run out this round, any unseen take. If the round runs out mid-pack, a new
// round starts and fills the rest, never repeating a take within the pack. The pack is dealt in a shuffled order.
var HT_BAG_KEY = "shrihaan-hot-takes-v2";   // sessionStorage: { cycle: [ids], collected: [ids], banner: bool }
function drawPack(bag) {
  var picked = {}, pack = [];
  function unseen() { return HOT_TAKES.filter(function (t) { return !bag.cycle[t.id] && !picked[t.id]; }); }
  function take(prefs) {
    var pool = unseen();
    if (!pool.length) { bag.cycle = {}; pool = unseen(); }   // every take dealt: a fresh round
    for (var k = 0; k < prefs.length; k++) {
      var from = pool.filter(prefs[k]);
      if (from.length) {
        var t = from[randInt(from.length)];
        picked[t.id] = true; bag.cycle[t.id] = true; bag.collected[t.id] = true;
        return t;
      }
    }
  }
  function mildSpicy(t) { return t.spice <= 4; }
  function spicy(t) { return t.spice === 3 || t.spice === 4; }
  function scorching(t) { return t.spice >= 5; }
  function any() { return true; }
  for (var i = 0; i < 4; i++) pack.push(take([mildSpicy, any]));
  pack.push(take(randInt(100) < 40 ? [scorching, spicy, any] : [spicy, any]));
  return shuffle(pack);
}
function htBagLoad() {
  var bag = { cycle: {}, collected: {}, banner: false };
  try {
    var raw = JSON.parse(window.sessionStorage.getItem(HT_BAG_KEY) || "null");
    if (raw) {
      var ok = {}; HOT_TAKES.forEach(function (t) { ok[t.id] = true; });
      (raw.cycle || []).forEach(function (id) { if (ok[id]) bag.cycle[id] = true; });
      (raw.collected || []).forEach(function (id) { if (ok[id]) bag.collected[id] = true; });
      bag.banner = !!raw.banner;
    }
  } catch (e) {}
  return bag;
}
function htBagSave(bag) {
  var ids = function (o) { return Object.keys(o).map(Number); };
  try { window.sessionStorage.setItem(HT_BAG_KEY, JSON.stringify({ cycle: ids(bag.cycle), collected: ids(bag.collected), banner: bag.banner })); } catch (e) {}
}
function takeFontSize(text) {
  var n = text.length;
  if (n <= 32) return 50;
  if (n <= 48) return 45;
  if (n <= 62) return 41;
  return 37;
}

// Map coordinates (original 493x397 art) -> screen pixels on the 1920x1080 scene.
var S = 3;
var OX = 70;
var OY = -12;
function sx(x) { return (x + OX) * S; }
function sy(y) { return (y + OY) * S; }

// zone = the door mat: walkable tiles just in front of the door, as zoneTiles(first column, first row, last column, last row). Stepping on it enters the building.
function zoneTiles(c0, r0, c1, r1) { var out = []; for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) out.push([c, r]); return out; }
// step = where he steps into the door (artboard px), top = the top of the door (the arrow bobs above it).
var DOORS = {
  TL: { zone: zoneTiles(31, 15, 33, 16), step: { x: 780, y: 372 }, top: 317, page: "EXPERIENCE", bg: "./assets/4a5dd1abec8ca0723a08d172775da911.png", bgAlt: "Top-down pixel art cafe interior with checkered floor, wooden tables, food display counter, kitchen and potted plants", x: 191, y: 152, label: "Visit Experience", hotspot: { x: 160, y: 38, w: 112, h: 94 }, path: { x: 191, y: 168 }, restSide: 1, restAngle: Math.PI },
  TR: { zone: zoneTiles(53, 19, 55, 20), step: { x: 1311, y: 453 }, top: 407, page: "ABOUT ME", bg: "./assets/7cf79b9d86f054c85edbf5c7db9594fb.png", bgAlt: "Top-down pixel art house interior with kitchen, dining table, living room with green sofa and TV, entryway and stairs", x: 367, y: 163, label: "Visit About Me", hotspot: { x: 336, y: 60, w: 96, h: 104 }, path: { x: 367, y: 198 }, restAngle: Math.PI },
  BL: { zone: zoneTiles(43, 37, 45, 38), step: { x: 1070, y: 836 }, top: 822, page: "PROJECTS", bg: "./assets/bbf39ccf0a8fc12d813b2653f197c360.png", bgAlt: "Top-down pixel art garage with three cars, a car lift, tool chests, a workbench, a tyre rack, shelves, a mechanic holding a clipboard and two mechanics working on cars", x: 280, y: 290, label: "Visit Projects", hotspot: { x: 258, y: 232, w: 74, h: 60 }, path: { x: 280, y: 334 }, restAngle: Math.PI },   // middle building (teal roof)
  BR: { zone: zoneTiles(21, 34, 23, 35), step: { x: 543, y: 786 }, top: 758, page: "SHRIHAAN'S DOJO", title: "DOJO", bg: "./assets/ee6765a3fe7a9ca59e6d51b04d2522c7.png", bgAlt: "Top-down pixel art martial arts dojo with a green tatami mat, a grey-haired master on a raised stage between two trophies, four students in white uniforms and a red doormat", x: 100, y: 274, label: "Visit Shrihaan's Dojo", hotspot: { x: 82, y: 207, w: 75, h: 68 }, path: { x: 100, y: 310 }, restSide: 1, restAngle: 0 },   // left building (dark blue roof)
  // Notice board (signpost) between the houses: character stops in front of it, no hiding.
  SG: { x: 142, y: 195, label: "Read the fine print", hotspot: { x: 126, y: 160, w: 32, h: 34 }, path: { x: 142, y: 195 }, restAngle: Math.PI, notice: true },
  // Two new houses (labels to come): red roof top-left, purple roof bottom-right under the lake.
  LX: { zone: zoneTiles(13, 22, 14, 23), step: { x: 343, y: 494 }, top: 464, page: "SHRIHAAN'S HOT TAKES", title: "HOT TAKES", bg: "./assets/0b6a70a37817321368d2f21869e02fcb.png", bgAlt: "Top-down pixel art shop interior with blue checkered floor, shelves of collectible boxes, glass display cases, a service counter and a seating area", x: 43, y: 176, label: "Visit Shrihaan's Hot Takes", hotspot: { x: 15, y: 111, w: 75, h: 75 }, path: { x: 43, y: 198 }, restAngle: 0 },
  RX: { zone: zoneTiles(70, 37, 71, 38), step: { x: 1708, y: 860 }, top: 830, page: "CONTACT ME", bg: "./assets/8b787e9c784e2a5ca0b4273b1efe9ca6.png", bgAlt: "Top-down pixel art train station interior with a platform and tracks, wooden benches, a luggage cart, a ticket booth with a station attendant and a red doormat", x: 498, y: 298, label: "Visit Contact Me", hotspot: { x: 470, y: 233, w: 75, h: 75 }, path: { x: 498, y: 334 }, restAngle: Math.PI }
};

// Door spots on the redrawn village: door mat tiles, doorstep, door top and the click area of each building.
var DOOR_SPOTS_NEW = {
  TL: { zone: zoneTiles(31, 15, 33, 16), step: { x: 780, y: 360 }, top: 315, hotspot: { x: 163, y: 39, w: 105, h: 95 } },
  TR: { zone: zoneTiles(53, 19, 55, 20), step: { x: 1307, y: 460 }, top: 410, hotspot: { x: 337, y: 61, w: 92, h: 108 } },
  BL: { zone: zoneTiles(42, 37, 44, 38), step: { x: 1047, y: 888 }, top: 820, hotspot: { x: 251, y: 233, w: 90, h: 76 } },
  BR: { zone: zoneTiles(21, 34, 23, 35), step: { x: 541, y: 805 }, top: 752, hotspot: { x: 83, y: 209, w: 73, h: 72 } },
  LX: { zone: zoneTiles(13, 22, 14, 23), step: { x: 342, y: 512 }, top: 460, hotspot: { x: 16, y: 112, w: 73, h: 72 } },
  RX: { zone: zoneTiles(70, 37, 71, 38), step: { x: 1700, y: 884 }, top: 829, hotspot: { x: 471, y: 234, w: 72, h: 73 } }
};
var DOOR_SPOTS_OLD = {};
Object.keys(DOOR_SPOTS_NEW).forEach(function (id) {
  var d = DOORS[id];
  DOOR_SPOTS_OLD[id] = { zone: d.zone, step: d.step, top: d.top, hotspot: d.hotspot };       // kept, for switching back
  if (VILLAGE_SET === "new") Object.keys(DOOR_SPOTS_NEW[id]).forEach(function (k) { d[k] = DOOR_SPOTS_NEW[id][k]; });
});

// ===== Shared free-roam controller: the village and every interior use it, each with its own map =====
// Movement is BLOCK based: he stands in the middle of a tile and steps one tile at a time, up, down, left or right.
// A scene is a grid of square tiles: "." = walkable, "#" = blocked. The character collides with its FEET only
// (a small box at the bottom of the sprite), so it can walk right up to things and overlap their bottom edge.
var ROAM_TILE = 48;                                 // interiors: 48 px tiles on the 1920 artboard
var VILLAGE_TILE = 24;                              // village: 24 px tiles (8 px of the village art), fine enough for trunks and roof lines
var ROAM_FEET = { half: 11, top: 14, bottom: 2 };   // village feet box, 22 x 12 px (just under one tile), measured up from the sprite's bottom centre
var ROAM_KEYS = { w: "up", a: "left", s: "down", d: "right", ArrowUp: "up", ArrowLeft: "left", ArrowDown: "down", ArrowRight: "right" };
var JOY = { size: 192, reach: 54, dead: 16 };          // touch joystick: its size on the artboard, how far the knob travels, dead zone
function makeRoamGrid(rows, tile, feet) {
  var g = { tile: tile, feet: feet || ROAM_FEET, rows: rows.map(function (s) { return s.split(""); }) };
  var mid = (g.feet.top + g.feet.bottom) / 2;        // middle of the feet box, measured up from the sprite's bottom
  g.n = g.rows.length; g.cols = g.rows[0].length;
  g.ok = function (c, r) { return r >= 0 && r < g.n && c >= 0 && c < g.cols && g.rows[r][c] === "."; };
  g.cell = function (x, y) { return { c: Math.floor(x / tile), r: Math.floor(y / tile) }; };            // tile at a point
  g.under = function (p) { return g.cell(p.x, p.y - mid); };                                             // tile under the feet
  g.spot = function (c, r) { return { x: c * tile + tile / 2, y: r * tile + tile / 2 + mid }; };          // stand in the middle of a tile
  g.snap = function (p) { var t = g.under(p); return g.spot(t.c, t.r); };                              // the middle of the tile under p
  g.free = function (x, y, pad) {                                                                      // can the feet box be here?
    pad = pad || 0;
    var x0 = Math.floor((x - g.feet.half - pad) / tile), x1 = Math.floor((x + g.feet.half + pad) / tile);
    var y0 = Math.floor((y - g.feet.top - pad) / tile), y1 = Math.floor((y - g.feet.bottom + pad) / tile);
    for (var r = y0; r <= y1; r++) for (var c = x0; c <= x1; c++) if (!g.ok(c, r)) return false;   // every tile the box touches
    return true;
  };
  g.text = function (name) { return "const " + name + " = [\n" + g.rows.map(function (r) { return '  "' + r.join("") + '"'; }).join(",\n") + "\n];"; };
  return g;
}
// A* over the tiles: up, down, left and right only. A small cost for each turn keeps routes in long straight lines.
// extra(c, r) adds cost to tiles worth avoiding. Returns the tiles to step through (not the start), or null.
function roamPath(g, from, to, extra) {
  if (!g.ok(to.c, to.r)) return null;
  if (from.c === to.c && from.r === to.r) return [];
  var W = g.cols, heap = [], best = {}, prev = {};
  function push(n) {
    heap.push(n);
    for (var i = heap.length - 1; i > 0;) { var p = (i - 1) >> 1; if (heap[p].f <= heap[i].f) break; var t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; }
  }
  function pop() {
    var top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (var i = 0; ;) {
        var l = 2 * i + 1, r = l + 1, m = i;
        if (l < heap.length && heap[l].f < heap[m].f) m = l;
        if (r < heap.length && heap[r].f < heap[m].f) m = r;
        if (m === i) break;
        var t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m;
      }
    }
    return top;
  }
  var h = function (c, r) { return Math.abs(to.c - c) + Math.abs(to.r - r); };
  var k0 = (from.r * W + from.c) * 5 + 4;                // state = tile + the direction he arrived in (4 = none yet)
  best[k0] = 0;
  push({ k: k0, c: from.c, r: from.r, d: 4, g: 0, f: h(from.c, from.r) });
  while (heap.length) {
    var cur = pop();
    if (cur.g > best[cur.k]) continue;
    if (cur.c === to.c && cur.r === to.r) {
      var out = [], k = cur.k;
      while (k !== k0) { var cell = Math.floor(k / 5); out.unshift({ c: cell % W, r: Math.floor(cell / W) }); k = prev[k]; }
      return out;
    }
    for (var i = 0; i < 4; i++) {
      var s = ROAM_STEPS[i], nc = cur.c + s[0], nr = cur.r + s[1];
      if (!g.ok(nc, nr)) continue;
      var ng = cur.g + 1 + (cur.d !== 4 && cur.d !== i ? 0.35 : 0) + (extra ? extra(nc, nr) : 0);
      var nk = (nr * W + nc) * 5 + i;
      if (best[nk] != null && best[nk] <= ng) continue;
      best[nk] = ng; prev[nk] = cur.k;
      push({ k: nk, c: nc, r: nr, d: i, g: ng, f: ng + h(nc, nr) });
    }
  }
  return null;
}
var ROAM_STEPS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
var ROAM_STEP = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] };
// Click-walk: plan a route from the tile he stands on (or is stepping into) to the tile at (x, y), and store it in R.path
// as the middle of each tile. avoid(c, r) marks tiles to steer clear of (doormats, interaction zones) unless the click
// itself is on one. cost(c, r), if given, adds to a tile's price (e.g. grass on a walk to a building). Returns false if there
// is no way there.
function roamGo(R, x, y, avoid, cost) {
  var g = R.g, from = g.under(R.tgt || R.pos), to = g.under({ x: x, y: y });
  if (!g.ok(to.c, to.r)) {                              // blocked spot: the closest walkable tile within about 96 px
    var best = null, bd = 1e9, n = Math.max(2, Math.round(96 / g.tile));
    for (var dc = -n; dc <= n; dc++) for (var dr = -n; dr <= n; dr++) {
      if (!g.ok(to.c + dc, to.r + dr)) continue;
      var sp = g.spot(to.c + dc, to.r + dr), dd = (sp.x - x) * (sp.x - x) + (sp.y - y) * (sp.y - y);
      if (dd < bd) { bd = dd; best = { c: to.c + dc, r: to.r + dr }; }
    }
    if (!best) return false;
    to = best;
  }
  var tiles = roamPath(g, from, to, function (c, r) { return (avoid && avoid(c, r) && !(c === to.c && r === to.r) ? 40 : 0) + (cost ? cost(c, r) : 0); });
  if (!tiles) return false;
  R.path = [g.spot(from.c, from.r)].concat(tiles.map(function (t) { return g.spot(t.c, t.r); }));   // starts by lining up on his own tile
  return true;
}
// One frame of BLOCK movement. r = { g, pos, dir, speed, input ({ dir } or null), path (points or null), tgt (point he is stepping to) }.
// He always moves along one axis at a time, from the middle of one tile to the middle of the next: never diagonally.
// A held direction steps tile by tile; a click-walk follows its path. A step that has started always finishes.
// Returns true if he moved.
function roamStep(r, dt) {
  var g = r.g, want = r.input && r.input.dir, x = r.pos.x, y = r.pos.y, d = r.speed * dt, moved = false, guard = 0, axis = null;
  if (want) r.path = null;                              // a key takes over from a click-walk
  while (d > 0.001 && guard++ < 60) {
    if (!r.tgt) {
      if (want) {
        var t = g.under({ x: x, y: y }), home = g.spot(t.c, t.r), s = ROAM_STEP[want];
        r.dir = want;
        if (Math.abs(home.x - x) + Math.abs(home.y - y) > 0.5) r.tgt = home;               // off-centre: line up on this tile first
        else if (g.ok(t.c + s[0], t.r + s[1])) r.tgt = g.spot(t.c + s[0], t.r + s[1]);
        else break;                                                                      // blocked: he just turns to face it
      } else if (r.path && r.path.length) r.tgt = r.path.shift();
      else break;
    }
    var vx = r.tgt.x - x, vy = r.tgt.y - y;
    if (Math.abs(vx) > 0.001) {
      if (axis === "y") break;                          // a turn waits for the next frame, so no frame ever moves him diagonally
      var mx = Math.min(Math.abs(vx), d); x += vx > 0 ? mx : -mx; d -= mx; r.dir = vx > 0 ? "right" : "left"; moved = true; axis = "x";
    } else if (Math.abs(vy) > 0.001) {
      if (axis === "x") break;
      var my = Math.min(Math.abs(vy), d); y += vy > 0 ? my : -my; d -= my; r.dir = vy > 0 ? "down" : "up"; moved = true; axis = "y";
    }
    if (Math.abs(r.tgt.x - x) <= 0.001 && Math.abs(r.tgt.y - y) <= 0.001) { x = r.tgt.x; y = r.tgt.y; r.tgt = null; }
  }
  if (r.path && !r.path.length && !r.tgt) r.path = null;
  r.pos = { x: x, y: y };
  return moved;
}

// The cut-out pieces of the village, ready for the page: where each sits, and which part of the art it shows.
var VILLAGE_FRONT_VIEW = VILLAGE_FRONT.map(function (f) { return { x: f.x, y: f.y, w: f.w, h: f.h, bx: -f.x, by: -f.y, base: Math.round(f.base), cls: f.whole ? "whole" : "", img: f.whole ? VILLAGE_IMG.bg : VILLAGE_IMG.front }; });
// Door mats by tile ("column,row" -> building), and the RESUME signpost (its centre, and how close counts as "at the sign")
var VILLAGE_ZONE = {};
Object.keys(DOORS).forEach(function (id) { (DOORS[id].zone || []).forEach(function (t) { VILLAGE_ZONE[t[0] + "," + t[1]] = id; }); });
var VILLAGE_SIGN = { x: 640, y: 488, reach: 92 };   // on the lawn above the path, left of the crossroads

// One fixed distance between trainer and dog, used while walking AND at rest.
var DOG_GAP = 75;
var VILLAGE_DOG_GAP_OLD = 82;   // village: how far the dog trails behind (sized for the 2.75x sprites)
var VILLAGE_DOG_GAP = VILLAGE_SET === "new" ? 88 : VILLAGE_DOG_GAP_OLD;   // 3x sprites: a little more room
// How fast the dog swings around the trainer when the direction changes (radians / second).
var DOG_TURN_SPEED = 9;


function dirOf(a, b) {
  var dx = b.x - a.x;
  var dy = b.y - a.y;
  if (dx > 0.5) return { x: 1, y: 0 };
  if (dx < -0.5) return { x: -1, y: 0 };
  if (dy > 0.5) return { x: 0, y: 1 };
  if (dy < -0.5) return { x: 0, y: -1 };
  return { x: 0, y: 0 };
}

function behindAngle(dir, fallback) {
  if (!dir || (dir.x === 0 && dir.y === 0)) return fallback;
  return Math.atan2(-dir.y, -dir.x);
}

function angleDiff(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function turnToward(from, to, maxStep) {
  var d = angleDiff(from, to);
  if (Math.abs(d) <= maxStep) return to;
  return from + (d > 0 ? maxStep : -maxStep);
}

// Dog swings to the side behind the walking direction, or to its rest side when stopped.
function dogAngleStep(current, walking, dir, restAngle, dt) {
  var target = walking ? behindAngle(dir, current) : restAngle;
  var angle = turnToward(current, target, DOG_TURN_SPEED * dt);
  return { angle: angle, settled: Math.abs(angleDiff(angle, target)) < 0.001 };
}
function dogPos(pos, angle, gap) {
  var g = gap || DOG_GAP;
  return { x: pos.x + Math.cos(angle) * g, y: pos.y + Math.sin(angle) * g };
}

// ===== Sprite sheet (4 cols x 3 rows each for trainer and dog; pre-scaled, feet at cell bottom) =====
// Rows: 0 = walk down, 1 = sideways (cols 0-1 left, 2-3 right), 2 = walk up.
// Trainer + dog sheet at NATIVE pixels (transparent background, outline drawn in). Rows: char down / side / up, then dog
// down / side / up. Side rows: cols 0-1 walk left, cols 2-3 walk right. Feet on the bottom row of each cell.
var SPRITE = { img: "./assets/a306ccc68fc661974b6e3ae98bd29b6b.png", step: 32, cw: 30, ch: 38, dw: 32, dh: 28, dogY: 114, frameW: 27, frameH: 37 };
// How big to draw them, in artboard pixels per sprite pixel. On screen this becomes the NEAREST WHOLE number of device
// pixels per sprite pixel (never below 1), so the sprite is never resampled: 1x, 2x, 3x ... only.
// Inside, each room sizes him to match that room's people (see SPRITE_SCALE.rooms). Where that isn't a whole number
// (Experience, Hot Takes, the Dojo) his pixels come out slightly uneven (e.g. some 4, some 5 px).
// Village: 2.75x by request (about 102 px tall); the dog matches at 2.75x. Not a whole number, so pixels come out slightly uneven.
// Village: the redrawn art's finest pixel steps are 2 image px = 2.64 artboard px, so the nearest whole number is 3x.
// (The previous village used 2.75x for both; kept in SPRITE_SCALE_OLD_VILLAGE.)
var SPRITE_SCALE_OLD_VILLAGE = { village: 2.75, villageDog: 2.75 };
var SPRITE_SCALE = { village: VILLAGE_SET === "new" ? 3 : 2.75, villageDog: VILLAGE_SET === "new" ? 3 : 2.75, inside: 3, loader: 4,
  // The trainer, per room, matched to the people in that room (his body is 36 sprite px tall): cafe clerk 116 px -> 3.2,
  // mom 111 -> 3, ticket clerk -> 4, Hot Takes shopkeepers ~158 -> 4.4, dojo master ~154 -> 4.25, mechanic ~183 -> 5.
  rooms:   { TL: 3.2, TR: 3, RX: 4, LX: 4.4, BR: 4.25, BL: 5 },
  // The dog, per room, changed by the same ratio as the trainer (was TL 3, LX 3, BR 3 with the trainer at 3.5 / 4 / 4).
  roomDog: { TL: 2.75, TR: 3, RX: 4, LX: 3.3, BR: 3.2, BL: 4 } };
var SPRITE_LIVE = { eff: 1, village: 0, inside: 0, loader: 0 };   // what is being drawn right now (shown in debug mode)
var SPRITE_IMG = null;
function spriteImg() {
  if (!SPRITE_IMG && typeof Image !== "undefined") { SPRITE_IMG = new Image(); SPRITE_IMG.src = SPRITE.img; }
  return SPRITE_IMG;
}
function spriteScaleFor(target, eff) {
  if (Math.round(target) !== target) return target * eff;   // a size asked for as a fraction (e.g. 3.5x) is drawn as asked
  return Math.max(1, Math.round(target * eff));
}
// Draws every .spr-host on the page: exact sheet pixels, whole-number scale, whole device-pixel position.
function spriteRender(comp) {
  if (typeof document === "undefined") return;
  var hosts = document.querySelectorAll(".spr-host");
  if (!hosts.length) return;
  var img = spriteImg();
  if (!img || !img.complete || !img.naturalWidth) return;
  var art = document.querySelector(".game-root"), dpr = window.DEVICE ? DEVICE.dpr() : (window.devicePixelRatio || 1);   // phones: at most 2x
  var ar = art ? art.getBoundingClientRect() : null;
  var eff = ar && ar.width > 0 ? ar.width / 1920 * dpr : dpr;              // device pixels per artboard pixel
  SPRITE_LIVE.eff = eff;
  for (var i = 0; i < hosts.length; i++) {
    var host = hosts[i], info = comp.spriteInfo(host.getAttribute("data-spr"));
    if (!info) continue;
    var s = spriteScaleFor(info.target, eff);
    if (info.who === "char" || info.area === "loader") SPRITE_LIVE[info.area] = s;
    var f = spriteFrame(SPRITE, info.who, info.dir, info.frame, info.moving);
    var W = Math.round(f.w * s), H = Math.round(f.h * s), cv = host.firstChild;
    if (!cv || cv.tagName !== "CANVAS") { host.textContent = ""; cv = document.createElement("canvas"); host.appendChild(cv); cv._sig = ""; }
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv._sig = ""; }
    var sig = f.bx + "," + f.by + "," + s;
    if (cv._sig !== sig) {
      var c = cv.getContext("2d");
      c.imageSmoothingEnabled = false; c.webkitImageSmoothingEnabled = false; c.mozImageSmoothingEnabled = false; c.msImageSmoothingEnabled = false;
      c.clearRect(0, 0, W, H);
      c.drawImage(img, -f.bx, -f.by, f.w, f.h, 0, 0, W, H);
      cv._sig = sig;
    }
    // feet anchor in device pixels -> whole device pixels for the canvas's top-left corner
    var r = host.getBoundingClientRect(), ax = r.left * dpr, ay = r.top * dpr;
    var X = Math.round(ax - W / 2), Y = Math.round(ay) - H;
    var css = [W / eff + "px", H / eff + "px", (X - ax) / eff + "px", (Y - ay) / eff + "px"];
    if (cv._css !== css.join()) {
      cv.style.width = css[0]; cv.style.height = css[1]; cv.style.left = css[2]; cv.style.top = css[3];
      cv._css = css.join();
    }
  }
}
var FRAME_MS = 140;   // same pace as the old 0.28s two-step hop
var ATLAS_V = { step: 72, cw: 66, ch: 90, dw: 72, dh: 63, dogY: 270 };   // village: 1.5x the sprite's native pixels
var ATLAS_H = { step: 96, cw: 88, ch: 120, dw: 96, dh: 84, dogY: 360 };  // inside houses: exactly 2x native
// Dojo walk-up: 2.5x native, sized like the master and students (2x was too small, 3x too big; drawn 1:1, never CSS-scaled)
var ATLAS_DOJO = { step: 120, cw: 110, ch: 150, dw: 96, dh: 84, dogY: 450, img: "./assets/615d40008d51b94c12dd04342fe22015.png" };   // dog at a whole 2x here
function spriteFrame(atlas, who, dir, frame, moving) {
  var row = dir === "down" ? 0 : (dir === "up" ? 2 : 1);
  var cols = dir === "left" ? [0, 1] : (dir === "right" ? [2, 3] : [0, 1, 2, 3]);
  var col = moving ? cols[frame % cols.length] : cols[0];
  var dog = who === "dog";
  var w = dog ? atlas.dw : atlas.cw;
  var h = dog ? atlas.dh : atlas.ch;
  var y0 = dog ? atlas.dogY + row * atlas.dh : row * atlas.ch;
  return { l: -Math.round(w / 2), t: -h, w: w, h: h, bx: -col * atlas.step, by: -y0 };
}
function dirName(d, fallback) {
  if (!d) return fallback;
  if (d.x > 0) return "right";
  if (d.x < 0) return "left";
  if (d.y > 0) return "down";
  if (d.y < 0) return "up";
  return fallback;
}

// ===== Dog follower: walks the trainer's exact breadcrumb trail =====
// The dog only moves while the trainer is farther than the follow gap. If the trainer
// turns back and walks past, the dog waits; any part of the trail that doubles back over
// the dog's own spot is skipped, so it never runs out to the turn point and back.
function makeFollower(pos, seed, dir) {
  return { pos: { x: pos.x, y: pos.y }, queue: seed ? [{ x: seed.x, y: seed.y }] : [], dir: dir || "down", moving: false };
}
function followerRecord(f, p) {
  var q = f.queue;
  var last = q.length ? q[q.length - 1] : f.pos;
  if (Math.abs(last.x - p.x) + Math.abs(last.y - p.y) > 0.5) q.push({ x: p.x, y: p.y });
}
function distE(a, b) {
  var dx = a.x - b.x, dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}
function onSegment(p, a, b) {
  var dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy;
  var t = L ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / L : 0;
  if (t < 0 || t > 1) return false;
  return Math.abs(a.x + t * dx - p.x) + Math.abs(a.y + t * dy - p.y) < 1.2;
}
// Move the dog along a list of cardinal waypoints; returns true when it reached the last one.
function followerWalk(f, pts, maxMove) {
  var budget = maxMove;
  for (var k = 0; k < pts.length && budget > 0.001; k++) {
    var t = pts[k];
    var dx = t.x - f.pos.x, dy = t.y - f.pos.y;
    var L = Math.abs(dx) + Math.abs(dy);
    if (L < 0.001) continue;
    var m = Math.min(budget, L);
    f.pos = { x: f.pos.x + dx * m / L, y: f.pos.y + dy * m / L };
    budget -= m;
    f.moving = true;
    f.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
  }
  var last = pts[pts.length - 1];
  return Math.abs(f.pos.x - last.x) + Math.abs(f.pos.y - last.y) < 0.001;
}
// charIdle: the trainer has stopped. The dog then finishes catching up and walks (left/right
// first, then up/down) to stand beside him, on whichever side it is already closer to.
function followerStep(f, target, gap, maxMove, charIdle) {
  f.moving = false;
  if (charIdle && !f.stayBehind) {   // stayBehind (Dojo): just stop one gap back on the trail
    if (distE(f.pos, target) > gap + 0.5 && !f.restAt) { /* still catching up along the trail */ }
    else {
      if (!f.restAt) { f.restAt = { x: target.x, y: target.y }; f.queue = []; }
      // closer side; if the dog is straight behind him, use the side that is on the dirt path
      var side = Math.abs(f.pos.x - target.x) < 1 ? (f.prefSide || -1) : (f.pos.x < target.x ? -1 : 1);
      var spot = { x: target.x + side * gap, y: target.y };
      followerWalk(f, [{ x: spot.x, y: f.pos.y }, spot], maxMove);
      return;
    }
  } else if (f.restAt) {
    // Trainer set off again: rejoin his trail from the side spot (up/down first, then across).
    var R = f.restAt;
    f.restAt = null;
    f.queue = [{ x: f.pos.x, y: R.y }, { x: R.x, y: R.y }].concat(f.queue);
  }
  if (distE(f.pos, target) <= gap) return;
  var q = f.queue;
  for (var i = q.length - 2; i >= 0; i--) {
    if (onSegment(f.pos, q[i], q[i + 1])) { q.splice(0, i + 1); break; }
  }
  var budget = maxMove, guard = 0;
  while (budget > 0.001 && q.length && guard++ < 1000) {
    var need = distE(f.pos, target) - gap;
    if (need <= 0.001) break;
    var t = q[0];
    var dx = t.x - f.pos.x, dy = t.y - f.pos.y;
    var L = Math.sqrt(dx * dx + dy * dy);
    if (L < 0.001) { q.shift(); continue; }
    var m = Math.min(budget, need, L);
    f.pos = { x: f.pos.x + dx * m / L, y: f.pos.y + dy * m / L };
    budget -= m;
    f.moving = true;
    f.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
    if (m >= L - 0.001) q.shift();
  }
}

// ===== Shared loading screen: asset lists + preload cache =====
var ASSET_VILLAGE_OLD = ["./assets/b4f10bcf93af109be2af82c5586b3ea8.png", "./assets/a306ccc68fc661974b6e3ae98bd29b6b.png", "./assets/203fc594900cd78b13b968ca7898844a.png"];
var ASSET_VILLAGE = [VILLAGE_IMG.bg, "./assets/a306ccc68fc661974b6e3ae98bd29b6b.png", VILLAGE_IMG.front];
var ASSET_HOUSE = ["./assets/a306ccc68fc661974b6e3ae98bd29b6b.png"];
var IMG_CACHE = {};      // url -> Image (kept so the browser keeps it decoded)
var IMG_DONE = {};       // url -> true once loaded (or given up on)
function preloadImage(url, cb) {
  if (IMG_DONE[url]) { cb(); return; }
  var called = false;
  var finish = function () { if (called) return; called = true; IMG_DONE[url] = true; cb(); };
  try {
    var im = new Image();
    im.onload = finish;
    im.onerror = finish;                 // a failed asset is skipped, never blocks
    setTimeout(finish, 8000);            // nor does a slow one
    im.src = url;
    IMG_CACHE[url] = im;
  } catch (e) { finish(); }
}

// ===== About Me: two snapping steps, grid pixel glitch, calm decoding text =====
// Every glitch colour comes from the page palette.
var AB_PAL = { bg: "#2B2523", cream: "#F3E6D0", orange: "#FF8A5B", yellow: "#F7C873", blue: "#1860E8" };
var AB_FLASH = [AB_PAL.cream, AB_PAL.orange, AB_PAL.yellow, AB_PAL.blue, AB_PAL.bg];
var AB_SYMS = "#%&@$*+=<>/?!^~01";
var AB_PHOTO = "./assets/0155764becdd4c4c962dc6c2ca96ed0b.png";
var AB_CELL = 12;                 // the photo's glitch grid
var AB_LOCK = 1000;               // ms a step transition locks input
function rnd(a, b) { return a + Math.random() * (b - a); }
function rndi(a, b) { return Math.floor(rnd(a, b + 1)); }

function createAboutScreen(root) {
  var win = window, doc = document;
  var reduce = !!(win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches);
  root.classList.toggle("reduced", reduce);
  var q = function (sel) { return root.querySelector(sel); };
  var qa = function (sel, el) { return [].slice.call((el || root).querySelectorAll(sel)); };
  var cv = q(".ab-fx"), ctx = cv.getContext("2d");
  var cue = q(".ab-cue"), btns = q(".ab-btns");
  var dead = false, raf = 0, timers = [];
  function later(fn, ms) { timers.push(setTimeout(function () { if (!dead) fn(); }, ms)); }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function off(w, h) { var c = doc.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rndi(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---------- decoding text: each character flickers through 2-3 symbols, then settles ----------
  var SYMT = 0.045;
  function makeText(el, spread) {
    var all = qa(".c", el), norm = [], hl = [];
    all.forEach(function (c) { (c.closest(".hl-o, .hl-y") ? hl : norm).push(c); });
    var order = norm.concat(hl), N = order.length;
    return { el: el, order: order, fin: order.map(function (c) { return c.textContent; }),
      start: order.map(function (c, k) { return (k / Math.max(1, N)) * spread; }),
      nsym: order.map(function () { return rndi(2, 3); }),
      syms: order.map(function () { return [0, 1, 2].map(function () { return AB_SYMS.charAt(rndi(0, AB_SYMS.length - 1)); }); }),
      st: order.map(function () { return -2; }), hls: qa(".hl-o, .hl-y", el),
      T: spread + 3 * SYMT, tt: 0, dir: 0, wait: 0, hlDone: false };
  }
  function renderText(P) {
    for (var k = 0; k < P.order.length; k++) {
      var s = P.tt - P.start[k], want;
      if (s <= 0) want = -1;
      else if (s < P.nsym[k] * SYMT) want = Math.floor(s / SYMT);
      else want = 9;
      if (want === P.st[k]) continue;
      var c = P.order[k];
      if (want === -1) { c.classList.add("h"); c.classList.remove("s"); c.textContent = P.fin[k]; }
      else if (want === 9) { c.classList.remove("h", "s"); c.textContent = P.fin[k]; }
      else { c.classList.remove("h"); c.classList.add("s"); c.textContent = P.syms[k][want]; }
      P.st[k] = want;
    }
  }
  function playText(P, dir, delayMs) {
    if (reduce) { P.el.classList.toggle("on", dir > 0); P.tt = dir > 0 ? P.T : 0; renderText(P); return; }
    P.dir = dir; P.wait = (delayMs || 0) / 1000;
  }
  // At rest, a fully un-typed block is hidden outright, and any character that slipped out of
  // its state (for example after the page re-rendered) is put back, so nothing lingers.
  function guardText(P) {
    if (reduce) return;
    if (P.dir) { if (P.el.style.visibility) P.el.style.visibility = ""; return; }
    var hidden = P.tt <= 0, want = hidden ? "hidden" : "";
    if (P.el.style.visibility !== want) P.el.style.visibility = want;
    var a = P.order[0], z = P.order[P.order.length - 1];
    if (!a) return;
    var bad = hidden
      ? !(a.classList.contains("h") && z.classList.contains("h"))
      : (a.classList.contains("h") || a.classList.contains("s") || z.classList.contains("h") || z.classList.contains("s"));
    if (bad) { P.st = P.st.map(function () { return -2; }); renderText(P); }
  }
  function stepText(P, dt) {
    if (!P.dir) return false;
    if (P.wait > 0) { P.wait -= dt; return true; }
    P.tt = P.dir > 0 ? Math.min(P.T, P.tt + dt) : Math.max(0, P.tt - dt * 1.6);
    renderText(P);
    if (P.dir > 0 && P.tt >= P.T) {
      P.dir = 0;
      if (!P.hlDone && P.hls.length) {                 // highlighted words settle last, with one small flick
        P.hlDone = true;
        P.hls.forEach(function (h) { h.classList.add("hlg"); });
        later(function () { P.hls.forEach(function (h) { h.classList.remove("hlg"); }); }, 220);
      }
    }
    if (P.dir < 0 && P.tt <= 0) { P.dir = 0; P.hlDone = false; }
    return true;
  }
  var paras = qa(".ab-p").sort(function (a, b) { return (+a.getAttribute("data-i")) - (+b.getAttribute("data-i")); })
    .map(function (el) { return makeText(el, el.classList.contains("ab-outro") ? 0.35 : 0.42); });
  var outro = paras.pop();
  var title = makeText(q(".ab-title"), 0.3);
  paras.concat([outro, title]).forEach(function (P) { renderText(P); });

  // ---------- photo on a 12px grid ----------
  var G = { x: 603, y: 428, w: 792, h: 652 };
  var COLS = Math.ceil(G.w / AB_CELL), ROWS = Math.ceil(G.h / AB_CELL);
  var base = null, avg = null, solid = null, dis = [];
  var burst = null, dissolve = 0, disDir = 0, shown = false, dirty = true, hoverAt = 0, nextIdle = 0;
  function prepare(img) {
    base = off(G.w, G.h); base.getContext("2d").drawImage(img, 0, 0, G.w, G.h);
    avg = off(COLS, ROWS);                              // one pixel per cell = the cell's average colour
    var ax = avg.getContext("2d"); ax.imageSmoothingEnabled = true; try { ax.imageSmoothingQuality = "high"; } catch (e) {}
    ax.drawImage(base, 0, 0, COLS * AB_CELL, ROWS * AB_CELL, 0, 0, COLS, ROWS);
    try {                                               // which cells actually hold the photo (not transparent)
      var d = ax.getImageData(0, 0, COLS, ROWS).data; solid = [];
      for (var i = 0; i < COLS * ROWS; i++) solid.push(d[i * 4 + 3] > 200);
    } catch (e) { solid = null; }
    var cx = COLS / 2, cy = ROWS * 0.45;
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) {
      var dx = c + 0.5 - cx, dy = r + 0.5 - cy, len = Math.sqrt(dx * dx + dy * dy) || 1, dist = rnd(4, 16);
      dis.push({ c: c, r: r, ox: dx / len * dist, oy: dy / len * dist - rnd(0, 4), delay: rnd(0, 0.5) });
    }
    dirty = true;
  }
  function isSolid(c, r) {
    if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return false;
    if (solid) return solid[r * COLS + c];
    return c > COLS * 0.2 && c < COLS * 0.8;
  }
  var img = new Image();
  img.onload = function () { if (!dead) prepare(img); };
  img.src = AB_PHOTO;
  if (img.complete && img.naturalWidth) prepare(img);

  // a burst = 1-3 irregular blocky clumps of cells; 3-5 stepped updates, then cells snap back one by one
  function clumps(total, n, seed) {
    var cells = {}, list = [], per = Math.max(2, Math.round(total / n));
    for (var j = 0; j < n; j++) {
      var s = seed && j === 0 ? seed : null, tries = 0;
      while (!s && tries++ < 60) { var c0 = rndi(0, COLS - 1), r0 = rndi(0, ROWS - 1); if (isSolid(c0, r0)) s = { c: c0, r: r0 }; }
      if (!s) continue;
      var front = [s], got = 0, guard = 0;
      while (front.length && got < per && guard++ < per * 20) {
        var at = front[rndi(0, front.length - 1)], key = at.c + "," + at.r;
        if (!cells[key] && isSolid(at.c, at.r)) { cells[key] = true; list.push({ c: at.c, r: at.r }); got++; }
        var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], d = dirs[rndi(0, 3)];
        front.push({ c: at.c + d[0], r: at.r + d[1] });
        if (front.length > 40) front.shift();
      }
    }
    return list;
  }
  function fire(total, nClumps, seed) {
    if (reduce || !base || burst || dissolve > 0) return;
    var cells = clumps(total, nClumps, seed);
    if (!cells.length) return;
    burst = { cells: cells, steps: rndi(3, 5), next: 0, restore: null };
    dirty = true;
  }
  function rollCells(B) {
    B.cells.forEach(function (k) {
      var r = Math.random();
      k.mode = r < 0.45 ? "pix" : (r < 0.75 ? "shift" : (r < 0.88 ? "flash" : "drop"));
      var d = [[1, 0], [-1, 0], [0, 1], [0, -1]][rndi(0, 3)]; k.dx = d[0]; k.dy = d[1];
      k.col = AB_FLASH[rndi(0, AB_FLASH.length - 1)];
    });
  }
  function tickBurst(now) {
    var B = burst;
    if (!B) return;
    if (!B.restore) {
      if (now >= B.next) {
        if (B.steps-- > 0) { rollCells(B); B.next = now + 60; dirty = true; }
        else {                                         // snap back to clean, one cell at a time, over ~200ms
          var order = shuffle(B.cells.slice());
          order.forEach(function (k, i) { k.back = now + (i / order.length) * 200; });
          B.restore = true; dirty = true;
        }
      }
    } else {
      var before = B.cells.length;
      B.cells = B.cells.filter(function (k) { return now < k.back; });
      if (B.cells.length !== before) dirty = true;
      if (!B.cells.length) burst = null;
    }
  }
  function cellRect(c, r) { return [G.x + c * AB_CELL, G.y + r * AB_CELL, AB_CELL, AB_CELL]; }
  function draw() {
    ctx.clearRect(0, 0, 1920, 1080);
    if (!base || !shown) return;
    ctx.imageSmoothingEnabled = false;
    if (dissolve > 0) {                                 // dissolve cell by cell into blocks drifting outward
      if (reduce) { ctx.globalAlpha = 1 - dissolve; ctx.drawImage(base, G.x, G.y); ctx.globalAlpha = 1; return; }
      for (var i = 0; i < dis.length; i++) {
        var b = dis[i], e = clamp((dissolve - b.delay) / 0.5, 0, 1);
        if (e >= 1) continue;
        if (e <= 0) { ctx.drawImage(base, b.c * AB_CELL, b.r * AB_CELL, AB_CELL, AB_CELL, G.x + b.c * AB_CELL, G.y + b.r * AB_CELL, AB_CELL, AB_CELL); continue; }
        var stepE = Math.ceil(e * 6) / 6;               // moves and fades in whole steps, snapped to the grid
        ctx.globalAlpha = 1 - Math.floor(e * 4) / 4;
        ctx.drawImage(avg, b.c, b.r, 1, 1, G.x + (b.c + Math.round(b.ox * stepE)) * AB_CELL, G.y + (b.r + Math.round(b.oy * stepE)) * AB_CELL, AB_CELL, AB_CELL);
      }
      ctx.globalAlpha = 1;
      return;
    }
    ctx.drawImage(base, G.x, G.y);
    if (!burst || !burst.cells[0] || !burst.cells[0].mode) return;
    burst.cells.forEach(function (k) {
      var R = cellRect(k.c, k.r);
      if (k.mode === "pix") { ctx.clearRect(R[0], R[1], R[2], R[3]); ctx.drawImage(avg, k.c, k.r, 1, 1, R[0], R[1], R[2], R[3]); }
      else if (k.mode === "shift") { ctx.clearRect(R[0], R[1], R[2], R[3]); ctx.drawImage(base, (k.c + k.dx) * AB_CELL, (k.r + k.dy) * AB_CELL, AB_CELL, AB_CELL, R[0], R[1], R[2], R[3]); }
      else { ctx.fillStyle = k.mode === "flash" ? k.col : AB_PAL.bg; ctx.fillRect(R[0], R[1], R[2], R[3]); }
    });
  }

  // ---------- the two steps (phones and tablets: the paragraphs come four at a time, bigger, then the outro) ----------
  var step = 0, lockUntil = 0;
  var pages = win.DEVICE && win.DEVICE.touch ? [[0, 1, 2, 3], [4, 5, 6, 7]] : null, last = pages ? pages.length + 1 : 2;
  function showPage(n) {                                // touch: page n's paragraphs decode, the others are taken out of the layout
    paras.forEach(function (P, i) {
      var on = pages[n].indexOf(i) >= 0;
      P.el.classList.toggle("ab-gone", !on);
      if (!on) { P.dir = 0; P.wait = 0; P.tt = 0; P.hlDone = false; renderText(P); }
    });
    pages[n].forEach(function (i, k) { playText(paras[i], 1, k * 60); });
  }
  function go(dir) {
    var now = performance.now();
    if (now < lockUntil) return;
    var to = clamp(step + dir, 0, last);
    if (to === step) return;
    lockUntil = now + AB_LOCK;
    var from = step; step = to;
    if (pages && to !== last && from !== last && !(from === 1 && to === 0)) {   // touch: page to page
      showPage(to - 1);
      if (from === 0) later(function () { fire(rndi(40, 70), rndi(3, 5)); }, 80);
    } else if (pages && from === 1 && to === 0) {
      paras.forEach(function (P, i) { playText(P, -1, (paras.length - 1 - i) * 40); });
    } else if (pages && to === last) {
      burst = null; disDir = 1; root.classList.add("s2");
      playText(outro, 1, 350);
      later(function () { if (step === last) btns.classList.add("on"); }, 800);
    } else if (pages && from === last) {
      disDir = -1; root.classList.remove("s2"); btns.classList.remove("on");
      playText(outro, -1, 0);
    } else if (from === 0 && to === 1) {                       // all eight paragraphs decode, rippling ~60ms apart
      paras.forEach(function (P, i) { playText(P, 1, i * 60); });
      later(function () { fire(rndi(40, 70), rndi(3, 5)); }, 80);
    } else if (from === 1 && to === 0) {
      paras.forEach(function (P, i) { playText(P, -1, (paras.length - 1 - i) * 40); });
    } else if (from === 1 && to === 2) {
      burst = null; disDir = 1; root.classList.add("s2");
      playText(outro, 1, 350);
      later(function () { if (step === 2) btns.classList.add("on"); }, 800);
    } else if (from === 2 && to === 1) {
      disDir = -1; root.classList.remove("s2"); btns.classList.remove("on");
      playText(outro, -1, 0);
    }
    cue.classList.toggle("off", step === last);
  }


  // ---------- input: wheel / swipe / keys, one deliberate gesture = one step ----------
  // One deliberate gesture = one step, wherever the cursor is. A gesture is "new" after a short pause,
  // or when a fresh swipe starts on top of a fading trackpad/mouse momentum tail (the deltas jump back up);
  // without that, momentum that never pauses kept input blocked until the cursor moved.
  var acc = 0, lastWheel = 0, lastMag = 0, armed = true, endTimer = null, touchY = null;
  function onWheel(e) {
    if (!root.isConnected) return;
    if (e.target && e.target.closest && e.target.closest(".menu-panel")) return;   // the site menu scrolls normally
    e.preventDefault();
    var now = performance.now();
    var dy = e.deltaY * (e.deltaMode === 1 ? 32 : (e.deltaMode === 2 ? 800 : 1)), mag = Math.abs(dy);
    var gap = now - lastWheel;
    lastWheel = now;
    if (gap > 160) { acc = 0; armed = true; }
    else if (!armed && now >= lockUntil && mag >= 8 && mag > lastMag * 1.5) { acc = 0; armed = true; }
    lastMag = mag;
    if (now < lockUntil) { acc = 0; return; }
    if (!armed) return;
    acc += dy;
    if (Math.abs(acc) >= 60) { go(acc > 0 ? 1 : -1); acc = 0; armed = false; return; }
    clearTimeout(endTimer);                                    // small single notches still count once the gesture ends
    endTimer = setTimeout(function () {
      if (!dead && armed && Math.abs(acc) >= 16 && performance.now() >= lockUntil) { go(acc > 0 ? 1 : -1); armed = false; }
      acc = 0;
    }, 170);
  }
  function onTouchStart(e) { touchY = e.touches && e.touches[0] ? e.touches[0].clientY : null; }
  function onTouchEnd(e) {
    if (touchY == null) return;
    var t = e.changedTouches && e.changedTouches[0]; if (!t) return;
    var dy = touchY - t.clientY; touchY = null;
    var k = (root.getBoundingClientRect().height / 1080) || 1;
    if (Math.abs(dy) > 40 * Math.max(0.5, k)) go(dy > 0 ? 1 : -1);
  }
  function onKey(e) {
    if (!root.isConnected) return;
    var tag = e.target && e.target.tagName;
    var k = e.key;
    if ((k === " " || k === "Enter") && tag === "BUTTON") return;
    if (k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey)) { e.preventDefault(); go(1); }
    else if (k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey)) { e.preventDefault(); go(-1); }
  }
  function local(cx, cy) { var r = root.getBoundingClientRect(), k = (r.width / 1920) || 1; return { x: (cx - r.left) / k, y: (cy - r.top) / k }; }
  function onMove(e) {
    if (e.pointerType !== "mouse" || step === 2 || !base) return;
    var p = local(e.clientX, e.clientY), c = Math.floor((p.x - G.x) / AB_CELL), r = Math.floor((p.y - G.y) / AB_CELL);
    if (!isSolid(c, r)) return;
    var now = performance.now();
    if (now - hoverAt < 500) return;
    hoverAt = now;
    fire(rndi(24, 40), rndi(1, 2), { c: c, r: r });
  }
  win.addEventListener("wheel", onWheel, { passive: false, capture: true });
  root.addEventListener("touchstart", onTouchStart, { passive: true });
  root.addEventListener("touchend", onTouchEnd, { passive: true });
  root.addEventListener("pointermove", onMove);
  win.addEventListener("keydown", onKey);

  // on load: title decodes; the photo appears with a medium burst (up to ~1/4 of it)
  playText(title, 1, 120);
  later(function () {
    shown = true; dirty = true;
    fire(rndi(160, 280), rndi(4, 6));
    nextIdle = performance.now() + rnd(3000, 5000);
  }, 300);

  var lastT = performance.now();
  function loop(now) {
    if (dead) return;
    if (!root.isConnected) { destroy(); return; }
    var dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000)); lastT = now;
    paras.concat([outro, title]).forEach(function (P) { stepText(P, dt); guardText(P); });
    if (disDir) {
      var before = dissolve;
      dissolve = clamp(dissolve + disDir * dt / (disDir > 0 ? 0.9 : 0.8), 0, 1);
      if (dissolve !== before) dirty = true;
      if (dissolve === 0 || dissolve === 1) disDir = 0;
    }
    if (shown && step < 2 && dissolve === 0 && now > nextIdle) { fire(rndi(35, 70), rndi(3, 5)); nextIdle = now + rnd(3000, 5000); }
    tickBurst(now);
    if (dirty) { draw(); dirty = false; }
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);

  function destroy() {
    if (dead) return; dead = true;
    cancelAnimationFrame(raf);
    timers.forEach(function (t) { clearTimeout(t); });
    win.removeEventListener("wheel", onWheel, { capture: true });
    clearTimeout(endTimer);
    root.removeEventListener("touchstart", onTouchStart);
    root.removeEventListener("touchend", onTouchEnd);
    root.removeEventListener("pointermove", onMove);
    win.removeEventListener("keydown", onKey);
  }
  return { destroy: destroy };
}

// ===== Interior scenes (1920x1080 screen px, from % of screen) =====
// Each house with a walk-in scene. path = doormat -> turn -> stop.
//   kind "choice": YES/NO dialog box (bottom right) before the spiral.
//   kind "speech": speech bubble above a resident, then the spiral on its own.
// ===== QUEST HINTS: the pop-up that tells players who to go to in each building (edit the text here) =====
const QUEST_HINTS = {
  TL: "Check out the menu at the counter.",            // Experience (cafe)
  TR: "Say hi to Mum by the table.",                    // About Me (house)
  LX: "Someone at the counter has a gift for you.",     // Hot Takes (shop)
  RX: "Grab a ticket from the clerk.",                  // Contact Me (station)
  BR: "Master Shifu is waiting on the stage.",          // Dojo
  BL: "The mechanic with the clipboard has something to show you."   // Projects (garage)
};
const QUEST_HINT_SUB = "Walk over, or click here.";
const QUEST_HINT_TIMING = { showAfter: 1000, nudgeEvery: 15000 };   // ms after spawning; ms between nudges

var SCENES = {
  TL: {
    map: EXPERIENCE_MAP, mapName: "EXPERIENCE_MAP",
    spawn: { x: 960, y: 944 },   // he appears here, on the doormat, facing up
    mat: { c0: 18, c1: 21, r0: 19, r1: 19 },   // doormat tiles (columns, rows), right in front of the door: stepping back onto them leaves
    talk: { x: 1416, y: 512, face: "right" },   // where he stands for the interaction, and which way he faces: in front of the register
    zone: { x: 1416, y: 512, r: 120 },   // interaction zone: walkable tiles within r (about 2.5 tiles) of this point
    bang: { x: 1512, y: 398 },   // where the "!" pops: above the register
    npc: { x: 1440, y: 430, w: 120, h: 115 },   // clickable area: the register on the counter
    feet: { half: 17, top: 18, bottom: 2 },   // his feet box in this scene
    kind: "choice",
    prompt: "Do you want to view the experience menu?",
    label: "Experience menu prompt",
    card: "EXPERIENCE MENU",
    note: "Menu design coming soon"
  },
  TR: {
    map: ABOUT_MAP, mapName: "ABOUT_MAP",
    spawn: { x: 1254, y: 992 },   // he appears here, on the doormat, facing up
    mat: { c0: 24, c1: 27, r0: 20, r1: 20 },   // doormat tiles (columns, rows), right in front of the door: stepping back onto them leaves
    talk: { x: 748, y: 676, face: "left" },   // where he stands for the interaction, and which way he faces: just right of the mom
    zone: { x: 652, y: 672, r: 120 },   // interaction zone: walkable tiles within r (about 2.5 tiles) of this point
    bang: { x: 652, y: 498 },   // where the "!" pops: above her head
    npc: { x: 607, y: 560, w: 90, h: 120 },   // clickable area: the mom
    feet: { half: 17, top: 18, bottom: 2 },   // his feet box in this scene
    kind: "speech",
    prompt: "Let me tell you about Shrihaan!",
    label: "Speech",
    speechAt: { x: 652, y: 532 },          // above the mother's head
    holdMs: 1500,
    card: "ABOUT ME",
    cardClass: "card-wide",
    note: "Content coming soon"
  }
};
// About Me card: the pixel filter's left edge follows the cursor from the middle of the face
// (fully pixelated right half) to the end of the right shoulder (fully clear photo).
var ABOUT_FACE_MID = 1000;
var ABOUT_SHOULDER_END = 1400;
var ABOUT_PHOTO_LEFT = 603;
var ABOUT_FEATHER = 10;

SCENES.LX = {
  map: HOTTAKES_MAP, mapName: "HOTTAKES_MAP",
  spawn: { x: 960, y: 992 },   // he appears here, on the doormat, facing up
  mat: { c0: 18, c1: 21, r0: 20, r1: 20 },   // doormat tiles (columns, rows), right in front of the door: stepping back onto them leaves
  talk: { x: 560, y: 405, face: "left" },   // where he stands for the interaction, and which way he faces: at the counter, level with the first shopkeeper
  zone: { x: 552, y: 392, r: 120 },   // interaction zone: walkable tiles within r (about 2.5 tiles) of this point
  bang: { x: 351, y: 186 },   // where the "!" pops: above his head
  npc: { x: 290, y: 245, w: 125, h: 170 },   // clickable area: the first shopkeeper
  feet: { half: 17, top: 18, bottom: 2 },   // his feet box in this scene
  charAtlas: ATLAS_DOJO,                 // trainer at 2.5x, the same size as the shop people (they come from the dojo); Whiskey stays on the house sheet
  kind: "gift",
  prompt: "Shrihaan has left you a gift!",
  label: "Gift",
  card: "Gift",
  cardType: "gift"
};
SCENES.RX = {
  map: CONTACT_MAP, mapName: "CONTACT_MAP",
  spawn: { x: 944, y: 992 },   // he appears here, on the doormat, facing up
  mat: { c0: 18, c1: 21, r0: 20, r1: 20 },   // doormat tiles (columns, rows), right in front of the door: stepping back onto them leaves
  talk: { x: 1574, y: 792, face: "up" },   // where he stands for the interaction, and which way he faces: below the ticket counter, in front of the clerk
  zone: { x: 1574, y: 792, r: 120 },   // interaction zone: walkable tiles within r (about 2.5 tiles) of this point
  bang: { x: 1588, y: 505 },   // where the "!" pops: above the clerk
  npc: { x: 1535, y: 560, w: 110, h: 140 },   // clickable area: the ticket clerk
  feet: { half: 20, top: 20, bottom: 2 },   // his feet box in this scene
  kind: "speech",
  prompt: "Where to?",
  label: "Speech",
  speechAt: { x: 1588, y: 552 },         // above the clerk's head
  spriteScale: 1.15,                     // trainer + dog drawn a bit bigger here, to match the clerk
  holdMs: 1500,
  card: "Destinations",
  cardType: "tickets"
};
var TICKETS = [
  { id: "linkedin", img: "./assets/97ddfbeacc14ac21d8ed1e867827677c.png", title: "LINKEDIN LINE" },
  { id: "email",    img: "./assets/d2da3b7eadb3bd50f869193a218104e6.png", title: "EMAIL EXPRESS" },
  { id: "resume",   img: "./assets/0f92d3ceef3eafae1245a58b3aa9edfb.png", title: "RESUME" }
];
SCENES.TL.cardType = "menu";
// ===== SHRIHAAN'S DOJO (blue-roof house) =====
SCENES.BR = {
  map: DOJO_MAP, mapName: "DOJO_MAP",
  spawn: { x: 960, y: 992 },   // he appears here, on the doormat, facing up
  mat: { c0: 18, c1: 21, r0: 20, r1: 20 },   // doormat tiles (columns, rows), right in front of the door: stepping back onto them leaves
  talk: { x: 960, y: 472, face: "up" },   // where he stands for the interaction, and which way he faces: at the foot of the stage steps
  zone: { x: 960, y: 472, r: 120 },   // interaction zone: walkable tiles within r (about 2.5 tiles) of this point
  bang: { x: 957, y: 98 },   // where the "!" pops: above the master
  npc: { x: 905, y: 165, w: 105, h: 165 },   // clickable area: Master Shifu
  feet: { half: 21, top: 22, bottom: 2 },   // his feet box in this scene
  kind: "dojo",
  lines: [
    "So, a new challenger walks into my dojo.",
    "Many come here. Few leave undefeated.",
    "Will you step onto the mat and fight?"
  ],
  yesLine: "Then let us begin!",
  noLine: "Come back when you're ready.",
  label: "Speech",
  speechAt: { x: 957, y: 154 },          // above the master's head
  speechW: 740,
  spriteScale: 1.3,                      // keeps the dog's follow gap in step with the bigger sprites
  atlas: ATLAS_DOJO,                     // trainer + dog at 2.5x, sized like the master and students
  holdMs: 1500,
  card: "CHARACTER SELECT",
  cardType: "dojo"
};
// ===== PROJECTS (garage) =====
SCENES.BL = {
  map: GARAGE_MAP, mapName: "GARAGE_MAP",
  spawn: { x: 960, y: 1045 },   // he appears here, on the yellow-and-black hazard stripe, facing up
  mat: { c0: 14, c1: 25, r0: 21, r1: 21 },   // the hazard stripe tiles: stepping back onto them leaves
  talk: { x: 504, y: 850, face: "left" },   // where he stands for the interaction, and which way he faces: just right of the clipboard mechanic
  zone: { x: 380, y: 800, r: 140 },   // interaction zone: walkable tiles within r of this point (either side of him)
  bang: { x: 357, y: 620 },   // where the "!" pops: above his head
  npc: { x: 300, y: 680, w: 125, h: 182 },   // clickable area: the clipboard mechanic
  feet: { half: 22, top: 24, bottom: 2 },   // his feet box in this scene
  kind: "show",                          // speech bubble, then he lifts his clipboard towards you and the spiral opens it (no YES / NO)
  prompt: "Here's the update on the cars.",
  label: "Speech",
  speechAt: { x: 357, y: 672 },          // above the mechanic's head
  speechW: 600,
  speechWrap: "normal",
  spriteScale: 1.5,                      // keeps the dog's follow gap in step with the bigger sprites
  popAt: { x: 357, y: 682 },             // the clipboard icon that pops up when he lifts it: just above his head
  liftMs: 1000,                          // after he lifts the clipboard, the spiral starts this long later (or on Enter / a tap)
  card: "PROJECTS",
  cardType: "clipboard",                 // the projects clipboard (js/projects-clipboard.js)
  // the two mechanics working on the cars: "!" then a short bubble, no spiral
  side: [
    { zone: { x: 465, y: 660, r: 70 }, bang: { x: 465, y: 440 }, sayAt: { x: 465, y: 500 }, line: "This one's not ready yet. Come back later!", holdMs: 2000 },   // under the teal car on the lift
    { zone: { x: 1482, y: 700, r: 80 }, bang: { x: 1482, y: 430 }, sayAt: { x: 1482, y: 490 }, line: "This one's not ready yet. Come back later!", holdMs: 2000 }   // at the cream car's open bonnet
  ]
};
// Phones and tablets: speech bubbles are drawn bigger (css/touch.css), so one near the edge of the room would run off the
// screen. This slides the bubble back on screen (scene px) and moves its tail the other way, so the tail still points at
// whoever is talking. { b: bubble shift, t: tail shift in the bubble's own px }. Laptops: no change.
function bubbleShift(x, w) {
  if (!TOUCH_UI || typeof window === "undefined" || !window.DEVICE || !DEVICE.stageScale) return { b: 0, t: 0 };
  var k = 1 / DEVICE.stageScale, read = 9.5, sc = Math.max(1, k * read / 16), half = w * sc / 2, pad = 16, b = 0;
  if (x - half < pad) b = pad - (x - half);
  else if (x + half > 1920 - pad) b = 1920 - pad - (x + half);
  return { b: Math.round(b), t: Math.round(-b / sc) };
}
// The clipboard mechanic lifting his clipboard: his clipboard area of the garage art, with the board 2 then 4 art px higher.
var GARAGE_LIFT = ["./assets/garage-lift-1.png", "./assets/garage-lift-2.png"];
// ===== SHRIHAAN'S DOJO: fighting game (screens after the spiral) =====
// Screen order: select -> vs -> fight -> results. "select" and "vs" are built; "fight" is a placeholder.
var DOJO_SCREENS = ["select", "vs", "fight", "results"];
// Fighter sprite atlas: one row per fighter, one column per frame. Every frame sits in an equal cell,
// anchored by the feet (bottom centre). All sprites face RIGHT; they are flipped in code to face left.
var FT = {
  img: "./assets/502a3187df5453d36d3d1337b2880e3a.png", cw: 118, ch: 105, w: 1888, h: 735,   // your sheets at native 1x, pixels untouched
  rows: ["shrihaan", "master", "student_yellow", "student_red", "student_blue", "student_green", "dog"],
  cols: ["idle1", "idle2", "walk1", "walk2", "punch", "kick", "block", "hit", "ko", "victory", "jump", "jump_punch", "jump_kick", "duck", "low_punch", "low_kick"],
  tall: { shrihaan: 102, master: 102, student_yellow: 102, student_red: 102, student_blue: 101, student_green: 102, dog: 52 },   // idle height in sprite pixels
  feet: 104,      // row of the cell the feet stand on
  drawnLeft: {}   // list any fighter whose sheet is drawn facing LEFT (e.g. master: true) so it still ends up facing the right way
};
var FIGHT_PX = 1;   // artboard pixels per sprite pixel at 1x (select: Shrihaan 3x, row 2x, hovered 3x; VS: 4x). On screen every sprite pixel is a whole number of real device pixels.
var DOJO_ROW = ["student_yellow", "student_red", "master", "student_blue", "student_green", "dog"];   // left to right
// Progress (beaten opponents, Whiskey unlock) also lives in localStorage; the game works without it.
var DOJO_KEY = "shrihaan-dojo-v1";
function loadDojoProgress() {
  var p = { beaten: {}, whiskeyUnlocked: false, whiskeyRevealed: false };
  try {
    var raw = window.localStorage.getItem(DOJO_KEY);
    var o = raw ? JSON.parse(raw) : null;
    if (o && typeof o === "object") {
      if (o.beaten && typeof o.beaten === "object") p.beaten = o.beaten;
      p.whiskeyUnlocked = !!o.whiskeyUnlocked;
      p.whiskeyRevealed = !!o.whiskeyRevealed;
    }
  } catch (e) {}
  return p;
}
var DOJO_SAVE = loadDojoProgress();
function saveDojoProgress() {
  try { window.localStorage.setItem(DOJO_KEY, JSON.stringify(DOJO_SAVE)); } catch (e) {}
}
// For the fight (next step): call this when the player wins. Beating the master unlocks Whiskey.
function dojoMarkBeaten(id) {
  DOJO_SAVE.beaten[id] = true;
  if (id === "master") DOJO_SAVE.whiskeyUnlocked = true;
  saveDojoProgress();
}
function newDojoGame() {
  return { screen: "select", fighter: "shrihaan", opponent: null,
    beaten: DOJO_SAVE.beaten, whiskeyUnlocked: DOJO_SAVE.whiskeyUnlocked };
}
// ===== SHRIHAAN'S DOJO: the fight =====
// One 480 x 270 canvas holds the whole fight (stage, fighters, effects and HUD, all at 1x). It is then
// copied to the screen at the largest whole-number size that fits, with smoothing off.
var DOJO_STAGE_IMG = "./assets/83127e5abf77f2444b23f538aa4011fa.png";
// Sound: muted by default; the choice is remembered for the session.
var DOJO_SOUND = { on: false, ctx: null };
try { DOJO_SOUND.on = window.sessionStorage.getItem("shrihaan-dojo-sound") === "on"; } catch (e) {}
function djSfx(name) {
  if (!DOJO_SOUND.on) return;
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ac = DOJO_SOUND.ctx || (DOJO_SOUND.ctx = new AC());
    if (ac.state === "suspended") ac.resume();
    var t0 = ac.currentTime;
    var tone = function (f0, f1, dur, type, vol, delay) {
      var o = ac.createOscillator(), gn = ac.createGain(), s = t0 + (delay || 0);
      o.type = type;
      o.frequency.setValueAtTime(f0, s);
      o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), s + dur);
      gn.gain.setValueAtTime(vol, s);
      gn.gain.exponentialRampToValueAtTime(0.001, s + dur);
      o.connect(gn); gn.connect(ac.destination);
      o.start(s); o.stop(s + dur + 0.02);
    };
    var noise = function (dur, vol, freq) {
      var n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var src = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
      src.buffer = b; f.type = "bandpass"; f.frequency.value = freq; gn.gain.value = vol;
      src.connect(f); f.connect(gn); gn.connect(ac.destination);
      src.start(t0);
    };
    if (name === "punch") { tone(170, 60, 0.09, "square", 0.2); noise(0.05, 0.25, 900); }            // thud
    else if (name === "kick") { noise(0.16, 0.3, 500); tone(130, 45, 0.14, "triangle", 0.3); }       // whoosh
    else if (name === "block") { tone(880, 660, 0.06, "square", 0.12); }                             // clink
    else if (name === "special") { tone(180, 900, 0.36, "sawtooth", 0.14); }                         // charge
    else if (name === "ko") { tone(120, 28, 0.8, "sine", 0.5); noise(0.45, 0.35, 220); }             // boom
    else if (name === "fight") { tone(440, 440, 0.1, "square", 0.14); tone(660, 660, 0.22, "square", 0.14, 0.11); }   // stinger
  } catch (e) {}
}
// Pixel text: 5 x 7 glyphs drawn as whole pixels, so the HUD is as crisp as the sprites.
var DJ_FONT = {
  A: "01110100011000111111100011000110001", B: "11110100011000111110100011000111110", C: "01110100011000010000100001000101110",
  D: "11110100011000110001100011000111110", E: "11111100001000011110100001000011111", F: "11111100001000011110100001000010000",
  G: "01110100011000010111100011000101110", H: "10001100011000111111100011000110001", I: "11111001000010000100001000010011111",
  J: "00111000100001000010000101001001100", K: "10001100101010011000101001001010001", L: "10000100001000010000100001000011111",
  M: "10001110111010110101100011000110001", N: "10001110011010110011100011000110001", O: "01110100011000110001100011000101110",
  P: "11110100011000111110100001000010000", Q: "01110100011000110001101011001001101", R: "11110100011000111110101001001010001",
  S: "01111100001000001110000010000111110", T: "11111001000010000100001000010000100", U: "10001100011000110001100011000101110",
  V: "10001100011000110001100010101000100", W: "10001100011000110101101011101110001", X: "10001100010101000100010101000110001",
  Y: "10001100010101000100001000010000100", Z: "11111000010001000100010001000011111", "0": "01110100011001110101110011000101110",
  "1": "00100011000010000100001000010001110", "2": "01110100010000100010001000100011111", "3": "11110000010000101110000010000111110",
  "4": "00010001100101010010111110001000010", "5": "11111100001111000001000011000101110", "6": "01110100001000011110100011000101110",
  "7": "11111000010001000100010000100001000", "8": "01110100011000101110100011000101110", "9": "01110100011000101111000010000101110",
  "!": "00100001000010000100001000000000100", "?": "01110100010000100010001000000000100", ".": "00000000000000000000000000000000100",
  ",": "00000000000000000000000000010001000", ":": "00000001000000000000000000010000000", "-": "00000000000000001110000000000000000",
  "+": "00000001000010011111001000010000000", "'": "00100001000000000000000000000000000", "/": "00001000010001000100010001000010000"
};
var DJ_TEXT = {};
function djText(c, str, x, y, scale, color, align, shadow) {
  str = String(str).toUpperCase(); scale = scale || 1;
  var w = (str.length * 6 - 1) * scale;
  if (align === "center") x -= Math.floor(w / 2); else if (align === "right") x -= w;
  x = Math.round(x); y = Math.round(y);
  if (shadow) djText(c, str, x + scale, y + scale, scale, shadow);
  var key = str + "|" + scale + "|" + color, img = DJ_TEXT[key];
  if (!img) {
    img = c.canvas.ownerDocument.createElement("canvas");
    img.width = Math.max(1, w); img.height = 7 * scale;
    var t = img.getContext("2d");
    t.fillStyle = color;
    for (var i = 0; i < str.length; i++) {
      var gl = DJ_FONT[str.charAt(i)];
      if (!gl) continue;
      for (var p = 0; p < 35; p++) if (gl.charCodeAt(p) === 49) t.fillRect((i * 6 + p % 5) * scale, Math.floor(p / 5) * scale, scale, scale);
    }
    DJ_TEXT[key] = img;
  }
  c.drawImage(img, x, y);
  return w;
}

// h = { doc, win, stage, el, frameCanvas, ready(), opp, touch, controls, onSelect(), onLeave(), onRematch(), onDone(result) }
// A small pixel triangle for the controls screen: dir 0 right, 1 down, 2 left, 3 up.
function djArrowSvg(dir) {
  var r = "", w = [1, 2, 3, 4, 3, 2, 1];
  for (var i = 0; i < 7; i++) r += '<rect x="2" y="' + i + '" width="' + w[i] + '" height="1"/>';
  return '<svg viewBox="0 0 7 7" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><g transform="rotate(' + dir * 90 + ' 3.5 3.5)">' + r + '</g></svg>';
}
// Returns { tick(), key(e, down), destroy() }.
// ---------- Laptop/desktop or mobile? Mobile = touch is the main input (never screen width alone) ----------
function djIsMobile(win) {
  win = win || window;
  var mm = function (q) { try { return !!(win.matchMedia && win.matchMedia(q).matches); } catch (e) { return false; } };
  var touchPoints = (win.navigator && win.navigator.maxTouchPoints) || 0;
  return mm("(pointer: coarse)") || (touchPoints > 0 && !mm("(any-pointer: fine)")) || !!(win.DEVICE && win.DEVICE.touch);
}

// ---------- Tilt to walk (mobile): the phone's motion sensor, shared by every fight of the visit ----------
// state: "unknown" (not set up) | "ask" (iPhone: needs a tap before it can read the sensor) | "wait" (listening, no reading yet)
//        | "on" (readings arriving) | "off" (denied, or no sensor: the fight uses on-screen arrow buttons instead)
var DJ_TILT = { state: "unknown", listening: false, since: 0, x: null, win: null };
var DJ_TILT_DEAD = 5;          // degrees either side of neutral that are ignored
var DJ_TILT_NO_SENSOR_MS = 2000;
function djTiltNeedsPermission(win) {
  var D = win.DeviceOrientationEvent;
  return !!(D && typeof D.requestPermission === "function");
}
function djTiltOnEvent(e) {
  if (e.beta == null || e.gamma == null) return;
  var w = DJ_TILT.win || window, b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180;
  var dx = Math.sin(g) * Math.cos(b), dy = -Math.sin(b);   // which way "down" points, in the phone's own frame
  var a = 0;
  try { a = w.screen && w.screen.orientation && w.screen.orientation.angle != null ? w.screen.orientation.angle : (w.orientation || 0); } catch (er) {}
  a = ((a % 360) + 360) % 360;
  var sx = a === 90 ? -dy : (a === 270 ? dy : (a === 180 ? -dx : dx));   // ...along the screen's left-right axis, portrait or landscape
  DJ_TILT.x = Math.asin(Math.max(-1, Math.min(1, sx))) * 180 / Math.PI;    // degrees, + = tilted right
  DJ_TILT.state = "on";
}
function djTiltListen(win) {
  DJ_TILT.win = win;
  DJ_TILT.state = "wait"; DJ_TILT.since = Date.now();
  if (DJ_TILT.listening) return;
  DJ_TILT.listening = true;
  try { win.addEventListener("deviceorientation", djTiltOnEvent); } catch (e) { DJ_TILT.state = "off"; }
}
function djTiltInit(win) {     // a fight is starting on a phone: get the sensor going if it can be
  if (DJ_TILT.state !== "unknown") return;
  if (!win.DeviceOrientationEvent) { DJ_TILT.state = "off"; return; }
  if (djTiltNeedsPermission(win)) { DJ_TILT.state = "ask"; return; }
  djTiltListen(win);
}
function djTiltAsk(win, done) { // iPhone: must be called from the tap itself
  var p = null;
  try { p = win.DeviceOrientationEvent.requestPermission(); } catch (e) { p = null; }
  if (!p || typeof p.then !== "function") { DJ_TILT.state = "off"; done(); return; }
  p.then(function (r) {
    if (r === "granted") djTiltListen(win); else DJ_TILT.state = "off";
    done();
  }, function () { DJ_TILT.state = "off"; done(); });
}

function createDojoFight(h) {
  var T = DOJO_TUNE, S = T.special, doc = h.doc, win = h.win;
  var W = 480, H = 270, FY = T.floorY, STEP = 1000 / 60, PW = FT.cw + 2;
  var buf = doc.createElement("canvas"); buf.width = W; buf.height = H;
  var c = buf.getContext("2d"); c.imageSmoothingEnabled = false;
  var cv = h.el("canvas", "dj-fcv", h.stage), vctx = null, eff = 0, K = 1, OX = 0, OY = 0, lastMeasure = -1e9;
  var bg = new win.Image(), bgOk = false;
  bg.onload = function () { bgOk = true; };
  bg.src = DOJO_STAGE_IMG;

  var dead = false, paused = false, leaving = false, ov = null, ht = 0;   // ov = the open HTML overlay (pause menu, controls, confirm, draw)
  var keys = {}, press = { punch: 0, kick: 0, special: 0, jump: 0 }, lastJ = -1e9, lastK = -1e9;
  var now = 0, realLast = 0, acc = 0, speedUp = h.speed || 1;
  var freeze = 0, slow = 1, shake = 0, flash = 0, dark = 0, banner = null, combo = [0, 0];
  var parts = [], shots = [];
  var phase = h.controls ? "controls" : "intro", phaseT = 0, timer = T.roundTime * 1000, winner = null, loser = null, koShown = false, doneSent = false;
  var DEMO_AI = { reaction: 260, block: 0.3, aggression: 0.75, combo: 0.4 };

  function mk(id, x, face, human) {
    var f = FIGHTERS[id], dog = id === "dog";
    return { id: id, cfg: f, human: human, x: x, face: face, hp: T.hp, trail: T.hp, trailWait: 0, barFlash: 0, meter: 0,
      st: "walkin", t: 0, did: false, kb: 0, kbDir: 0, white: 0, inv: false, sp: null, dustT: 0, chain: [],
      y: 0, vy: 0, jvx: 0, air: null, airUsed: false, safe: 0,     // height above the floor, jump state, getting-up safety
      half: dog ? T.dogBodyHalf : T.bodyHalf, reach: dog ? T.dogReach : 1, tall: dog ? 30 : 62,
      speed: T.walkBase + T.walkPerSpeed * f.speed,
      ai: newBrain() };
  }
  function newBrain() { return { next: 0, dir: 0, blockT: 0, blockIn: -1, duckT: 0, seen: false, queue: [], atk: null, low: null, jump: null, airAtk: null }; }
  var RR = T.reachRules, GRAV = 8 * T.jump.height / Math.pow(T.jump.airMs / 1000, 2), JUMP_V = 4 * T.jump.height / (T.jump.airMs / 1000);
  var P = mk("shrihaan", -40, 1, true), E = mk(h.opp, W + 40, -1, false);
  if (phase === "controls") { P.x = T.startL; E.x = T.startR; P.st = E.st = "idle"; }   // the controls screen shows them already in place
  function clampX(x) { return Math.max(T.wallL, Math.min(T.wallR, x)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function setIdle(f) { f.st = "idle"; f.t = 0; f.did = false; }
  function isFree(f) { return f.st === "idle" || f.st === "walk" || f.st === "block" || f.st === "duck"; }
  function isLow(f) { return f.st === "duck" || f.st === "lowPunch" || f.st === "lowKick"; }
  function faceEachOther(a, b) { a.face = b.x >= a.x ? 1 : -1; if (isFree(b)) b.face = -a.face; }

  // ---------- effects ----------
  function part(x, y, vx, vy, life, size, color, g) { parts.push({ x: x, y: y, vx: vx, vy: vy, life: life, max: life, size: size, color: color, g: g || 0 }); }
  var SPARK = { hit: ["#ffffff", "#ffe27a"], block: ["#7fd0ff", "#d8f2ff"], special: ["#ff7a1a", "#ffd25a", "#ffffff"], ice: ["#7fd0ff", "#ffffff", "#3aa0ff"], puff: ["#ffffff", "#e7d6ff", "#b9a2e8"] };
  function spark(x, y, type, n) {
    var cols = SPARK[type], big = type === "special" ? 1 : 0;
    for (var i = 0; i < n; i++) { var a = rnd(0, Math.PI * 2), v = rnd(40, 150) * (1 + big * 0.5); part(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(140, 300), 2 + big + (i % 2), cols[i % cols.length], 200); }
  }
  function dust(x, n) { for (var i = 0; i < n; i++) part(x + rnd(-5, 5), FY - 1, rnd(-22, 22), rnd(-30, -8), rnd(200, 380), 2, i % 2 ? "#d8cba6" : "#b8aa84", 40); }
  function ring(x, y, n, speed, color) { for (var i = 0; i < n; i++) { var a = (i / n) * Math.PI * 2; part(x, y, Math.cos(a) * speed, Math.sin(a) * speed, 240, 3, color, 0); } }

  // ---------- moves ----------
  function move(f, v, dx) {
    var nx = clampX(f.x + dx);
    if (!f.inv && !v.inv && v.st !== "ko" && f.y <= 0 && v.y <= 0) {      // no collision in the air
      var min = f.half + v.half, side = f.x <= v.x ? -1 : 1;
      if (Math.abs(nx - v.x) < min) nx = v.x + side * min;
    }
    f.x = clampX(nx);
  }
  function start(f, kind) { f.st = kind; f.t = 0; f.did = false; if (kind === "kick" || kind === "lowKick") djSfx("kick"); }
  function startJump(f, dir) { f.st = "jump"; f.t = 0; f.vy = JUMP_V; f.y = 0.01; f.jvx = dir * T.jump.speed; f.air = null; f.airUsed = false; dust(f.x, 2); }
  function hit(a, v, o) {
    if (v.inv || v.safe > 0 || v.st === "ko" || v.st === "down" || phase !== "fight") return false;
    var dir = o.dir || (v.x >= a.x ? 1 : -1);
    if (v.st === "counter" && !o.counter) {            // Crane's ICE COOL: the hit bounces back
      spark(v.x + v.face * 14, FY - 50, "ice", 12);
      v.st = "punch"; v.t = T.punch.hitAt; v.did = true; a.ai.queue = [];
      return hit(v, a, { dmg: S.counter.dmg, knock: S.counter.knock, stop: S.stop, shake: S.shake, special: true, counter: true, unblockable: true });
    }
    var dmg = o.dmg * Math.pow(a.cfg.power / v.cfg.defence, T.statCurve), knock = o.knock, stop = o.stop, shk = o.shake || 0;
    var low = o.kind === "lowPunch" || o.kind === "lowKick";
    var ix = v.x - dir * v.half, iy = FY - Math.round(v.y) - Math.round(v.tall * (low ? 0.15 : (isLow(v) ? 0.4 : (o.kind === "kick" ? 0.5 : 0.75))));
    if (v.st === "block" && !o.unblockable && !low) {         // a standing block does not stop low attacks
      dmg *= T.blockDamage; v.kb = T.blockPush; v.kbDir = dir; a.chain = [];
      a.meter = Math.min(T.meterMax, a.meter + T.meterOnBlocked);
      spark(ix, iy, "block", 6); djSfx("block"); dust(v.x, 2);
      freeze = Math.max(freeze, 40);
    } else {
      if (!o.special) {
        var ch = a.chain; ch.push({ k: o.kind, t: now });
        var n = ch.length;
        if (n >= 3 && ch[n - 1].k === "kick" && ch[n - 2].k === "punch" && ch[n - 3].k === "punch" && ch[n - 1].t - ch[n - 2].t <= T.combo.gap && ch[n - 2].t - ch[n - 3].t <= T.combo.gap) {
          dmg *= T.combo.mul; knock = T.combo.knock; stop += 40; shk = Math.max(shk, 3);      // 3 HIT COMBO finisher
          combo[a === P ? 0 : 1] = 1300; a.chain = [];
        } else if (n > 3) ch.shift();
        a.meter = Math.min(T.meterMax, a.meter + (o.meter || 0));
      }
      v.meter = Math.min(T.meterMax, v.meter + T.meterOnHurt);
      v.chain = []; v.ai.queue = []; v.ai.atk = null;
      v.st = o.down && v.y <= 0 ? "down" : "hit";          // a sweep knocks down
      v.t = 0; v.sp = null; v.air = null; v.kb = knock; v.kbDir = dir; v.white = Math.min(stop, 90);
      spark(ix, iy, o.special ? "special" : "hit", o.special ? 16 : 8);
      djSfx(o.kind === "punch" || o.kind === "lowPunch" || o.kind === "airPunch" ? "punch" : "kick"); dust(v.x, 3);
      freeze = Math.max(freeze, stop); shake = Math.max(shake, shk);
    }
    v.hp = Math.max(0, v.hp - dmg); v.trailWait = 450; v.barFlash = 150;
    if (v.hp <= 0) {                                    // K.O.: slow motion first, the banner follows
      phase = "ko"; phaseT = 0; koShown = false; winner = a; loser = v; slow = T.ko.slow;
      v.st = "hit"; v.t = 0; v.kb = Math.max(v.kb, 26); v.kbDir = dir; shake = Math.max(shake, 4);
    }
    return true;
  }
  // what goes over or under what: standing punches pass over a ducking fighter, low attacks pass under a jumping one, ...
  function connects(f, v, kind) {
    if (kind === "punch") return !isLow(v) && v.y <= RR.punchVsAir;
    if (kind === "kick") return v.y <= RR.kickVsAir;
    if (kind === "lowPunch" || kind === "lowKick") return v.y <= RR.lowVsAir;
    if (v.y > 0) return Math.abs(f.y - v.y) <= RR.airVsAir;          // jump attack against someone in the air
    return isLow(v) ? f.y <= RR.airVsDuck : true;                    // jump attack against someone on the ground
  }
  function swing(f, v, kind) {
    var A = T[kind];
    if ((v.x - f.x) * f.face >= 0 && Math.abs(v.x - f.x) <= A.reach * f.reach + v.half && connects(f, v, kind)) {
      hit(f, v, { dmg: A.dmg, knock: A.knock, stop: A.stop, shake: A.shake, meter: A.meter, kind: kind, down: kind === "lowKick" });
      return true;
    }
    return false;
  }
  function startSpecial(f, v) {
    f.meter = 0; f.t = 0; f.did = false; f.face = v.x >= f.x ? 1 : -1;
    f.st = f.id === "student_blue" ? "counter" : "special";
    f.sp = { ph: 0, n: 0, pt: 0, dir: f.face, tagged: false };
    if (f.id === "dog") f.inv = true;
    freeze = S.freeze; dark = S.freeze;                 // freeze the game, darken the screen, show the name
    banner = { text: f.cfg.special, age: 0, t: S.freeze + 500, scale: 3, color: "#ffd25a" };
    djSfx("special");
  }
  function endSpecial(f) { f.inv = false; f.sp = null; setIdle(f); }
  function special(f, v, dt) {
    var sp = f.sp, big = { stop: S.stop, shake: S.shake, special: true }, d = Math.abs(v.x - f.x), k;
    if (f.id === "shrihaan") {                          // HOT TAKE: a fireball that crosses the screen
      if (!f.did && f.t >= 120) { f.did = true; shots.push({ x: f.x + f.face * 30, y: FY - 50, vx: f.face * S.fireball.speed, own: f }); }
      if (f.t >= 420) endSpecial(f);
    } else if (f.id === "master") {                     // ANCIENT PALM: short-range shockwave
      if (!f.did && f.t >= 150) {
        f.did = true; ring(f.x + f.face * 34, FY - 52, 16, 190, "#ffffff"); ring(f.x + f.face * 34, FY - 52, 10, 110, "#d8f2ff"); shake = Math.max(shake, 2);
        if ((v.x - f.x) * f.face >= 0 && d <= S.palm.range + v.half && v.y <= RR.palmVsAir) hit(f, v, { dmg: S.palm.dmg, knock: S.palm.knock, stop: big.stop, shake: big.shake, special: true });
      }
      if (f.t >= 460) endSpecial(f);
    } else if (f.id === "student_yellow") {             // HYPE RUSH: dash in, three quick punches
      if (sp.ph === 0) {
        move(f, v, f.face * S.rush.speed * dt / 1000);
        f.dustT -= dt; if (f.dustT <= 0) { f.dustT = 60; dust(f.x - f.face * 8, 1); }
        if (d <= T.punch.reach + v.half - 4 || f.t >= 700) { sp.ph = 1; sp.pt = 0; }
      } else {
        sp.pt += dt;
        if (sp.n < S.rush.hits && sp.pt >= sp.n * 130) {
          sp.n++; move(f, v, f.face * 4);
          if (Math.abs(v.x - f.x) <= T.punch.reach + v.half + 6 && v.y <= RR.punchVsAir) hit(f, v, { dmg: S.rush.dmg, knock: S.rush.knock, stop: 50, shake: 1, special: true, kind: "punch" });
        }
        if (sp.pt >= S.rush.hits * 130 + 110) endSpecial(f);
      }
    } else if (f.id === "student_red") {                // BLUR STRIKE: vanish, appear behind, kick
      if (sp.ph === 0 && f.t >= 120) {
        sp.ph = 1; spark(f.x, FY - 40, "puff", 14);
        var gap = f.half + v.half + 6, bx = v.x - v.face * gap;
        if (bx < T.wallL || bx > T.wallR) bx = v.x + v.face * gap;
        f.x = clampX(bx); f.face = v.x >= f.x ? 1 : -1;
        spark(f.x, FY - 40, "puff", 14);
      }
      if (sp.ph === 1 && !f.did && f.t >= 300) { f.did = true; hit(f, v, { dmg: S.blur.dmg, knock: S.blur.knock, stop: big.stop, shake: big.shake, special: true, unblockable: true, kind: "kick" }); }
      if (f.t >= 620) endSpecial(f);
    } else if (f.id === "student_green") {              // THE WALL: ground stomp
      if (!f.did && f.t >= 220) {
        f.did = true; shake = Math.max(shake, 6); dust(f.x, 6);
        for (k = 0; k < 14; k++) part(f.x, FY - 2, (k % 2 ? 1 : -1) * rnd(120, 330), rnd(-50, -10), rnd(260, 460), 3, k % 3 ? "#d8cba6" : "#ffffff", 120);
        if (d <= S.stomp.range + v.half && v.y <= RR.lowVsAir) hit(f, v, { dmg: S.stomp.dmg, knock: S.stomp.knock, stop: big.stop, shake: 6, special: true });
        else djSfx("kick");
      }
      if (f.t >= 620) endSpecial(f);
    } else if (f.id === "dog") {                        // ZOOMIES: back and forth, hitting on each pass
      var before = f.x - v.x;
      f.x += sp.dir * S.zoomies.speed * dt / 1000; f.face = sp.dir;
      f.dustT -= dt; if (f.dustT <= 0) { f.dustT = 50; dust(f.x - sp.dir * 8, 1); }
      if (!sp.tagged && before * (f.x - v.x) <= 0) { sp.tagged = true; if (v.y <= RR.kickVsAir) hit(f, v, { dmg: S.zoomies.dmg, knock: S.zoomies.knock, dir: sp.dir, stop: 60, shake: 2, special: true }); }
      if (f.x <= T.wallL || f.x >= T.wallR) { f.x = clampX(f.x); sp.dir = -sp.dir; sp.n++; sp.tagged = false; if (sp.n >= S.zoomies.passes) { endSpecial(f); f.face = v.x >= f.x ? 1 : -1; } }
    } else endSpecial(f);
  }
  // one step of a fighter doing what it was asked: i = { dir, punch, kick, block, special, jump, duck }
  function act(f, v, i, dt) {
    if (f.st === "jump") {                               // in the air: one jump attack per jump
      if ((i.punch || i.kick) && !f.airUsed) { f.airUsed = true; f.air = { kind: i.punch ? "airPunch" : "airKick", t: 0, did: false }; if (!i.punch) djSfx("kick"); return i.punch ? "punch" : "kick"; }
      return "";
    }
    var free = isFree(f), early = (f.st === "punch" || f.st === "kick") && f.t < 90 && !f.did;
    if (i.special && f.meter >= T.meterMax && (free || early)) { startSpecial(f, v); return "special"; }
    if (!free) return "";
    f.face = v.x >= f.x ? 1 : -1;                        // always face the opponent
    if (i.jump) { startJump(f, i.dir); return "jump"; }
    if (i.duck) {                                        // ducking: no walking; J / K are the low attacks
      if (i.punch) { start(f, "lowPunch"); return "punch"; }
      if (i.kick) { start(f, "lowKick"); return "kick"; }
      f.st = "duck"; return "duck";
    }
    if (i.block) { f.st = "block"; return "block"; }
    if (i.punch) { start(f, "punch"); return "punch"; }
    if (i.kick) { start(f, "kick"); return "kick"; }
    if (i.dir) {
      f.st = "walk"; move(f, v, i.dir * f.speed * dt / 1000);
      f.dustT -= dt; if (f.dustT <= 0) { f.dustT = 240; dust(f.x - i.dir * 6, 1); }
    } else f.st = "idle";
    return "";
  }
  function update(f, v, dt) {
    f.t += dt;
    if (f.white > 0) f.white -= dt;
    if (f.safe > 0) f.safe -= dt;
    if (f.kb > 0) { var d = Math.min(f.kb, Math.max(0.6, f.kb * 0.25)); f.x = clampX(f.x + f.kbDir * d); f.kb -= d; }
    if (f.y > 0) {                                       // in the air: a proper arc with gravity
      f.vy -= GRAV * dt / 1000; f.y += f.vy * dt / 1000;
      if (f.st === "jump") {
        f.x = clampX(f.x + f.jvx * dt / 1000);
        f.face = v.x >= f.x ? 1 : -1;                    // cross-up: flips as it passes over the opponent
        if (f.air) {
          var J = T[f.air.kind]; f.air.t += dt;
          if (!f.air.did && f.air.t >= 40 && f.air.t <= J.activeMs && swing(f, v, f.air.kind)) f.air.did = true;
        }
      }
      if (f.y <= 0) {                                    // landing: dust, and both turn to face each other
        f.y = 0; f.vy = 0; f.jvx = 0; f.air = null; f.airUsed = false; dust(f.x, 3);
        if (f.st === "jump") { setIdle(f); if (phase === "fight") faceEachOther(f, v); }
      }
    }
    if (f.st === "punch" || f.st === "kick" || f.st === "lowPunch" || f.st === "lowKick") {
      var A = T[f.st], was = f.st;
      if (f.t < A.hitAt && A.lunge) move(f, v, f.face * A.lunge * dt / A.hitAt);
      if (!f.did && f.t >= A.hitAt) { f.did = true; swing(f, v, f.st); }
      if (f.t >= A.ms && f.st === was) setIdle(f);
    } else if (f.st === "hit") {
      if (f.t >= T.hitstun && !(phase === "ko" && f === loser)) { if (f.y > 0) { f.st = "jump"; f.airUsed = true; f.jvx = 0; } else setIdle(f); }
    } else if (f.st === "down") { if (f.t >= T.knockdown.downMs) { setIdle(f); f.safe = T.knockdown.safeMs; } }
    else if (f.st === "special") special(f, v, dt);
    else if (f.st === "counter") {
      if (Math.random() < 0.3) part(f.x + rnd(-14, 14), FY - rnd(6, 70), 0, -30, 260, 2, "#7fd0ff", 0);
      if (f.t >= S.counter.ms) endSpecial(f);
    }
  }

  // ---------- CPU: approach, attack in range, back off, block, jump, duck ----------
  function aiIntent(f, v, dt) {
    var i = { dir: 0, punch: false, kick: false, block: false, special: false, jump: false, duck: false }, b = f.ai, cf = f.cfg.ai || DEMO_AI;
    var d = Math.abs(v.x - f.x), toward = v.x >= f.x ? 1 : -1, free = isFree(f);
    var pr = T.punch.reach * f.reach + v.half, kr = T.kick.reach * f.reach + v.half, lr = T.lowKick.reach * f.reach + v.half;
    if (f.st === "jump") {                                // in the air: throw the jump attack on the way down, when close
      if (b.airAtk && !f.airUsed && f.vy < 0 && d <= T.airKick.reach * f.reach + v.half + 6 && f.y <= 70) { i[b.airAtk] = true; b.airAtk = null; }
      return i;
    }
    // sees an attack coming: duck under a punch, block, or jump a low attack, after its reaction time
    var vAtk = (v.st === "punch" || v.st === "kick" || v.st === "lowPunch" || v.st === "lowKick") && !v.did && d <= T[v.st].reach * v.reach + f.half + 10;
    var vAir = v.st === "jump" && v.air && !v.air.did && d <= 70;
    var threat = vAtk || vAir;
    if (threat && !b.seen) {
      b.seen = true;
      if (vAtk && (v.st === "lowPunch" || v.st === "lowKick")) { if (Math.random() < cf.block * 0.7) b.jump = { at: cf.reaction * 0.3, dir: 0 }; }
      else if (v.st === "punch" && Math.random() < (cf.duck || 0)) b.duckT = cf.reaction * 0.3 + 320;
      else if (Math.random() < cf.block) b.blockIn = cf.reaction * 0.35;
    }
    if (!threat) b.seen = false;
    if (b.jump) { b.jump.at -= dt; if (b.jump.at <= 0 && free) { i.jump = true; i.dir = b.jump.dir; b.airAtk = b.jump.atk || null; b.jump = null; return i; } }
    if (b.blockIn >= 0) { b.blockIn -= dt; if (b.blockIn < 0) b.blockT = 320; }
    if (b.blockT > 0) { b.blockT -= dt; i.block = true; return i; }
    if (b.duckT > 0) {                                    // ducking, maybe with a low attack queued
      b.duckT -= dt; i.duck = true;
      if (b.low && free && d <= (b.low === "kick" ? lr : T.lowPunch.reach * f.reach + v.half)) { i[b.low] = true; b.low = null; }
      return i;
    }
    b.low = null;
    // special: when the meter is full and the player is in range (Whiskey fires the moment it is ready)
    if (f.meter >= T.meterMax && free) {
      var ok = f.id === "master" ? (d <= S.palm.range + v.half - 6 && v.st !== "block")
        : f.id === "student_green" ? d <= S.stomp.range
        : f.id === "student_blue" ? d <= kr + 24
        : f.id === "student_yellow" ? d <= 230
        : f.id === "shrihaan" ? d >= 60 : true;
      if (ok) { i.special = true; return i; }
    }
    if (b.queue.length && free) {                        // rest of a punch, punch, kick
      if (d > kr) b.queue = [];
      else if (b.queue[0] === "punch" && d > pr) { i.dir = toward; return i; }
      else { i[b.queue.shift()] = true; return i; }
    }
    b.next -= dt;
    if (b.next <= 0) {
      b.next = cf.reaction * rnd(0.7, 1.3); b.dir = 0;
      var r = Math.random();
      if (cf.chaos && Math.random() < cf.chaos) {        // Whiskey: something random
        var pick = Math.floor(Math.random() * 4);
        if (pick === 0) b.dir = -toward; else if (pick === 1) b.dir = toward; else if (d <= kr) b.atk = pick === 2 ? "punch" : "kick"; else b.dir = toward;
      } else if (d <= lr) {
        var jmp = cf.jump || 0, lowp = cf.low || 0;
        if (cf.cross && d <= pr + 6 && Math.random() < cf.cross * 0.35) b.jump = { at: 0, dir: toward, atk: "kick" };       // cross-up: jump over, kick on the way down
        else if (cf.cross && v.st === "block") { b.duckT = 520; b.low = "kick"; }                                        // punish blocking with a sweep
        else if (Math.random() < jmp * 0.35) b.jump = { at: 0, dir: Math.random() < 0.5 ? 0 : (Math.random() < 0.6 ? toward : -toward), atk: Math.random() < 0.7 ? "kick" : "punch" };
        else if (r < cf.aggression) {
          if (Math.random() < lowp) { b.duckT = 520; b.low = v.st === "block" || Math.random() < 0.5 ? "kick" : "punch"; }   // low punch or sweep
          else if (d <= pr && Math.random() < cf.combo) { b.atk = "punch"; b.queue = ["punch", "kick"]; }
          else if (d <= kr) b.atk = d <= pr && Math.random() < 0.6 ? "punch" : "kick";
          else b.dir = toward;
        } else if (r < cf.aggression + (1 - cf.aggression) * 0.6) b.dir = -toward;     // back off
        else b.blockT = 260;                                                           // cover up
      } else if (Math.random() < (cf.jump || 0) * 0.5 && d <= 170) b.jump = { at: 0, dir: toward, atk: "kick" };   // jump in with a kick
      else b.dir = r < 0.2 + 0.8 * cf.aggression ? toward : (r < 0.92 ? 0 : -toward);   // approach
    }
    if (b.atk && free) { i[b.atk] = true; b.atk = null; return i; }
    if (b.dir === toward && d <= pr - 4) b.dir = 0;
    i.dir = b.dir;
    return i;
  }
  var calm = false;   // test hook: the CPU stands still (or holds a given input)
  function playerIntent() {
    var i = { dir: (keys.right ? 1 : 0) - (keys.left ? 1 : 0), block: !!keys.block, punch: press.punch > 0, kick: press.kick > 0, special: press.special > 0,
      jump: press.jump > 0, duck: !!keys.duck };
    if (i.special && P.meter >= T.meterMax) { i.punch = false; i.kick = false; }
    return i;
  }

  // ---------- the match: one round decides it ----------
  function endMatch() {
    if (h.onRound) h.onRound({ ms: T.roundTime * 1000 - timer, winner: winner ? winner.id : null, php: P.hp, ehp: E.hp });
    phase = "over";
    if (doneSent) return;
    doneSent = true;
    if (winner) h.onDone(winner === P ? "win" : "lose");
    else drawMenu();                                       // exactly level at the bell: a draw, nobody wins
  }
  function startMatch() {                                  // after the controls screen: straight to READY?
    if (phase !== "controls") return;
    closeOv(); keys = {};
    phase = "round"; phaseT = 0; banner = { text: "READY?", age: 0, t: 1000, scale: 4, color: "#F3E6D0" };
  }
  function preTick() {                                     // the controls screen counts down, then starts the fight by itself
    var left = Math.max(0, Math.ceil((T.controlsMs - phaseT) / 1000));
    if (ov && ov.count && ov.left !== left) { ov.left = left; ov.count.textContent = "STARTING IN " + left + "..."; }
    if (phaseT >= T.controlsMs) startMatch();
  }
  function step(rdt) {
    press.punch -= rdt; press.kick -= rdt; press.special -= rdt; press.jump -= rdt;
    if (flash > 0) flash -= rdt;
    if (dark > 0) dark -= rdt;
    if (banner) { banner.age += rdt; if (banner.age >= banner.t) banner = null; }
    if (combo[0] > 0) combo[0] -= rdt;
    if (combo[1] > 0) combo[1] -= rdt;
    if (shake > 0) shake = Math.max(0, shake - rdt * 0.014);
    [P, E].forEach(function (f) { if (f.barFlash > 0) f.barFlash -= rdt; });
    if (freeze > 0) { freeze -= rdt; return; }             // hit-stop / special freeze: nothing moves
    var dt = rdt * slow, k;
    now += dt; phaseT += rdt;
    if (phase === "controls") preTick();
    else if (phase === "intro") {                          // walk in from the edges
      var arrived = 0;
      [[P, T.startL], [E, T.startR]].forEach(function (pr) {
        var f = pr[0], d = Math.max(90, f.speed * 1.6) * dt / 1000, gap = pr[1] - f.x;
        if (Math.abs(gap) <= d) { f.x = pr[1]; f.st = "idle"; arrived++; }
        else { f.x += (gap > 0 ? 1 : -1) * d; f.st = "walkin"; f.dustT -= dt; if (f.dustT <= 0) { f.dustT = 200; dust(f.x, 1); } }
      });
      if (arrived === 2) { phase = "round"; phaseT = 0; banner = { text: "READY?", age: 0, t: 1000, scale: 4, color: "#F3E6D0" }; }
    } else if (phase === "round") {
      if (phaseT >= 1000) { phase = "fight"; phaseT = 0; banner = { text: "FIGHT!", age: 0, t: 700, scale: 4, color: "#ffd25a" }; flash = 140; djSfx("fight"); tiltZero = DJ_TILT.x; }
    } else if (phase === "fight") {
      timer -= dt;
      var did = act(P, E, h.demo ? aiIntent(P, E, dt) : playerIntent(), dt);
      if (did === "punch") press.punch = 0; else if (did === "kick") press.kick = 0; else if (did === "jump") press.jump = 0; else if (did === "special") press.punch = press.kick = press.special = 0;
      act(E, P, calm ? (calm === true ? { dir: 0 } : calm) : aiIntent(E, P, dt), dt);
      update(P, E, dt); update(E, P, dt);
      if (!P.inv && !E.inv && phase === "fight" && P.y <= 0 && E.y <= 0) {   // on the ground they never overlap (landing on top nudges both apart)
        var gap2 = E.x - P.x, min = P.half + E.half;
        if (Math.abs(gap2) < min) { var push = (min - Math.abs(gap2)) / 2, sg = gap2 >= 0 ? 1 : -1; P.x = clampX(P.x - sg * push); E.x = clampX(E.x + sg * push); }
      }
      for (k = shots.length - 1; k >= 0; k--) {
        var s = shots[k], tg = s.own === P ? E : P;
        s.x += s.vx * dt / 1000;
        if (Math.random() < 0.6) part(s.x - (s.vx > 0 ? 8 : -8), s.y + rnd(-4, 4), -s.vx * 0.1, rnd(-20, 20), 200, 2, Math.random() < 0.5 ? "#ff7a1a" : "#ffd25a", 0);
        if (!tg.inv && Math.abs(s.x - tg.x) <= 8 + tg.half && !isLow(tg) && tg.y <= RR.fireballVsAir && tg.st !== "down" && tg.safe <= 0) { hit(s.own, tg, { dmg: S.fireball.dmg, knock: S.fireball.knock, dir: s.vx > 0 ? 1 : -1, stop: S.stop, shake: S.shake, special: true }); shots.splice(k, 1); }
        else if (s.x < -20 || s.x > W + 20) shots.splice(k, 1);
      }
      if (timer <= 0 && phase === "fight") {               // TIME: more health wins
        timer = 0; phase = "time"; phaseT = 0; shots = [];
        winner = P.hp > E.hp ? P : (E.hp > P.hp ? E : null); loser = winner === P ? E : (winner === E ? P : null);
        [P, E].forEach(function (f) { f.inv = false; f.sp = null; f.y = 0; f.vy = 0; f.air = null; setIdle(f); });
        if (winner) winner.st = "victory";
        banner = { text: winner ? "TIME!" : "DRAW", age: 0, t: 2200, scale: 4, color: "#F3E6D0" };
      }
    } else if (phase === "ko") {
      update(P, E, dt); update(E, P, dt);
      if (!koShown && phaseT >= T.ko.slowMs) {
        koShown = true; slow = 1; flash = 220; shake = 6; shots = [];
        banner = { text: "K.O.!", age: 0, t: T.ko.holdMs, scale: 5, color: "#fff3c4" };
        loser.st = "ko"; loser.kb = 0; loser.y = 0; loser.vy = 0; winner.st = "victory"; winner.sp = null; winner.inv = false; winner.y = 0; winner.vy = 0; winner.air = null; winner.face = loser.x >= winner.x ? 1 : -1;
        djSfx("ko");
      }
      if (phaseT >= T.ko.slowMs + T.ko.holdMs) endMatch();
    } else if (phase === "time") {
      if (phaseT >= 2200) endMatch();
    }
    for (k = parts.length - 1; k >= 0; k--) {
      var p = parts[k];
      p.life -= dt; if (p.life <= 0) { parts.splice(k, 1); continue; }
      p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; p.vy += p.g * dt / 1000;
      if (p.y > FY) { p.y = FY; p.vy = 0; }
    }
    [P, E].forEach(function (f) {                          // damage trail: waits, then drains slowly
      if (f.trailWait > 0) f.trailWait -= dt; else if (f.trail > f.hp) f.trail = Math.max(f.hp, f.trail - 34 * dt / 1000);
    });
  }

  // ---------- drawing (everything lands on whole pixels of the 480 x 270 canvas) ----------
  function frameOf(f) {
    var walk = Math.floor(now / 140) % 2 ? "walk2" : "walk1";
    if (f.st === "walkin" || f.st === "walk") return walk;
    if (f.st === "special") {
      if (f.id === "dog") return Math.floor(now / 70) % 2 ? "walk2" : "walk1";
      if (f.id === "student_yellow") return f.sp && f.sp.ph === 0 ? walk : "punch";
      if (f.id === "student_red") return f.sp && f.sp.ph === 1 ? "kick" : "punch";
      return "punch";
    }
    if (f.st === "counter") return "block";
    if (f.st === "jump") return f.air && f.air.t <= T[f.air.kind].activeMs + 60 ? (f.air.kind === "airPunch" ? "jump_punch" : "jump_kick") : "jump";
    if (f.st === "duck") return "duck";
    if (f.st === "lowPunch") return "low_punch";
    if (f.st === "lowKick") return "low_kick";
    if (f.st === "down") return "ko";
    if (f.st === "idle") return Math.floor((now + (f === E ? 200 : 0)) / 400) % 2 ? "idle2" : "idle1";
    return f.st;                                           // punch, kick, block, hit, ko, victory
  }
  function drawFighter(f, sx, sy) {
    var img = h.frameCanvas(f.id, frameOf(f), f.face < 0, f.white > 0 ? "white" : "normal"), up = Math.round(f.y);
    if (up > 2) { var sw = Math.max(10, 30 - Math.round(up / 6)); c.fillStyle = "rgba(18, 13, 9, 0.35)"; c.fillRect(Math.round(f.x) - sw / 2 + sx, FY - 2 + sy, sw, 3); }   // shadow under a jump
    if (f.safe > 0 && Math.floor(now / 60) % 2) return;         // getting up: blinks while it can't be hit
    c.drawImage(img, Math.round(f.x) - PW / 2 + sx, FY - up - (FT.feet + 1) + sy);
    if (f.st === "counter" && Math.floor(now / 90) % 2) { c.fillStyle = "#7fd0ff"; c.fillRect(Math.round(f.x) - 20 + sx, FY - 78 + sy, 40, 2); c.fillRect(Math.round(f.x) - 20 + sx, FY + sy, 40, 2); }
  }
  function bar(x, f, left) {                               // 180 x 10; the empty part grows from the centre outwards
    var w = 180, y = 14, r = f.hp / T.hp, hw = Math.round(w * r), tw = Math.round(w * f.trail / T.hp);
    c.fillStyle = "#120d09"; c.fillRect(x - 2, y - 2, w + 4, 14);
    c.fillStyle = "#F3E6D0"; c.fillRect(x - 1, y - 1, w + 2, 12);
    c.fillStyle = "#2a1c12"; c.fillRect(x, y, w, 10);
    if (tw > hw) { c.fillStyle = f.barFlash > 0 ? "#ffffff" : "#b0301c"; c.fillRect(left ? x + hw : x + w - tw, y, tw - hw, 10); }
    c.fillStyle = r < 0.25 ? "#e23c2c" : (r < 0.5 ? "#f2c230" : "#3fd35a");
    c.fillRect(left ? x : x + w - hw, y, hw, 10);
    c.fillStyle = r < 0.25 ? "#ff8a7a" : (r < 0.5 ? "#ffe680" : "#9af0a6");
    c.fillRect(left ? x : x + w - hw, y + 1, hw, 2);
  }
  function meter(x, f, left) {                             // special meter: thin bar, flashes when full
    var w = 100, y = 258, mw = Math.round(w * f.meter / T.meterMax), full = f.meter >= T.meterMax, blink = Math.floor(ht / 120) % 2;
    djText(c, "SPECIAL", left ? x : x + w, 248, 1, full && blink ? "#ffffff" : "#F3E6D0", left ? "left" : "right", "#120d09");
    c.fillStyle = "#120d09"; c.fillRect(x - 1, y - 1, w + 2, 6);
    c.fillStyle = "#2a1c12"; c.fillRect(x, y, w, 4);
    c.fillStyle = full ? (blink ? "#ffffff" : "#ffd25a") : "#ff7a1a";
    c.fillRect(left ? x : x + w - mw, y, mw, 4);
  }
  var MUTE = { x: 455, y: 246, w: 20, h: 20 };
  function hud() {
    djText(c, P.cfg.name, 32, 4, 1, "#F3E6D0", "left", "#120d09");
    djText(c, E.cfg.name, 448, 4, 1, "#F3E6D0", "right", "#120d09");
    bar(32, P, true); bar(268, E, false);
    var secs = Math.max(0, Math.ceil(timer / 1000)), txt = (secs < 10 ? "0" : "") + secs;
    c.fillStyle = "#120d09"; c.fillRect(220, 4, 40, 29);
    c.fillStyle = "#F3E6D0"; c.fillRect(221, 5, 38, 27);
    c.fillStyle = "#1a120c"; c.fillRect(222, 6, 36, 25);
    djText(c, txt, 241, 8, 3, secs <= 10 ? "#ff5a3a" : "#ffd25a", "center");
    meter(32, P, true); meter(348, E, false);
    if (combo[0] > 0) djText(c, "3 HIT COMBO!", 32, 64, 2, "#ffd25a", "left", "#120d09");
    if (combo[1] > 0) djText(c, "3 HIT COMBO!", 448, 64, 2, "#ffd25a", "right", "#120d09");
    // mute toggle (bottom right corner)
    c.fillStyle = "#120d09"; c.fillRect(458, 249, 14, 14);
    c.fillStyle = "#F3E6D0"; c.fillRect(460, 254, 3, 4); c.fillRect(463, 252, 2, 8); c.fillRect(465, 251, 1, 10);
    if (DOJO_SOUND.on) { c.fillRect(467, 254, 1, 4); c.fillRect(469, 252, 1, 8); }
    else { c.fillStyle = "#ff5a3a"; c.fillRect(467, 253, 1, 1); c.fillRect(468, 254, 1, 1); c.fillRect(469, 255, 1, 1); c.fillRect(470, 256, 1, 1); c.fillRect(470, 253, 1, 1); c.fillRect(469, 254, 1, 1); c.fillRect(468, 255, 1, 1); c.fillRect(467, 256, 1, 1); c.fillRect(468, 256, 1, 1); c.fillRect(469, 256, 1, 1); }
  }
  function draw() {
    var sx = 0, sy = 0, k;
    if (shake > 0.4 && !paused) { sx = Math.round(rnd(-shake, shake)); sy = Math.round(rnd(-shake, shake) * 0.6); }
    c.globalAlpha = 1;
    c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
    if (bgOk) c.drawImage(bg, sx, sy);                      // the stage, 1:1
    if (h.ready()) {
      var front = (E.st === "punch" || E.st === "kick" || E.st === "special" || E.st === "lowPunch" || E.st === "lowKick" || E.y > 0) ? E : P, back = front === P ? E : P;
      drawFighter(back, sx, sy); drawFighter(front, sx, sy);
    }
    for (k = 0; k < shots.length; k++) {                    // HOT TAKE fireball
      var s = shots[k], fx = Math.round(s.x) + sx, fy = s.y + sy, fl = Math.floor(now / 60) % 2;
      c.fillStyle = "#c8541a"; c.fillRect(fx - 7 - fl, fy - 7, 14 + fl * 2, 14);
      c.fillStyle = "#ff7a1a"; c.fillRect(fx - 6, fy - 6 - fl, 12, 12 + fl * 2);
      c.fillStyle = "#ffd25a"; c.fillRect(fx - 4, fy - 4, 8, 8);
      c.fillStyle = "#ffffff"; c.fillRect(fx - 2, fy - 2, 4, 4);
    }
    for (k = 0; k < parts.length; k++) { var p = parts[k]; c.fillStyle = p.color; c.fillRect(Math.round(p.x) + sx, Math.round(p.y) + sy, p.size, p.size); }
    if (dark > 0) {                                         // special: darken everything but the fighter using it
      c.fillStyle = "rgba(0, 0, 0, 0.6)"; c.fillRect(0, 0, W, H);
      if (h.ready()) [P, E].forEach(function (f) { if (f.st === "special" || f.st === "counter") drawFighter(f, sx, sy); });
    }
    hud();
    if (banner) {                                           // slams in: two sizes too big, then down in whole steps
      var sc = banner.scale + Math.max(0, 2 - Math.floor(banner.age / 50));
      djText(c, banner.text, 240, 118 - Math.floor(7 * sc / 2), sc, banner.color, "center", "#120d09");
    }
    if (flash > 0) { c.globalAlpha = flash > 90 ? 0.9 : 0.45; c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  }
  // copy to the screen: canvas sized in device pixels, largest whole-number scale, centred on black
  function blit() {
    var t = win.performance.now();
    if (t - lastMeasure > 250 || !vctx) {
      lastMeasure = t;
      var r = cv.getBoundingClientRect(), e = Math.max(0.2, Math.min(4, (r.width > 0 ? r.width / (cv.offsetWidth || 1920) : 1) * (win.DEVICE ? win.DEVICE.dpr() : (win.devicePixelRatio || 1))));
      if (Math.abs(e - eff) > 0.0005 || !vctx) {
        eff = e; cv.width = Math.round(1920 * eff); cv.height = Math.round(1080 * eff);
        vctx = cv.getContext("2d");
        vctx.imageSmoothingEnabled = false; vctx.webkitImageSmoothingEnabled = false; vctx.mozImageSmoothingEnabled = false; vctx.msImageSmoothingEnabled = false;
        K = Math.max(1, Math.floor(Math.min(cv.width / W, cv.height / H) + 0.0001));
        OX = Math.floor((cv.width - W * K) / 2); OY = Math.floor((cv.height - H * K) / 2);
        vctx.fillStyle = "#000"; vctx.fillRect(0, 0, cv.width, cv.height);
        placePz();
      }
    }
    vctx.drawImage(buf, 0, 0, W, H, OX, OY, W * K, H * K);
  }

  // ---------- pause: a pixel button under the timer, Escape, and a menu of real HTML buttons above the canvas ----------
  function audio(on) { var ac = DOJO_SOUND.ctx; if (!ac) return; try { if (on) ac.resume(); else ac.suspend(); } catch (e) {} }
  function setPause(v) {
    if (dead || leaving || v === paused) return;
    if (v && (phase === "over" || phase === "controls")) return;
    paused = v; keys = {}; realLast = 0;
    audio(!v);                                             // sounds freeze too
    if (v) pauseMenu(0); else closeOv();
  }
  function closeOv() { if (ov) { ov.root.remove(); ov = null; } }
  function overlay(kind, cls, label) {
    closeOv();
    var root = h.el("div", "dj-ov" + (cls ? " " + cls : "") + (h.touch ? " big" : ""), h.stage);
    root.setAttribute("role", "dialog"); root.setAttribute("aria-label", label);
    root.addEventListener("pointerdown", function (e) { e.stopPropagation(); });   // nothing reaches the canvas or the touch pads
    ov = { kind: kind, root: root, sel: 0, btns: [], keyFn: null };
    return ov;
  }
  function goOut(fn) { leaving = true; if (ov) { ov.root.textContent = ""; ov.keyFn = null; } fn(); }   // the dark backdrop stays while the screen wipes
  // a stack (or row) of pixel buttons with a blinking cursor on the selected one; mouse, touch and keyboard
  function menu(kind, title, items, opt) {
    var o = overlay(kind, "", title), box = h.el("div", "dj-menu", o.root);
    h.el("div", "dj-mtitle" + (opt.small ? " sm" : ""), box, title);
    var list = h.el("div", opt.row ? "dj-mrow" : "dj-mlist", box);
    function pick(i) { o.sel = i; o.btns.forEach(function (b, n) { b.classList.toggle("sel", n === i); }); }
    items.forEach(function (it, i) {
      var b = h.el("button", "dj-mb", list);
      b.type = "button";
      h.el("span", "dj-cur", b, "▶");
      h.el("span", "", b, it[0]);
      b.addEventListener("pointerenter", function () { if (ov === o) pick(i); });
      b.addEventListener("focus", function () { if (ov === o) pick(i); });
      b.addEventListener("click", function (e) { e.preventDefault(); if (ov === o && o.keyFn) { pick(i); it[1](); } });
      o.btns.push(b);
    });
    pick(opt.sel || 0);
    o.keyFn = function (k) {
      var n = items.length, back = opt.row ? ["ArrowLeft", "a", "ArrowUp", "w"] : ["ArrowUp", "w"], fwd = opt.row ? ["ArrowRight", "d", "ArrowDown", "s"] : ["ArrowDown", "s"];
      if (back.indexOf(k) >= 0) pick((o.sel + n - 1) % n);
      else if (fwd.indexOf(k) >= 0) pick((o.sel + 1) % n);
      else if (k === "Enter" || k === " ") items[o.sel][1]();
      else if (k === "Escape" && opt.esc) opt.esc();
    };
    return o;
  }
  function pauseMenu(sel) {
    menu("pause", "PAUSED", [
      ["RESUME", function () { setPause(false); }],
      ["CONTROLS", function () { controlsPanel(false); }],
      ["BACK TO CHARACTER SELECT", function () { confirmLeave(2, h.onSelect); }],
      ["QUIT", function () { confirmLeave(3, h.onLeave); }]
    ], { sel: sel, esc: function () { setPause(false); } });
  }
  function confirmLeave(from, go) {                        // ends the match: no win or loss is recorded
    menu("confirm", "LEAVE THIS FIGHT?", [
      ["YES", function () { goOut(go); }],
      ["NO", function () { pauseMenu(from); }]
    ], { sel: 1, row: true, small: true, esc: function () { pauseMenu(from); } });
  }
  function drawMenu() {
    menu("draw", "DRAW", [
      ["REMATCH", function () { goOut(h.onRematch); }],
      ["BACK TO CHARACTER SELECT", function () { goOut(h.onSelect); }]
    ], {});
  }
  // ---------- the controls screen (from the pause menu, and before the first fight of a visit) ----------
  var ARROWS = { ">": 0, "v": 1, "<": 2, "^": 3 };
  function keycap(parent, t) {
    var k = h.el("span", "dj-key", parent);
    if (ARROWS[t] != null) k.innerHTML = djArrowSvg(ARROWS[t]);
    else if (t === "||") h.el("b", "dj-bars", k);
    else k.textContent = t;
    return k;
  }
  function krow(parent, label, bits, note) {                // "#X" is a key, anything else is plain text
    var r = h.el("div", "dj-kr", parent), v;
    h.el("div", "dj-kl", r, label);
    v = h.el("div", "dj-kv", r);
    bits.forEach(function (b) { if (b.charAt(0) === "#") keycap(v, b.slice(1)); else h.el("span", "", v, b); });
    if (note) h.el("div", "dj-kn", v, note);
  }
  function keyboardCol(c) {
    h.el("div", "dj-cp-h", c, "KEYBOARD");
    krow(c, "MOVE", ["#A", "/", "#D", "OR", "#<", "/", "#>"]);
    krow(c, "JUMP", ["#W", "OR", "#^"], "HOLD A DIRECTION TO JUMP FORWARD OR BACK");
    krow(c, "DUCK", ["#S", "OR", "#v", "(HOLD)"]);
    krow(c, "PUNCH", ["#J"]);
    krow(c, "KICK", ["#K"]);
    krow(c, "BLOCK", ["#L", "(HOLD)"]);
    krow(c, "SPECIAL", ["#J", "+", "#K"], "WHEN THE METER IS FULL");
    krow(c, "IN THE AIR", ["#J", "JUMP PUNCH", "#K", "JUMP KICK"]);
    krow(c, "DUCKING", ["#J", "LOW PUNCH", "#K", "SWEEP"]);
    krow(c, "PAUSE", ["#ESC"]);
  }
  function touchCol(c) {                                   // phones and tablets: the on-screen buttons instead of the keyboard
    h.el("div", "dj-cp-h", c, "ON-SCREEN BUTTONS");
    var pic = h.el("div", "dj-tl", c), pad = h.el("div", "dj-tl-pad", pic), act = h.el("div", "dj-tl-act", pic);
    ["", "^", "", "<", "v", ">"].forEach(function (t) { if (t) keycap(pad, t); else h.el("span", "", pad); });
    ["SPECIAL", "BLOCK", "PUNCH", "KICK"].forEach(function (t) { keycap(act, t); });
    krow(c, "MOVE", ["#<", "/", "#>"]);
    krow(c, "JUMP", ["#^"], "HOLD A DIRECTION TO JUMP FORWARD OR BACK");
    krow(c, "DUCK", ["#v", "(HOLD)"]);
    krow(c, "BLOCK", ["#BLOCK", "(HOLD)"]);
    krow(c, "SPECIAL", ["#SPECIAL"], "WHEN THE METER IS FULL");
    krow(c, "IN THE AIR", ["#PUNCH", "JUMP PUNCH", "#KICK", "JUMP KICK"]);
    krow(c, "DUCKING", ["#PUNCH", "LOW PUNCH", "#KICK", "SWEEP"]);
    krow(c, "PAUSE", ["#||", "TOP CENTRE"]);
  }
  function tiltCol(c, o, pre) {                           // phones with a motion sensor: tilt and swipe to move, buttons to fight
    h.el("div", "dj-cp-h", c, "TILT CONTROLS");
    if (DJ_TILT.state === "ask") {                         // iPhone: motion needs permission, asked on this tap
      var en = h.el("button", "dj-cp-btn dj-cp-tilt", c, "TAP TO ENABLE TILT CONTROLS");
      en.type = "button";
      en.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        if (ov !== o) return;
        en.disabled = true;
        djTiltAsk(win, function () { if (!dead && ov === o) controlsPanel(pre); });
      });
    }
    var pic = h.el("div", "dj-tl", c), tl = h.el("div", "dj-tl-tilt", pic), act = h.el("div", "dj-tl-act", pic);
    keycap(tl, "<"); h.el("span", "dj-tl-word", tl, "TILT"); keycap(tl, ">");
    ["SPECIAL", "BLOCK", "PUNCH", "KICK"].forEach(function (t) { keycap(act, t); });
    krow(c, "MOVE", ["TILT THE PHONE LEFT / RIGHT"], "SMALL TILTS ARE IGNORED");
    krow(c, "JUMP", ["SWIPE UP ON THE LEFT HALF"], "TILT WHILE SWIPING TO JUMP FORWARD OR BACK");
    krow(c, "DUCK", ["SWIPE DOWN ON THE LEFT HALF", "(HOLD)"]);
    krow(c, "BLOCK", ["#BLOCK", "(HOLD)"]);
    krow(c, "SPECIAL", ["#SPECIAL"], "WHEN THE METER IS FULL");
    krow(c, "IN THE AIR", ["#PUNCH", "JUMP PUNCH", "#KICK", "JUMP KICK"]);
    krow(c, "DUCKING", ["#PUNCH", "LOW PUNCH", "#KICK", "SWEEP"]);
    krow(c, "PAUSE", ["#||", "TOP CENTRE"]);
  }
  function tipsCol(c) {
    h.el("div", "dj-cp-h", c, "TIPS");
    var l = h.el("div", "dj-tips", c);
    ["DUCK UNDER PUNCHES AND FIREBALLS.", "LOW ATTACKS CAN'T BE BLOCKED STANDING. JUMP OVER THEM.", "PUNCH, PUNCH, KICK = COMBO.", "LAND HITS TO FILL YOUR SPECIAL METER."]
      .forEach(function (t) { h.el("div", "dj-tip", l, t); });
    var sp = h.el("div", "dj-tip dj-tip-sp", l, "YOUR SPECIAL: ");
    h.el("span", "dj-spn", sp, P.cfg.special);
  }
  function controlsPanel(pre) {
    var o = overlay(pre ? "pre" : "controls", pre ? "pre" : "", "Controls");
    var close = pre ? startMatch : function () { pauseMenu(1); };   // from the pause menu, closing goes back to it
    var box = h.el("div", "dj-cp", o.root);
    h.el("div", "dj-cp-title", box, "CONTROLS");
    if (!pre) {                                            // from the pause menu: X (or Escape) goes back to it
      var x = h.el("button", "pixel-x dj-cp-x", box, "X");
      x.type = "button"; x.setAttribute("aria-label", "Close controls");
      x.addEventListener("click", function (e) { e.preventDefault(); if (ov === o) close(); });
    }
    o.root.addEventListener("click", function (e) { if (e.target === o.root && ov === o) close(); });   // a tap outside the panel
    var cols = h.el("div", "dj-cp-cols", box), left = h.el("div", "", cols), right = h.el("div", "", cols);
    if (!h.touch) keyboardCol(left);
    else if (DJ_TILT.state === "off") touchCol(left);      // no motion sensor, or permission denied: on-screen arrows
    else tiltCol(left, o, pre);
    tipsCol(right);
    if (pre) {
      var foot = h.el("div", "dj-cp-foot", box);
      o.count = h.el("div", "dj-cp-count", foot, "STARTING IN " + Math.ceil(T.controlsMs / 1000) + "...");
      o.left = Math.ceil(T.controlsMs / 1000);
      if (h.touch) {                                       // no Enter key on a phone
        var go = h.el("button", "dj-cp-btn dj-cp-start", foot, "TAP TO START");
        go.type = "button";
        go.addEventListener("click", function (e) { e.preventDefault(); if (ov === o) close(); });
      } else h.el("div", "dj-cp-go", foot, "PRESS ENTER TO START");
      o.keyFn = function (k) { if (k === "Enter") close(); };
    } else o.keyFn = function (k) { if (k === "Escape" || k === "Enter" || k === " ") close(); };
  }
  // the pause button: drawn in HUD pixels, centred just below the round timer
  var pz = h.el("button", "dj-pz" + (h.touch ? " big" : ""), h.stage), pzOn = null;
  pz.type = "button"; pz.setAttribute("aria-label", "Pause");
  h.el("i", "", pz);
  pz.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
  pz.addEventListener("click", function (e) { e.preventDefault(); try { pz.blur(); } catch (er) {} setPause(true); });
  function placePz() {
    var u = K / eff, bw = h.touch ? 40 : 28, bh = h.touch ? 26 : 20;   // whole HUD pixels, so it stays as crisp as the timer
    pz.style.setProperty("--u", u + "px");
    pz.style.left = (OX / eff + (240 - bw / 2) * u) + "px";
    pz.style.top = (OY / eff + 35 * u) + "px";
    pz.style.width = bw * u + "px"; pz.style.height = bh * u + "px";
  }
  function showPz() {
    var on = !ov && !leaving && phase !== "controls" && phase !== "over";
    if (on !== pzOn) { pzOn = on; pz.style.display = on ? "flex" : "none"; }
  }

  // ---------- input ----------
  function toggleSound() {
    DOJO_SOUND.on = !DOJO_SOUND.on;
    try { win.sessionStorage.setItem("shrihaan-dojo-sound", DOJO_SOUND.on ? "on" : "off"); } catch (e) {}
    djSfx("block");
  }
  function key(e, down) {
    var k = (e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key) || "";
    if (ov) {                                              // an overlay is open: its buttons get every key, the fight gets none
      if (k === "Enter" || k === " " || k === "Escape" || k.indexOf("Arrow") === 0) e.preventDefault();
      if (down && !e.repeat && ov.keyFn) ov.keyFn(k);
      return;
    }
    if (paused || leaving) return;
    if (k === "Escape") { if (down) { e.preventDefault(); setPause(true); } return; }
    var held = k === "a" || k === "ArrowLeft" ? "left" : (k === "d" || k === "ArrowRight" ? "right" : (k === "l" ? "block" : (k === "s" || k === "ArrowDown" ? "duck" : "")));
    if (held) { keys[held] = down; e.preventDefault(); return; }
    if (k === "w" || k === "ArrowUp") { e.preventDefault(); if (down && !e.repeat) press.jump = 140; return; }
    if (k === "j" || k === "k") {
      e.preventDefault();
      if (down && !e.repeat) {
        var t = win.performance.now();
        if (k === "j") { lastJ = t; press.punch = 140; } else { lastK = t; press.kick = 140; }
        if (Math.abs(lastJ - lastK) <= 90 || keys[k === "j" ? "kHeld" : "jHeld"]) press.special = 170;   // J + K together
      }
      keys[k + "Held"] = down;
    }
  }
  function onPointer(e) {
    var r = cv.getBoundingClientRect();
    if (!r.width) return;
    var bx = ((e.clientX - r.left) / r.width * cv.width - OX) / K, by = ((e.clientY - r.top) / r.height * cv.height - OY) / K;
    if (ov || paused) return;                              // while paused the canvas ignores input
    if (bx >= MUTE.x && bx <= MUTE.x + MUTE.w && by >= MUTE.y && by <= MUTE.y + MUTE.h) toggleSound();
  }
  function onBlur() { setPause(true); }                    // the tab or window loses focus: pause
  function onVis() { if (doc.hidden) onBlur(); }
  // Phones and tablets: turned to portrait mid-fight, the fight pauses; turned back, it carries on by itself
  // (only if the turn is what paused it; a fight paused from the menu stays paused).
  var turnPaused = false;
  function onTurn(D) {
    if (D.nudge) { if (!paused && !ov) { setPause(true); turnPaused = paused; } }
    else if (turnPaused) { turnPaused = false; if (paused && ov && ov.kind === "pause") setPause(false); }
  }
  if (win.DEVICE && win.DEVICE.touch) win.DEVICE.onChange(onTurn);
  cv.addEventListener("pointerdown", onPointer);
  win.addEventListener("blur", onBlur);
  doc.addEventListener("visibilitychange", onVis);

  // mobile only: action buttons bottom right; on the left, tilt + swipe (or the arrow pad when there's no motion sensor)
  var mode = null, leftCtl = null, tiltZero = null;
  function padBtn(wrap, label, cls, downFn, upFn) {
    var b = h.el("button", "dj-pb" + (cls ? " " + cls : ""), wrap, label);
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); b.classList.add("on"); try { b.setPointerCapture(e.pointerId); } catch (x) {} downFn(); });
    var up = function () { b.classList.remove("on"); if (upFn) upFn(); };
    b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }
  function swipeZone() {                                   // left half: swipe up = jump, swipe down and hold = duck
    var z = h.el("div", "dj-swipe", h.stage), sw = { id: null, y0: 0, jumped: false, ducking: false }, SWIPE = 24;
    z.setAttribute("aria-hidden", "true");
    z.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      if (sw.id != null) return;
      sw.id = e.pointerId; sw.y0 = e.clientY; sw.jumped = false; sw.ducking = false;
      try { z.setPointerCapture(e.pointerId); } catch (x) {}
    });
    z.addEventListener("pointermove", function (e) {
      if (e.pointerId !== sw.id) return;
      var dy = e.clientY - sw.y0;
      if (dy <= -SWIPE && !sw.jumped && !sw.ducking) { sw.jumped = true; press.jump = 140; }
      else if (dy >= SWIPE && !sw.jumped && !sw.ducking) { sw.ducking = true; keys.duck = true; }
    });
    var end = function (e) {
      if (e.pointerId !== sw.id) return;
      if (sw.ducking) keys.duck = false;
      sw.id = null; sw.ducking = false;
    };
    z.addEventListener("pointerup", end); z.addEventListener("pointercancel", end);
    z.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    return z;
  }
  function setMode(m) {
    if (m === mode) return;
    mode = m;
    if (leftCtl) { leftCtl.remove(); leftCtl = null; }
    keys.left = keys.right = keys.duck = false;
    if (m === "buttons") {
      leftCtl = h.el("div", "dj-pad l", h.stage);
      padBtn(leftCtl, "▲", "d u", function () { press.jump = 140; });
      padBtn(leftCtl, "◀", "d l1", function () { keys.left = true; }, function () { keys.left = false; });
      padBtn(leftCtl, "▼", "d", function () { keys.duck = true; }, function () { keys.duck = false; });
      padBtn(leftCtl, "▶", "d", function () { keys.right = true; }, function () { keys.right = false; });
    } else leftCtl = swipeZone();
  }
  function tiltTick() {                                    // the sensor drives left / right while the fight is on
    if (!h.touch) return;
    if (DJ_TILT.state === "wait" && Date.now() - DJ_TILT.since > DJ_TILT_NO_SENSOR_MS) DJ_TILT.state = "off";   // no readings: no sensor
    setMode(DJ_TILT.state === "on" || DJ_TILT.state === "wait" ? "tilt" : "buttons");
    if (mode !== "tilt" || phase !== "fight" || paused || ov || leaving || DJ_TILT.x == null) return;
    if (tiltZero == null) tiltZero = DJ_TILT.x;            // neutral = however the phone was held when the fight began
    var d = DJ_TILT.x - tiltZero;
    keys.left = d < -DJ_TILT_DEAD;
    keys.right = d > DJ_TILT_DEAD;
  }
  if (h.touch) {
    var prr = h.el("div", "dj-pad r", h.stage);
    padBtn(prr, "SPECIAL", "", function () { press.special = 200; });
    padBtn(prr, "BLOCK", "", function () { keys.block = true; }, function () { keys.block = false; });
    padBtn(prr, "PUNCH", "", function () { press.punch = 140; });
    padBtn(prr, "KICK", "", function () { press.kick = 140; });
  }

  if (phase === "controls") controlsPanel(true);

  return {
    tick: function () {
      if (dead) return;
      var t = win.performance.now(), rdt = realLast ? Math.min(100, t - realLast) : STEP;
      realLast = t;
      tiltTick();
      if (!paused) {
        ht += rdt;
        acc += rdt * speedUp;
        var n = 0, cap = 6 * speedUp;
        while (acc >= STEP && n < cap) { step(STEP); acc -= STEP; n++; }
        if (n >= cap) acc = 0;
      }
      draw(); blit(); showPz();
    },
    key: key,
    debug: function () { return { phase: phase, timer: timer, paused: paused, ov: ov ? ov.kind : null, sel: ov ? ov.sel : -1, leaving: leaving, p: { x: P.x, y: P.y, face: P.face, hp: P.hp, st: P.st, meter: P.meter, safe: P.safe }, e: { x: E.x, y: E.y, face: E.face, hp: E.hp, st: E.st, meter: E.meter, safe: E.safe }, scale: K, canvas: [cv.width, cv.height], sound: DOJO_SOUND.on }; },
    cheat: function (o) { if (o.calm != null) calm = o.calm; if (o.ex != null) E.x = o.ex; if (o.est) { E.st = o.est; E.t = 0; } if (o.pm != null) P.meter = o.pm; if (o.em != null) E.meter = o.em; if (o.ehp != null) E.hp = E.trail = o.ehp; if (o.php != null) P.hp = P.trail = o.php; },
    destroy: function () {
      dead = true;
      if (paused) audio(true);
      cv.removeEventListener("pointerdown", onPointer);
      win.removeEventListener("blur", onBlur);
      doc.removeEventListener("visibilitychange", onVis);
      if (win.DEVICE && win.DEVICE.offChange) win.DEVICE.offChange(onTurn);
    }
  };
}

// api = { game, bg, stacked, back() }. Returns { destroy }.
function createDojoGame(root, api) {
  var doc = root.ownerDocument || document, win = doc.defaultView || window;
  var g = api.game, stacked = !!api.stacked;
  var dead = false, busy = false, tok = 0, timers = [], rafId = 0;
  var cleanup = null, keyHandler = null, keyUpHandler = null, screenTick = null, revealNow = null, onLayout = null;

  function later(fn, ms) {
    var t = tok;
    var id = setTimeout(function () { if (!dead && t === tok) fn(); }, ms);
    timers.push(id);
    return id;
  }
  function el(tag, cls, parent, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function px(e, left, top, w, h) {
    e.style.left = Math.round(left) + "px";
    e.style.top = Math.round(top) + "px";
    if (w != null) e.style.width = Math.round(w) + "px";
    if (h != null) e.style.height = Math.round(h) + "px";
    return e;
  }
  function at(parent, x, y, cls) { return px(el("div", "dj-at" + (cls ? " " + cls : ""), parent), x, y); }

  // ---------- Canvas renderer: every fighter is drawn here ----------
  // The canvas is sized in real device pixels. Each sprite pixel becomes a whole number of device
  // pixels (rounded DOWN when the screen is small), positions are whole pixels, smoothing is off.
  var atlas = new win.Image(), atlasOk = false;
  atlas.onload = function () { atlasOk = true; dirty = true; };
  atlas.src = FT.img;
  var cv = null, ctx = null, eff = 0, sprites = [], dirty = true, lastSig = "", cache = {}, lastMeasure = 0;
  var PADW = FT.cw + 2, PADH = FT.ch + 2;   // 1px margin so the silhouette outline fits

  function crisp(c) {
    c.imageSmoothingEnabled = false; c.webkitImageSmoothingEnabled = false; c.mozImageSmoothingEnabled = false; c.msImageSmoothingEnabled = false;
  }
  // device pixels per artboard pixel: artboard scaling on the page x devicePixelRatio
  function measure() {
    var r = cv.getBoundingClientRect(), w = cv.offsetWidth || 1920;
    var e = (r.width > 0 ? r.width / w : 1) * (win.DEVICE ? win.DEVICE.dpr() : (win.devicePixelRatio || 1));
    return Math.max(0.2, Math.min(4, e));
  }
  function resize() {
    var e = measure();
    if (Math.abs(e - eff) < 0.0005) return false;
    eff = e;
    cv.width = Math.round(1920 * eff);
    cv.height = Math.round(1080 * eff);
    ctx = cv.getContext("2d");
    crisp(ctx);
    dirty = true;
    return true;
  }
  // device pixels per sprite pixel at a scale of 1x, 2x, 3x, 4x: always a whole number
  function block(scale) { return Math.max(1, Math.floor(FIGHT_PX * scale * eff + 0.0001)); }
  // on-screen height of a fighter, in artboard pixels (for placing labels above the head)
  function tallPx(id, scale) { return FT.tall[id] * block(scale) / eff; }

  // one frame at native size, ready to stamp: mode = normal | dim | sil | white
  function frameCanvas(id, frame, flip, mode) {
    var key = id + "|" + frame + "|" + (flip ? 1 : 0) + "|" + mode;
    if (cache[key]) return cache[key];
    function shape(fill, alpha) {
      var c = doc.createElement("canvas"); c.width = PADW; c.height = PADH;
      var x = c.getContext("2d"); crisp(x);
      x.save();
      if (flip) { x.translate(PADW, 0); x.scale(-1, 1); }
      x.drawImage(atlas, FT.cols.indexOf(frame) * FT.cw, FT.rows.indexOf(id) * FT.ch, FT.cw, FT.ch, 1, 1, FT.cw, FT.ch);
      x.restore();
      if (fill) {   // a flat overlay clipped to the sprite's own shape (no CSS filter)
        x.globalCompositeOperation = "source-atop";
        x.globalAlpha = alpha;
        x.fillStyle = fill;
        x.fillRect(0, 0, PADW, PADH);
      }
      return c;
    }
    var out;
    if (mode === "dim") out = shape("#0a0604", 0.5);
    else if (mode === "white") out = shape("#ffffff", 1);
    else if (mode === "sil") {   // solid black, with a 1px outline so it reads on the dark room
      var edge = shape("#9a8264", 1), black = shape("#000000", 1);
      out = doc.createElement("canvas"); out.width = PADW; out.height = PADH;
      var o = out.getContext("2d"); crisp(o);
      o.drawImage(edge, 1, 0); o.drawImage(edge, -1, 0); o.drawImage(edge, 0, 1); o.drawImage(edge, 0, -1);
      o.drawImage(black, 0, 0);
    } else out = shape(null, 1);
    cache[key] = out;
    return out;
  }
  // a fighter standing with its feet at (x, y) in artboard pixels
  function add(id, x, y, scale, flip, offset) {
    var sp = { id: id, x: x, y: y, scale: scale, flip: !!flip !== !!FT.drawnLeft[id], offset: offset || 0, mode: "normal", hold: null, dx: 0, z: 0, hidden: false, slam: null, flash: false };
    sprites.push(sp);
    return sp;
  }
  function frame() {
    // if the page re-rendered around us, move back into the live container
    if (!root.isConnected) { var r = doc.querySelector(".dj-root"); if (r) root = r; }
    if (root.isConnected && stage.parentNode !== root) { root.appendChild(stage); root.appendChild(flash); root.appendChild(wipe); }
    if (!cv || !cv.isConnected) return;
    var now = Date.now();
    if (now - lastMeasure > 250) { lastMeasure = now; if (resize() && onLayout) onLayout(); }
    if (!atlasOk) return;
    var sig = "", list = [], i, sp;
    for (i = 0; i < sprites.length; i++) {
      sp = sprites[i];
      if (sp.slam) {   // slam in: six whole-pixel jumps, no easing
        var st = Math.min(6, Math.floor((now - sp.slam.t0) / 40));
        sp.dx = Math.round(sp.slam.from * (1 - st / 6));
        if (st >= 6) sp.slam = null;
      }
      if (sp.hidden) continue;
      sp._f = sp.hold || (Math.floor((now + sp.offset) / 400) % 2 ? "idle2" : "idle1");   // idle1 / idle2, ~400ms each
      sp._m = sp.flash ? (Math.floor(now / 80) % 2 ? "white" : "sil") : sp.mode;
      sig += sp.id + sp._f + sp._m + (sp.x + sp.dx) + "," + sp.y + "," + sp.scale + "," + sp.z + ";";
      list.push(sp);
    }
    if (!dirty && sig === lastSig) return;
    dirty = false; lastSig = sig;
    list.sort(function (a, b) { return a.z - b.z; });
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (i = 0; i < list.length; i++) {
      sp = list[i];
      var s = block(sp.scale), img = frameCanvas(sp.id, sp._f, sp.flip, sp._m);
      var X = Math.round((sp.x + sp.dx) * eff) - (PADW * s) / 2, Y = Math.round(sp.y * eff) - (FT.feet + 1) * s;
      ctx.drawImage(img, 0, 0, PADW, PADH, Math.round(X), Y, PADW * s, PADH * s);
    }
  }
  function loop() {
    if (dead) return;
    try { frame(); if (screenTick) screenTick(); } catch (e) {}
    rafId = win.requestAnimationFrame(loop);
  }

  function shake() {
    try {
      if (stage.animate) stage.animate([
        { transform: "translate(0, 0)" }, { transform: "translate(-10px, 6px)" }, { transform: "translate(8px, -6px)" },
        { transform: "translate(-6px, -4px)" }, { transform: "translate(4px, 4px)" }, { transform: "translate(0, 0)" }
      ], { duration: 260, easing: "steps(5)" });
    } catch (e) {}
  }
  function show(name) {
    if (cleanup) cleanup();
    cleanup = null; keyHandler = null; keyUpHandler = null; screenTick = null; revealNow = null; onLayout = null; busy = false; tok++;
    stage.textContent = "";
    sprites = []; lastSig = ""; dirty = true;
    cv = el("canvas", "dj-cv", stage);
    eff = 0; resize(); lastMeasure = Date.now();
    g.screen = name;
    SCREENS[name]();
    try { frame(); } catch (e) {}
  }
  // blocky pixel wipe: black blocks sweep in, the screen swaps, the blocks sweep out
  function wipeTo(name) {
    busy = true;
    wipe.className = "dj-wipe in";
    later(function () {
      show(name);
      wipe.className = "dj-wipe out";
      later(function () { wipe.className = "dj-wipe"; }, 480);
    }, 480);
  }
  function lockedLook(id) { return !!FIGHTERS[id].locked && !DOJO_SAVE.whiskeyRevealed; }

  // ---------- OPPONENT SELECT ----------
  function selectScreen() {
    // one layout everywhere (the whole scene scales to the screen): Shrihaan large on the left, the six opponents in one row
    var L = { p: { x: 290, y: 770, s: 3 }, fs: 3, step: 40, hw: 204, hh: 330, info: { left: 640, top: 856, width: 1220 },
          pos: DOJO_ROW.map(function (id, i) { return { x: 680 + 208 * i, y: id === "master" ? 764 : 730 }; }) };
    var cur = -1, left = 30, lastTouch = false, i;

    var bg = el("img", "dj-bg", stage); bg.src = api.bg; bg.alt = "";
    el("div", "dj-dark", stage);
    el("div", "dj-glow", stage);
    for (i = 0; i < 34; i++) {
      var d = el("div", "dj-dust", stage), size = 4 * rndi(1, 3);
      px(d, rndi(0, 1900), rndi(240, 1060), size, size);
      d.style.setProperty("--dx", rndi(-70, 70) + "px");
      d.style.setProperty("--dy", -rndi(80, 240) + "px");
      d.style.setProperty("--o", rnd(0.25, 0.65).toFixed(2));
      d.style.animationDuration = rndi(9, 18) + "s";
      d.style.animationDelay = -rndi(0, 18) + "s";
    }
    el("div", "dj-title", stage, "SELECT YOUR OPPONENT");
    var timer = el("div", "dj-timer", stage, String(left));
    var back = el("button", "subpage-back dj-back", stage, "◀ BACK");
    back.addEventListener("click", function () { if (!busy) api.back(); });

    // P1: Shrihaan on a glowing platform
    var P = L.p, pk = P.s / 3, plat = at(stage, P.x, P.y, "dj-plat");
    [[300, -10, 12, "#ffb347"], [348, 2, 12, "#ff8a2a"], [300, 14, 12, "#c8541a"], [220, 26, 8, "#7a2f0c"]].forEach(function (r) {
      var b = el("i", "", plat);
      px(b, -r[0] * pk / 2, r[1], r[0] * pk, r[2]).style.background = r[3];
    });
    add("shrihaan", P.x, P.y, P.s, false, 0);
    var p1tag = el("div", "dj-tag", stage, "P1");
    px(el("div", "dj-pname", stage, FIGHTERS.shrihaan.name), P.x, P.y + 52);
    px(el("div", "dj-ptitle", stage, FIGHTERS.shrihaan.title), P.x, P.y + 116);

    // spotlight: a stepped cone of flat slabs plus a blocky pool on the floor
    var spot = el("div", "dj-spot", stage);
    for (i = 0; i < 9; i++) {
      var w = 140 + 34 * i;
      px(el("i", "", spot), -w / 2, -900 + 100 * i, w, 100);
      px(el("i", "", spot), -w / 4, -900 + 100 * i, w / 2, 100);
    }
    [[452, -6, 14], [392, 8, 12], [272, 20, 10]].forEach(function (r) { px(el("i", "pool", spot), -r[0] / 2, r[1], r[0], r[2]); });

    // flame-orange pixel arrow (dark outline first, then the orange blocks)
    var arrow = el("div", "dj-arrow", stage);
    [["#120d09", 4], ["#ff7a1a", 0]].forEach(function (pass) {
      [56, 40, 24, 8].forEach(function (w, r) {
        px(el("i", "", arrow), -w / 2 - pass[1], r * 8 - pass[1], w + pass[1] * 2, 8 + pass[1] * 2).style.background = pass[0];
      });
    });

    var panel = el("div", "dj-info", stage);
    px(panel, L.info.left, L.info.top, L.info.width);

    var opps = DOJO_ROW.map(function (id, n) {
      var pos = L.pos[n], f = FIGHTERS[id];
      var holder = at(stage, pos.x, pos.y, "dj-opp");   // floor point for the "?" and the beaten stamp
      var o = { id: id, i: n, x: pos.x, y: pos.y, holder: holder, q: null };
      o.sp = add(id, pos.x, pos.y, 2, true, 137 * (n + 1) + (n % 2) * 190);   // mirrored to face Shrihaan
      if (lockedLook(id)) { o.sp.mode = "sil"; o.q = el("div", "dj-q", holder, "?"); }
      if (DOJO_SAVE.beaten[id]) {
        var st = el("div", "dj-stamp", holder);
        st.innerHTML = '<svg viewBox="0 0 7 6" shape-rendering="crispEdges" fill="#5ee06a" aria-hidden="true"><rect x="0" y="2" width="1" height="2"/><rect x="1" y="3" width="1" height="2"/><rect x="2" y="4" width="1" height="2"/><rect x="3" y="3" width="1" height="2"/><rect x="4" y="2" width="1" height="2"/><rect x="5" y="1" width="1" height="2"/><rect x="6" y="0" width="1" height="2"/></svg>';
      }
      var hit = el("button", "dj-hit", stage);
      px(hit, pos.x - L.hw / 2, pos.y - L.hh, L.hw, L.hh + 36);
      hit.setAttribute("aria-label", lockedLook(id) ? "Locked fighter" : f.name + ", " + f.title);
      hit.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") focus(n); });
      hit.addEventListener("pointerdown", function (e) { lastTouch = e.pointerType === "touch"; });
      hit.addEventListener("focus", function () { focus(n); });
      hit.addEventListener("click", function () {
        if (lastTouch && cur !== n) { focus(n); return; }   // touch: first tap shows the info, second tap picks
        focus(n); choose(n);
      });
      o.hit = hit;
      return o;
    });

    function info(o) {
      var f = FIGHTERS[o.id], lk = lockedLook(o.id);
      panel.textContent = "";
      var l = el("div", "dj-info-l", panel);
      el("div", "dj-cpu", l, "CPU");
      el("div", "dj-iname", l, lk ? "???" : f.name);
      el("div", "dj-ititle", l, lk ? "Defeat Master Shifu to unlock" : f.title);
      if (!lk) {
        var st = el("div", "dj-stats", panel);
        [["POWER", f.power], ["SPEED", f.speed], ["DEFENCE", f.defence]].forEach(function (s) {
          el("div", "dj-stat-l", st, s[0]);
          var segs = el("div", "dj-segs", st);
          for (var k = 1; k <= 5; k++) el("div", "dj-seg" + (k <= s[1] ? " on" : ""), segs);
          segs.setAttribute("aria-label", s[1] + " out of 5");
        });
      }
      panel.style.display = "flex";
      panel.classList.remove("up"); void panel.offsetWidth; panel.classList.add("up");
    }
    // labels that sit above heads follow the size the fighters are really drawn at
    function place() {
      px(p1tag, P.x, P.y - tallPx("shrihaan", P.s) - 64);
      opps.forEach(function (o) {
        if (o.q) o.q.style.top = -Math.round(tallPx(o.id, o.sp.scale) + 64) + "px";
      });
      if (cur >= 0) {
        var o = opps[cur];
        px(spot, o.x, o.y + L.step).style.display = "block";
        px(arrow, o.x, o.y + L.step - tallPx(o.id, L.fs) - (o.q ? 124 : 60)).style.display = "block";
      }
    }
    onLayout = place;
    function look(o) { return lockedLook(o.id) ? "sil" : (o.i === cur ? "normal" : "dim"); }
    function focus(n) {
      if (busy || n === cur) return;
      cur = n;
      opps.forEach(function (o) {
        var on = o.i === n;
        o.sp.scale = on ? L.fs : 2;                       // whole-number jump, no smooth scaling
        o.sp.y = o.y + (on ? L.step : 0);                 // step forward
        o.sp.z = on ? 1 : 0;
        o.sp.mode = look(o);                              // the others get a dark overlay
        o.holder.style.top = o.sp.y + "px";
      });
      place();
      info(opps[n]);
    }
    function choose(n) {
      if (busy) return;
      var o = opps[n];
      if (lockedLook(o.id)) {
        if (o.q) { o.q.classList.remove("nope"); void o.q.offsetWidth; o.q.classList.add("nope"); }
        return;
      }
      busy = true;
      clearInterval(clock);
      g.opponent = o.id;
      o.sp.hold = "victory";
      later(function () {
        flash.className = "dj-flash"; void flash.offsetWidth; flash.className = "dj-flash on";
        later(function () { wipeTo("vs"); }, 160);
      }, 600);
    }
    function move(n) {
      focus(n);
      try { opps[n].hit.focus({ preventScroll: true }); } catch (e) {}
    }
    // Whiskey's first appearance: silhouette flashes, sparkles burst, full colour, banner drops in
    function reveal() {
      var o = opps[DOJO_ROW.indexOf("dog")];
      if (!o || o.sp.mode !== "sil" || o.sp.flash) return;
      DOJO_SAVE.whiskeyRevealed = true; saveDojoProgress();
      o.sp.flash = true;
      later(function () {
        o.sp.flash = false;
        o.sp.mode = look(o);
        if (o.q) { o.q.remove(); o.q = null; }
        o.hit.setAttribute("aria-label", FIGHTERS.dog.name + ", " + FIGHTERS.dog.title);
        for (var k = 0; k < 16; k++) {
          var s = el("div", "dj-sparkle", stage), ang = (k / 16) * Math.PI * 2, r = rndi(110, 230);
          px(s, o.x - 6, o.y - 80);
          s.style.setProperty("--dx", Math.round(Math.cos(ang) * r) + "px");
          s.style.setProperty("--dy", Math.round(Math.sin(ang) * r) + "px");
        }
        var b = el("div", "dj-banner", stage, "NEW CHALLENGER: " + FIGHTERS.dog.name + "!");
        later(function () { b.remove(); }, 2600);
        place();
        if (cur === o.i && !busy) info(o);
      }, 720);
    }
    revealNow = reveal;

    var clock = setInterval(function () {
      if (dead || busy) return;
      left--;
      timer.textContent = String(Math.max(0, left));
      if (left <= 5) timer.classList.add("low");
      if (left <= 0) {   // time's up: the hovered opponent is picked (the master if the hovered one is locked)
        clearInterval(clock);
        var n = cur >= 0 && !lockedLook(opps[cur].id) ? cur : DOJO_ROW.indexOf("master");
        focus(n); choose(n);
      }
    }, 1000);
    cleanup = function () { clearInterval(clock); };

    keyHandler = function (e) {
      var k = e.key, n = opps.length;
      if (k === "Escape") { e.preventDefault(); if (!busy) api.back(); return; }
      if (busy) return;
      if (k === "ArrowLeft" || k === "ArrowRight") { e.preventDefault(); move((cur + (k === "ArrowRight" ? 1 : n - 1)) % n); }
      else if (k === "Enter" || k === " ") { e.preventDefault(); choose(cur); }
    };

    focus(0);
    if (DOJO_SAVE.whiskeyUnlocked && !DOJO_SAVE.whiskeyRevealed) later(reveal, 900);
  }

  // ---------- VS SCREEN (~3 seconds) ----------
  function vsScreen() {
    busy = true;
    var opp = g.opponent && FIGHTERS[g.opponent] ? g.opponent : "master";
    function stairs(x0) {   // stepped diagonal edge, top right down to bottom left
      var p = ["0px 0px", x0 + "px 0px"], x = x0;
      for (var s = 1; s <= 18; s++) { p.push(x + "px " + s * 60 + "px"); x -= 40; p.push(x + "px " + s * 60 + "px"); }
      p.push("0px 1080px");
      return "polygon(" + p.join(", ") + ")";
    }
    el("div", "dj-vs-r", stage);
    el("div", "dj-vs-line", stage).style.clipPath = stairs(1332);
    el("div", "dj-vs-l", stage).style.clipPath = stairs(1320);
    var A = add("shrihaan", 470, 810, 4, false, 0), B = add(opp, 1450, 810, 4, true, 200);
    A.hidden = B.hidden = true; A.hold = B.hold = "idle1";
    var na = px(el("div", "dj-vs-name", stage, FIGHTERS.shrihaan.name), 470, 852);
    var nb = px(el("div", "dj-vs-name", stage, FIGHTERS[opp].name), 1450, 852);
    var vs = el("div", "dj-vs-text", stage), vt = el("span", "", vs, "VS");
    later(function () {   // both slam in
      var t0 = Date.now();
      A.dx = -960; B.dx = 960;
      A.slam = { from: -960, t0: t0 }; B.slam = { from: 960, t0: t0 };
      A.hidden = B.hidden = false;
    }, 420);
    later(function () {   // land: shake, names, idle loop
      shake();
      na.style.visibility = nb.style.visibility = "visible";
      A.hold = B.hold = null;
    }, 680);
    later(function () {   // "VS" crashes in: 8x -> 4x in whole-number jumps
      var n = 8;
      vt.style.transform = "scale(8)";
      vs.style.display = "block";
      (function down() {
        later(function () {
          n--; vt.style.transform = "scale(" + n + ")";
          if (n > 4) down(); else shake();
        }, 70);
      })();
    }, 1250);
    // a small "Controls" link: shows the controls screen before this fight
    var gone = false, go = function () { if (!gone) { gone = true; wipeTo("fight"); } };
    var cl = el("button", "dj-vs-ctl", stage, "CONTROLS");
    cl.type = "button";
    cl.addEventListener("click", function () { g.controlsNext = true; go(); });
    later(go, 3400);
  }

  // ---------- FIGHT ----------
  function fightScreen() {
    var opp = g.opponent && FIGHTERS[g.opponent] ? g.opponent : "master";
    var touch = djIsMobile(win);
    if (touch) djTiltInit(win);
    var visit = api.visit || {}, showCtl = !visit.controlsSeen || !!g.controlsNext;   // controls screen: before the first fight of each visit, or when asked for
    if (touch && DJ_TILT.state === "ask") showCtl = true;   // iPhone: tilt not allowed yet, so the screen with its button comes back
    visit.controlsSeen = true; g.controlsNext = false;
    var fight = createDojoFight({
      doc: doc, win: win, stage: stage, el: el, frameCanvas: frameCanvas, opp: opp, touch: !!touch,
      demo: api.demo, speed: api.speed, onRound: api.onRound, controls: showCtl,
      ready: function () { return atlasOk; },
      onSelect: function () { if (!busy) wipeTo("select"); },             // no win or loss recorded
      onLeave: function () { if (!busy) api.back(); },                    // no win or loss recorded: spiral back to the dojo
      onRematch: function () { if (!busy) wipeTo("fight"); },
      onDone: function (result) {
        g.result = result;
        trackEvent(result === "win" ? "dojo-fight-win" : "dojo-fight-lose");
        if (result === "win") { dojoMarkBeaten(opp); g.whiskeyUnlocked = DOJO_SAVE.whiskeyUnlocked; }   // beating Master Shifu unlocks Whiskey
        later(function () { wipeTo("results"); }, 500);
      }
    });
    if (win.__DJ_TEST) win.__djFight = fight;
    screenTick = fight.tick;
    keyHandler = function (e) { fight.key(e, true); };
    keyUpHandler = function (e) { fight.key(e, false); };
    cleanup = fight.destroy;
  }

  // ---------- RESULTS (placeholder) ----------
  function resultsScreen() {
    var won = g.result === "win";
    var opp = g.opponent && FIGHTERS[g.opponent] ? g.opponent : "master";
    var ph = el("div", "dj-ph", stage);
    el("div", "dj-ph-title", ph, won ? "YOU WIN" : "YOU LOSE");
    el("div", "dj-ph-match", ph, FIGHTERS.shrihaan.name + "  VS  " + FIGHTERS[opp].name);
    var b = el("button", "subpage-back", ph, "CONTINUE \u25B6");
    b.addEventListener("click", function () { if (!busy) wipeTo("select"); });
    keyHandler = function (e) {
      if ((e.key === "Enter" || e.key === " " || e.key === "Escape") && !busy) { e.preventDefault(); wipeTo("select"); }
    };
  }
  var SCREENS = { select: selectScreen, vs: vsScreen, fight: fightScreen, results: resultsScreen };

  // Test key ("U", only when DEBUG_KEYS is on): unlocks Whiskey so the reveal can be tested; press again to lock him back.
  function debugUnlock() {
    if (busy) return;
    var on = !DOJO_SAVE.whiskeyUnlocked;
    DOJO_SAVE.whiskeyUnlocked = on;
    if (!on) DOJO_SAVE.whiskeyRevealed = false;
    g.whiskeyUnlocked = on;
    saveDojoProgress();
    if (g.screen !== "select") return;
    if (on) { if (revealNow) revealNow(); } else show("select");
  }
  function onKeyDown(e) {
    if (dead || !root.isConnected) return;
    if (DEBUG_KEYS && (e.key === "u" || e.key === "U")) { debugUnlock(); return; }   // test key, off on the live site
    if (keyHandler) keyHandler(e);
  }
  function onKeyUp(e) { if (!dead && keyUpHandler) keyUpHandler(e); }

  root.textContent = "";
  var stage = el("div", "dj-stage", root);
  var flash = el("div", "dj-flash", root);
  var wipe = el("div", "dj-wipe", root);
  for (var wr = 0; wr < 9; wr++) for (var wc = 0; wc < 16; wc++) {
    px(el("div", "dj-wt", wipe), wc * 120, wr * 120).style.setProperty("--d", (wc + wr) * 18 + "ms");
  }
  win.addEventListener("keydown", onKeyDown);
  win.addEventListener("keyup", onKeyUp);
  show(SCREENS[g.screen] ? g.screen : "select");
  rafId = win.requestAnimationFrame(loop);

  return {
    destroy: function () {
      dead = true;
      if (cleanup) cleanup();
      try { win.cancelAnimationFrame(rafId); } catch (e) {}
      timers.forEach(function (id) { clearTimeout(id); });
      win.removeEventListener("keydown", onKeyDown);
      win.removeEventListener("keyup", onKeyUp);
      try { root.textContent = ""; } catch (e) {}
    }
  };
}

SCENES.TR.cardType = "about";

// Inside houses the trainer and dog are drawn a bit larger; the gap grows with them.
var CAFE_SCALE = 1.3;
var CAFE_DOG_GAP = Math.round(DOG_GAP * CAFE_SCALE);
var SPIRAL_MS = 1000;
var TILES = (function () {
  var cols = 40, rows = 23, size = 48;
  var order = [], top = 0, bot = rows - 1, left = 0, right = cols - 1, x, y;
  while (top <= bot && left <= right) {
    for (x = left; x <= right; x++) order.push([x, top]);
    top++;
    for (y = top; y <= bot; y++) order.push([right, y]);
    right--;
    if (top <= bot) { for (x = right; x >= left; x--) order.push([x, bot]); bot--; }
    if (left <= right) { for (y = bot; y >= top; y--) order.push([left, y]); left++; }
  }
  var n = order.length;
  return order.map(function (c, i) {
    return {
      left: c[0] * size,
      top: c[1] * size,
      din: Math.round((i / n) * SPIRAL_MS),
      dout: Math.round(((n - 1 - i) / n) * SPIRAL_MS)
    };
  });
})();

class Village extends GameLogic {
  constructor(props) {
    super(props);
    var start = DOORS.TR.path;   // start on the path in front of the About Me house
    this.speed = 390;
    this.state = {
      current: "TR",
      pos: { x: sx(start.x), y: sy(start.y) },
      facing: 1,
      walking: false,
      visible: true,
      modalOpen: false,
      menuOpen: false,
      charDir: "down",
      dogPos: { x: sx(start.x) - VILLAGE_DOG_GAP, y: sy(start.y) },
      dogDir: "down",
      dogMoving: false,
      animFrame: 0,
      cafePos: { x: SCENES.TL.spawn.x, y: SCENES.TL.spawn.y },
      cafeFacing: 1,
      cafeWalking: false,
      cafeCharDir: "up",
      cafeDogPos: { x: SCENES.TL.spawn.x, y: SCENES.TL.spawn.y },
      cafeDogDir: "up",
      cafeDogMoving: false,
      cafePhase: "idle",
      cafeTyped: 0,
      cafeSel: 0,
      fade: false,
      aboutEdge: ABOUT_FACE_MID,
      gp: "idle",          // hot takes: idle | opening | cards
      gStage: "",          // opening: shake | lift | open | fly
      gFlash: false,
      gPack: [],
      ci: 0,
      cDeg: 0,
      cNoAnim: true,
      cRare: false,
      cSlide: "",
      cLeaving: null,
      scrShake: false,
      collected: 0,
      shufBanner: false,   // "You've seen them all!" (once a session, before the next pack)
      revealed: {},
      argue: null,         // Contact Me, coming from the last Hot Takes card: { count, takes: [text, ...] } (this visit only)
      rxLine: 0,           // which of the conductor's lines is showing
      disList: [],         // Hot Takes: ids of the takes disagreed with this visit, in order
      dThud: 0,            // the take whose DISAGREE stamp just landed (plays the thud)
      ldOn: true,
      ldOut: false,
      ldShown: 0,
      ldStage: 0,
      ldDone: false,
      ldFlash: false,
      ldPop: "",
      ldText: "",
      ldTick: 0,
      tkSel: null,
      tkStamp: false,
      tkBtns: false,
      tkAway: false,
      tkShake: false,
      tkCopied: false,
      trainOn: false,
      npcBang: false,      // the "!" over the NPC (or the register) while he walks up
      qhint: "off",        // quest hint pop-up: off / in / out
      side: null,          // garage: a working mechanic's "!" / bubble { i, say }
      clipLift: 0,         // garage: the clipboard mechanic lifting his clipboard (0 = resting, 1-2 = lifting / lifted)
      clipPop: false,      // garage: the clipboard icon above him
      qShake: false,
      touch: false,        // touch device: show the joystick
      joyX: 0,             // joystick knob offset
      joyY: 0,
      dojoText: "",
      dojoIdx: 0,
      mark: null,          // click-walk marker { x, y }
      markFade: false,
      soon: null,          // "Coming soon!" bubble { x, y }
      dbg: false,          // collision debug overlay (G)
      dbgMsg: "",
      moveHint: true,      // first-visit movement hint
      moveHintFade: false
    };
    try { if (window.localStorage.getItem("shrihaan-village-moved")) this.state.moveHint = false; } catch (e) {}
    try { this.state.touch = ("ontouchstart" in window) || (window.navigator && window.navigator.maxTouchPoints > 0) || !!(window.DEVICE && DEVICE.touch); } catch (e) {}
    // free-roam state for the village: collision grid, position, facing, held keys, click-walk path
    this._roam = { g: makeRoamGrid(VILLAGE_MAP, VILLAGE_TILE), pos: { x: sx(start.x), y: sy(start.y) }, dir: "down", speed: this.speed, keys: {}, input: null, path: null, tgt: null };
    this._roam.pos = this._roam.g.snap(this._roam.pos);   // start in the middle of a tile
    this.state.pos = this._roam.pos;
    this.state.dogPos = { x: this._roam.pos.x - VILLAGE_DOG_GAP, y: this._roam.pos.y };
    this._keyOrder = [];   // held movement keys, oldest first: the last one pressed wins
    this._auto = null;     // scripted walk (stepping into a door): { face, then }
    this._goal = null;     // where a click-walk is heading: { type: "door", id } or { type: "sign" }
    this._noDoor = null;   // the door just used: it stays shut until the player steps off its mat
    this._atDoor = false;  // stepping into a doorway: drawn in front of that building
    this._joy = {};        // directions held on the touch joystick
    this._joyId = null;    // the finger that holds it
    this._in = null;       // free-roam state inside a building (same shape as _roam, with that scene's map)
    this._inAuto = null;
    this._inGoal = null;
    this._matOff = false;
    this._npcArmed = true;
    this._roamAt = 0;
    this._bag = htBagLoad();   // the shuffle-bag: takes dealt this round + every take seen this session (sessionStorage)
    this._visitSeen = {};  // every take flipped during this visit to Hot Takes (for the DISAGREE score)
    this._argueNote = null; // the one-time note for Contact Me (also in sessionStorage)
    this._htBusy = false;
    this._dogF = makeFollower(this.state.dogPos, this.state.pos, "down");   // the dog's trail starts where he stands
    this._dogF.stayBehind = true;   // village: the dog trails behind on the breadcrumb path
    this._cafeF = null;
    this._djCtl = null;      // fighting game controller (mounted after the spiral)
    this._dojoGame = null;   // its live state: screen, fighter, opponent, round, scores, progress
    this._animMs = 0;
    this._cafeRaf = null;
    this._cafeLast = null;
    this._cafeTimers = [];
    this._typeTimer = null;
    this.cafeStep = this.cafeStep.bind(this);
    this.onKey = this.onKey.bind(this);
    this.onVKeyDown = this.onVKeyDown.bind(this);
    this.onVKeyUp = this.onVKeyUp.bind(this);
    this.onVBlur = this.onVBlur.bind(this);
    this.onJoyDown = this.onJoyDown.bind(this);
    this.grabFocus = this.grabFocus.bind(this);
    this.onFocusHover = this.onFocusHover.bind(this);
    this.onFocusVis = this.onFocusVis.bind(this);
    this.onJoyMove = this.onJoyMove.bind(this);
    this.onJoyUp = this.onJoyUp.bind(this);
    this.onAboutMove = this.onAboutMove.bind(this);
    this.onSwipeStart = this.onSwipeStart.bind(this);
    this.onSwipeEnd = this.onSwipeEnd.bind(this);
    this._ldTimer = null;
    var boot = this;
    setTimeout(function () { boot.runLoader(boot.assetsFor(null), function () {}); }, 0);
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", this.onKey);
      window.addEventListener("keydown", this.onVKeyDown);
      window.addEventListener("keyup", this.onVKeyUp);
      window.addEventListener("blur", this.onVBlur);
      var sprMe = this;
      var sprLoop = function () {                         // keeps the trainer + dog canvases drawn and pixel-snapped every frame
        if (sprMe._sprDead) return;
        try { spriteRender(sprMe); } catch (e) {}
        sprMe._sprRaf = requestAnimationFrame(sprLoop);
      };
      this._sprRaf = requestAnimationFrame(sprLoop);
      window.addEventListener("pointermove", this.onAboutMove);
      window.addEventListener("pointerdown", this.onSwipeStart);
      window.addEventListener("pointerup", this.onSwipeEnd);
      window.addEventListener("pointerdown", this.onJoyDown);
      window.addEventListener("pointermove", this.onFocusHover);
      window.addEventListener("pageshow", this.grabFocus);
      if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("visibilitychange", this.onFocusVis);
      [0, 120, 500, 1500].forEach(function (ms) { setTimeout(boot.grabFocus, ms); });   // keys work straight away, no click needed
      window.addEventListener("pointermove", this.onJoyMove);
      window.addEventListener("pointerup", this.onJoyUp);
      window.addEventListener("pointercancel", this.onJoyUp);
    }
    this._lastTs = null;
    this._raf = null;
    this.step = this.step.bind(this);
  }

  // which sprite frame a .spr-host shows
  spriteInfo(key) {
    var st = this.state, fr = st.animFrame, room = SPRITE_SCALE.rooms[st.current] || SPRITE_SCALE.inside, roomDog = SPRITE_SCALE.roomDog[st.current] || room;
    if (key === "vchar") return { area: "village", target: SPRITE_SCALE.village, who: "char", dir: st.charDir, frame: fr, moving: st.walking };
    if (key === "vdog") return { area: "village", target: SPRITE_SCALE.villageDog, who: "dog", dir: st.dogDir, frame: fr, moving: st.dogMoving };
    if (key === "hchar") return { area: "inside", target: room, who: "char", dir: st.cafeCharDir, frame: fr, moving: st.cafeWalking };
    if (key === "hdog") return { area: "inside", target: roomDog, who: "dog", dir: st.cafeDogDir, frame: fr, moving: st.cafeDogMoving };
    if (key === "ld") return { area: "loader", target: SPRITE_SCALE.loader, who: "dog", dir: "right", frame: Math.floor(st.ldTick * 33 / FRAME_MS), moving: true };
    return null;
  }

  componentWillUnmount() {
    this._sprDead = true;
    if (this._sprRaf) cancelAnimationFrame(this._sprRaf);
    if (this._raf) cancelAnimationFrame(this._raf);
    this.stopCafe();
    if (typeof window !== "undefined") {
      window.removeEventListener("keydown", this.onKey);
      window.removeEventListener("keydown", this.onVKeyDown);
      window.removeEventListener("keyup", this.onVKeyUp);
      window.removeEventListener("blur", this.onVBlur);
      window.removeEventListener("pointermove", this.onAboutMove);
      window.removeEventListener("pointerdown", this.onSwipeStart);
      window.removeEventListener("pointerup", this.onSwipeEnd);
      window.removeEventListener("pointerdown", this.onJoyDown);
      window.removeEventListener("pointermove", this.onFocusHover);
      window.removeEventListener("pageshow", this.grabFocus);
      if (typeof document !== "undefined" && document.removeEventListener) document.removeEventListener("visibilitychange", this.onFocusVis);
      window.removeEventListener("pointermove", this.onJoyMove);
      window.removeEventListener("pointerup", this.onJoyUp);
      window.removeEventListener("pointercancel", this.onJoyUp);
    }
  }

  // ===== Village: free roam =====
  // The player is in control whenever the village is on screen and nothing else has taken over.
  villageActive() {
    var s = this.state;
    return s.visible && !s.modalOpen && !s.ldOn && !s.menuOpen && !s.fade && !this._auto;
  }

  startLoop() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._lastTs = null;
    this._raf = requestAnimationFrame(this.step);
  }

  onVKeyDown(e) {
    var k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
    var where = this.roamWhere();                          // village, inside a building, or nobody is in control
    if (!where || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    var dir = ROAM_KEYS[k];
    if (dir) {                                            // a movement key takes over from any click-walk
      e.preventDefault();
      this._roam.keys[dir] = true;
      var o = this._keyOrder, at = o.indexOf(dir);
      if (at >= 0) o.splice(at, 1);
      o.push(dir);
      this.takeControl(where);
      return;
    }
    if (e.repeat) return;
    if (k === "Tab" && !e.shiftKey && where === "inside" && this.state.qhint === "in" && typeof document !== "undefined") {
      var qb = document.querySelector(".qh-main");
      if (qb && document.activeElement !== qb && !(document.activeElement && document.activeElement.closest && document.activeElement.closest(".qhint"))) {
        e.preventDefault(); try { qb.focus({ preventScroll: true }); } catch (er) { qb.focus(); }
      }
      return;
    }
    if (k === "e" || k === "Enter" || k === " ") {        // interact
      var onBtn = e.target && e.target.tagName === "BUTTON" && k !== "e";
      if (onBtn) return;
      if (where === "village") { if (this.nearSign()) { e.preventDefault(); this.openResume(); } }
      else if (Date.now() - this._roamAt > 300 && this.inNearNpc()) { e.preventDefault(); this.inTalk(); }   // talk again without leaving the zone
      return;
    }
    if (!DEBUG_KEYS) return;
    if (k === "g") { this.setState({ dbg: !this.state.dbg, dbgMsg: "" }); this.drawDebug(0); return; }   // debug overlay
    if (k === "p" && this.state.dbg) this.copyMap();
  }

  onVKeyUp(e) {
    var k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key, dir = ROAM_KEYS[k];
    if (dir) {
      this._roam.keys[dir] = false;
      var at = this._keyOrder.indexOf(dir);
      if (at >= 0) this._keyOrder.splice(at, 1);
    }
  }

  onVBlur() { this.dropKeys(); this.joyEnd(); }

  step(ts) {
    if (this._lastTs == null) this._lastTs = ts;
    var dt = Math.min(0.05, (ts - this._lastTs) / 1000);
    this._lastTs = ts;
    var R = this._roam, D = this._dogF, auto = this._auto, active = this.villageActive(), s = this.state;
    if (s.menuOpen && s.visible && !s.modalOpen) {         // menu open: everything waits
      this._raf = (R.path || R.tgt || auto) ? requestAnimationFrame(this.step) : null;
      if (s.walking || s.dogMoving) this.setState({ walking: false, dogMoving: false });
      return;
    }
    R.input = active ? { dir: this.heldDir() } : null;
    if (!active && !auto) R.path = null;
    var hadPath = !!R.path;
    var moved = roamStep(R, dt);
    if (auto && auto.face && (auto.hold || (!R.path && !R.tgt))) R.dir = auto.face;
    // the dog walks the trainer's breadcrumb trail and stops about a tile behind; it never blocks him
    if (moved) { followerRecord(D, R.pos); if (D.queue.length > 80) D.queue.splice(0, D.queue.length - 80); }
    followerStep(D, R.pos, VILLAGE_DOG_GAP, this.speed * dt * 1.5, !moved);
    this._animMs += dt * 1000;
    this.setState({
      pos: R.pos, charDir: R.dir, walking: moved,
      dogPos: D.pos, dogDir: D.dir, dogMoving: D.moving,
      animFrame: Math.floor(this._animMs / FRAME_MS)
    });
    if (auto) {
      if (!R.path && !R.tgt) { this._auto = null; R.ghost = false; if (auto.then) auto.then.call(this); }
    } else if (active) {
      var t = R.g.under(R.pos), zid = VILLAGE_ZONE[t.c + "," + t.r] || null;
      if (this._noDoor && zid !== this._noDoor) this._noDoor = null;            // stepped off the mat: the door works again
      if (zid && zid !== this._noDoor && !(this._goal && this._goal.type === "door" && this._goal.id !== zid)) this.beginEnter(zid);
      else if (hadPath && !R.path) {                                             // click-walk finished
        var goal = this._goal; this._goal = null; this.fadeMark();
        if (goal && goal.type === "sign") { R.dir = "up"; this.setState({ charDir: "up" }); this.openResume(); }
      }
    }
    if (this.state.dbg) this.drawDebug(99);
    var held = active && this.anyHeld();
    this._raf = (moved || D.moving || R.path || R.tgt || this._auto || held) ? requestAnimationFrame(this.step) : null;
  }

  // Click / tap: walk to that spot with A*, around obstacles. Returns false if there is no way there.
  // Heading for a building's door, the route keeps to the dirt path; a click on open ground takes the shortest way.
  walkTo(x, y, goal) {
    var goalId = goal && goal.type === "door" ? goal.id : null, skip = this._noDoor;
    var grass = goalId && VILLAGE_DIRT ? function (c, r) { return VILLAGE_DIRT[r][c] === "=" ? 0 : GRASS_COST; } : null;   // to a building: stay on the path
    var ok = roamGo(this._roam, x, y, function (c, r) { var z = VILLAGE_ZONE[c + "," + r]; return !!z && z !== goalId && z !== skip; }, grass);   // steer clear of other doors
    if (!ok) return false;
    this._goal = goal || null;
    if (!this._raf) this.startLoop();
    return true;
  }

  bgClick(e) {
    if (!this.villageActive()) return;
    var rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    this.villageClick(((e.clientX - rect.left) / rect.width) * 1920, ((e.clientY - rect.top) / rect.height) * 1080, null);
  }

  // x, y on the artboard; id = the building or signpost that was clicked, if any
  villageClick(x, y, id) {
    if (!this.villageActive()) return;
    if (this.state.dbg) {                                 // debug: clicking a tile flips it
      var g = this._roam.g, t = g.cell(x, y);
      if (t.r >= 0 && t.r < g.n && t.c >= 0 && t.c < g.cols) { g.rows[t.r][t.c] = g.rows[t.r][t.c] === "." ? "#" : "."; this.setState({ dbgMsg: "" }); this.drawDebug(99); }
      return;
    }
    if (id) { this.travelTo(id); return; }
    this.movedOnce();
    if (this.walkTo(x, y + 6, null)) {
      var p = this._roam.path, last = p && p.length ? p[p.length - 1] : this._roam.pos;
      clearTimeout(this._markT);
      this.setState({ mark: { x: Math.round(last.x), y: Math.round(last.y - 8) }, markFade: false });
    }
  }

  clearMark() { clearTimeout(this._markT); if (this.state.mark) this.setState({ mark: null, markFade: false }); }

  fadeMark() {
    if (!this.state.mark) return;
    var me = this;
    this.setState({ markFade: true });
    clearTimeout(this._markT);
    this._markT = setTimeout(function () { me.setState({ mark: null, markFade: false }); }, 360);
  }

  // first visit: the "WASD / arrows or click to move" hint fades once the player moves
  movedOnce() {
    if (!this.state.moveHint || this.state.moveHintFade) return;
    var me = this;
    this.setState({ moveHintFade: true });
    setTimeout(function () { me.setState({ moveHint: false }); }, 650);
    try { window.localStorage.setItem("shrihaan-village-moved", "1"); } catch (e) {}
  }

  // Fast travel (menu, or clicking a building): walk to its door mat and go in. The signpost opens the resume.
  travelTo(id) {
    var s = this.state, R = this._roam, d = DOORS[id];
    if (!d || !s.visible || s.modalOpen || s.fade || this._auto) return;
    this.movedOnce(); this.clearMark(); this.dropKeys();
    if (d.notice) {
      if (this.nearSign()) this.openResume();
      else this.walkTo(sx(d.x), sy(d.y), { type: "sign" });
      return;
    }
    var here = R.g.under(R.pos);
    if (VILLAGE_ZONE[here.c + "," + here.r] === id) { this._noDoor = null; this.beginEnter(id); return; }
    var z = d.zone[0], bd = 1e9;
    d.zone.forEach(function (t) { var sp = R.g.spot(t[0], t[1]), dd = Math.abs(sp.x - R.pos.x) + Math.abs(sp.y - R.pos.y); if (dd < bd) { bd = dd; z = t; } });
    var spot = R.g.spot(z[0], z[1]);
    this.walkTo(spot.x, spot.y, { type: "door", id: id });
  }

  goTo(id) { this.travelTo(id); }

  // On a door mat: walk to the doorstep, face the door, fade, loader, interior. Nothing inside yet: "Coming soon!" and a step back.
  beginEnter(id) {
    var R = this._roam, d = DOORS[id], me = this;
    this.dropKeys(); this._goal = null; this.clearMark();
    if (!SCENES[id]) {
      this._noDoor = id;
      var base = R.tgt || R.pos, t = R.g.under(base), br = t.r;
      while (VILLAGE_ZONE[t.c + "," + (br + 1)] === id) br++;                 // the first tile below the mat
      var back = R.g.ok(t.c, br + 1) ? R.g.spot(t.c, br + 1) : null;
      this.setState({ soon: { x: Math.round(R.pos.x), y: Math.round(R.pos.y) - 100 } });
      clearTimeout(this._soonT);
      this._soonT = setTimeout(function () { me.setState({ soon: null }); }, 1700);
      R.path = back ? [{ x: base.x, y: back.y }] : null;
      R.ghost = true;
      this._auto = { face: "up", hold: true, then: null };
    } else {
      var at = R.tgt || R.pos, top = d.zone[0][1], col = d.zone[0][0];
      d.zone.forEach(function (z) { if (z[1] === top && Math.abs((z[0] + 0.5) * VILLAGE_TILE - d.step.x) < Math.abs((col + 0.5) * VILLAGE_TILE - d.step.x)) col = z[0]; });
      var front = R.g.spot(col, top);                    // the top mat tile under the door: he stops here, never on the house itself
      R.path = [{ x: front.x, y: at.y }, front];         // across to the door's column, then up to the doorstep
      R.ghost = true;
      this._auto = { face: "up", then: function () {           // he stands in the doorway while the screen fades to black
        this.setState({ current: id, walking: false });
        this.enterBuilding(id);
        setTimeout(function () { me.setState({ visible: false }); }, 440);
      } };
    }
    if (!this._raf) this.startLoop();
  }

  // The station's RESUME ticket: download the PDF itself (the viewer's save prompt; a plain file download if that isn't there)
  resumeDownload() {
    var url = CONTACT.RESUME, name = "Shrihaan_Putty_Resume.pdf";
    var plain = function (blob) {
      try {
        var href = blob ? URL.createObjectURL(blob) : url, a = document.createElement("a");
        a.href = href; a.download = name; a.style.display = "none";
        document.body.appendChild(a); a.click();
        setTimeout(function () { a.remove(); if (blob) URL.revokeObjectURL(href); }, 4000);
      } catch (e) {}
    };
    var c = typeof window !== "undefined" ? window.claude : null;
    var file = fetch(url).then(function (r) { if (!r.ok) throw new Error("fetch"); return r.blob(); });
    if (!c || typeof c.use !== "function") { file.then(plain, function () { plain(null); }); return; }
    Promise.all([c.use("downloads"), file])
      .then(function (res) {
        if (!res[0]) { plain(res[1]); return; }
        return res[0].save({ filename: name, data: res[1] }).catch(function (err) {
          if (err && (err.code === "declined" || err.code === "rate_limited")) return;   // the viewer said no: leave it
          plain(res[1]);
        });
      })
      .catch(function () { plain(null); });
  }

  // ----- FINE PRINT signpost (was RESUME) -----
  // Menu > FINE PRINT: the same pop-up as the signpost. Inside a building, back out to the village first.
  menuFinePrint() {
    this.setState({ menuOpen: false });
    var door = this.state.modalOpen ? DOORS[this.state.current] : null;
    if (door && door.notice) return;                       // already open
    if (door) { this._finePrintNext = true; this.toVillage(); return; }
    this.openResume();
  }

  nearSign() {
    var p = this._roam.pos, dx = p.x - VILLAGE_SIGN.x, dy = (p.y - 8) - VILLAGE_SIGN.y;
    return this.state.visible && !this.state.modalOpen && dx * dx + dy * dy <= VILLAGE_SIGN.reach * VILLAGE_SIGN.reach;
  }

  openResume() {
    if (!(this.state.modalOpen && this.state.current === "SG")) trackEvent("open-fine-print");
    this.dropKeys(); this._roam.path = null; this._goal = null; this.clearMark();
    this.setState({ current: "SG", modalOpen: true });
  }

  // ----- debug overlay (G): red = blocked, green = walkable, yellow = door mats and the signpost's reach, white = feet -----
drawDebug(tries) {
    if (typeof document === "undefined") return;
    var cv = document.querySelector(".dbg-cv"), me = this;
    if (!cv) { if (tries < 20) setTimeout(function () { if (me.state.dbg) me.drawDebug(tries + 1); }, 40); return; }
    var sc = this.state.modalOpen ? SCENES[this.state.current] : null, inside = !!(sc && this._in);
    var R = inside ? this._in : this._roam, g = R.g, T = g.tile, p = R.pos, f = g.feet, c = cv.getContext("2d"), x, y;
    c.clearRect(0, 0, 1920, 1080);
    for (y = 0; y < g.n; y++) for (x = 0; x < g.cols; x++) {
      var open = g.rows[y][x] === ".", hot;
      c.fillStyle = open ? "rgba(60, 255, 120, 0.14)" : "rgba(255, 40, 40, 0.42)";
      c.fillRect(x * T, y * T, T, T);
      if (inside) hot = !!g.mat[x + "," + y] || (open && this.inZone(sc, x, y));        // doormat, interaction zone
      else {
        var dx = x * T + T / 2 - VILLAGE_SIGN.x, dy = y * T + T / 2 - VILLAGE_SIGN.y;
        hot = !!VILLAGE_ZONE[x + "," + y] || (open && dx * dx + dy * dy <= VILLAGE_SIGN.reach * VILLAGE_SIGN.reach);   // door mats, the signpost's reach
      }
      if (hot) { c.fillStyle = "rgba(255, 226, 40, 0.5)"; c.fillRect(x * T, y * T, T, T); }
      c.strokeStyle = "rgba(0, 0, 0, 0.25)"; c.strokeRect(x * T + 0.5, y * T + 0.5, T - 1, T - 1);
    }
    if (!inside) {                                        // depth layering: foreground rectangles in blue, each with its base line
      c.lineWidth = 2;
      var root = document.querySelector(".game-root"), rr = root ? root.getBoundingClientRect() : null;   // sign boards: magenta
      if (rr && rr.width) {
        var kk = 1920 / rr.width;
        document.querySelectorAll(".game-root > .sign, .noticepost-board").forEach(function (el) {
          var b = el.getBoundingClientRect();
          c.strokeStyle = "#ff3df2"; c.strokeRect((b.left - rr.left) * kk, (b.top - rr.top) * kk, b.width * kk, b.height * kk);
        });
      }
      VILLAGE_FRONT.forEach(function (v) {
        c.strokeStyle = "#2f6bff"; c.strokeRect(v.x + 1, v.y + 1, v.w - 2, v.h - 2);
        var by = Math.min(1078, v.base);
        c.strokeStyle = "#00e5ff"; c.beginPath(); c.moveTo(v.x, by); c.lineTo(v.x + v.w, by); c.stroke();
      });
    }
    c.strokeStyle = "#ffffff"; c.lineWidth = 2;
    c.strokeRect(Math.round(p.x) - f.half, Math.round(p.y) - f.top, f.half * 2, f.top - f.bottom);
    c.lineWidth = 1;
    this.drawSpriteCheck(c);
  }

  // Debug (G): the trainer's native frame size and the whole-number scale he is drawn at, plus his idle frames at 4x
  // (smoothing off) so every pixel of the face can be checked. Bottom right of the screen.
  drawSpriteCheck(c) {
    var me = this, A = SPRITE, img = spriteImg(), k = 4;
    if (img && !(img.complete && img.naturalWidth) && !img._dbgHooked) { img._dbgHooked = true; img.addEventListener("load", function () { if (me.state.dbg) me.drawDebug(99); }); }
    var inside = !!(this.state.modalOpen && SCENES[this.state.current]);
    var area = inside ? "inside" : "village", s = SPRITE_LIVE[area] || spriteScaleFor(inside ? (SPRITE_SCALE.rooms[this.state.current] || SPRITE_SCALE.inside) : SPRITE_SCALE.village, SPRITE_LIVE.eff);
    var x0 = 1168, y0 = 760, k2;
    c.fillStyle = "rgba(14, 11, 8, 0.9)"; c.fillRect(x0, y0, 736, 304);
    c.fillStyle = "#ffffff"; c.font = "10px 'Press Start 2P', monospace";
    c.fillText("NATIVE FRAME: " + A.frameW + " X " + A.frameH + " PX  (CELL " + A.cw + " X " + A.ch + ")", x0 + 12, y0 + 20);
    c.fillStyle = Math.round(s) === s ? "#7dff8a" : "#ff6a5a";
    c.fillText("DRAWN AT " + (Math.round(s * 100) / 100) + "X  (" + (Math.round(s * 100) / 100) + " DEVICE PX PER SPRITE PX, " + area.toUpperCase() + ")", x0 + 12, y0 + 38);
    c.fillStyle = "#c9b8a0";
    c.fillText("SCREEN: " + (Math.round(SPRITE_LIVE.eff * 1000) / 1000) + " DEVICE PX PER ARTBOARD PX.  CHECK BELOW AT 4X:", x0 + 12, y0 + 56);
    if (!img || !img.complete || !img.naturalWidth) return;
    c.imageSmoothingEnabled = false;
    [["down", 0, 0], ["left", 1, 0], ["right", 1, 2], ["up", 2, 0]].forEach(function (d, i) {
      var sx0 = d[2] * A.step, sy0 = d[1] * A.ch, dx = x0 + 12 + i * 180, dy = y0 + 66;
      c.fillStyle = "#6fb6cf"; c.fillRect(dx, dy, A.cw * k, A.ch * k);
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
      c.drawImage(img, sx0, sy0, A.cw, A.ch, dx, dy, A.cw * k, A.ch * k);
      c.fillStyle = "#ffffff"; c.fillText(d[0].toUpperCase(), dx + 4, y0 + 296);
    });
  }

  copyMap() {
    var inside = this.state.modalOpen && SCENES[this.state.current] && this._in, me = this;
    var text = inside ? this._in.g.text(this._in.g.name) : this._roam.g.text("VILLAGE_MAP");
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).catch(function () { me.tkCopyFallback(text); });
      else this.tkCopyFallback(text);
    } catch (e) { this.tkCopyFallback(text); }
    try { console.log(text); } catch (e) {}
    this.setState({ dbgMsg: "MAP COPIED (ALSO PRINTED IN THE CONSOLE)" });
    clearTimeout(this._dbgT);
    this._dbgT = setTimeout(function () { me.setState({ dbgMsg: "" }); }, 1600);
  }

  menuGo(id) {
    // already inside a building's page: switch pages directly; you leave through that building's door
    if (this.state.modalOpen && !DOORS[this.state.current].notice) {
      if (id === this.state.current) { this.setState({ menuOpen: false }); return; }
      this.stopCafe();
      this.setState({ menuOpen: false, current: id, cafePhase: "idle" });
      this.runLoader(this.assetsFor(id), function () { if (SCENES[id]) this.startCafe(); });
      return;
    }
    this.setState({ menuOpen: false });
    var me = this;
    setTimeout(function () { me.travelTo(id); }, 0);      // fast travel: auto-walk there and go in
  }

  closeModal() {
    this.stopCafe();
    var door = DOORS[this.state.current];
    if (door.notice) {
      this.setState({ modalOpen: false });
      this.grabFocus();
      return;
    }
    // back from an interior: standing on the door mat, facing down, the dog beside him
    var R = this._roam, g = R.g, z = door.zone[0], me = this;
    door.zone.forEach(function (t) { if (Math.abs((t[0] + 0.5) * VILLAGE_TILE - door.step.x) < Math.abs((z[0] + 0.5) * VILLAGE_TILE - door.step.x)) z = t; });
    var spot = g.spot(z[0], z[1]);
    var pos = spot;
    var side = door.restSide || -1;
    if (!g.free(pos.x + side * VILLAGE_DOG_GAP, pos.y)) side = -side;
    var dog = g.free(pos.x + side * VILLAGE_DOG_GAP, pos.y) ? { x: pos.x + side * VILLAGE_DOG_GAP, y: pos.y } : { x: pos.x, y: pos.y };
    R.pos = pos; R.dir = "down"; R.path = null; R.tgt = null; R.ghost = false; this.dropKeys();
    this._auto = null; this._goal = null; this._noDoor = this.state.current; this._atDoor = false;
    this._dogF = makeFollower(dog, pos, "down");
    this._dogF.stayBehind = true;
    this.setState({
      modalOpen: false, visible: true, walking: false, pos: pos, facing: 1, charDir: "down",
      dogPos: dog, dogDir: "down", dogMoving: false, mark: null, soon: null
    });
    if (this.state.dbg) this.drawDebug(0);
    this.grabFocus();
    if (this._afterVillage) {                             // About Me's "Experience" / "Projects": carry on to that building
      var next = this._afterVillage;
      this._afterVillage = null;
      setTimeout(function () { me.travelTo(next); }, 350);
    }
  }

  // ===== Experience cafe =====
  cafeLater(fn, ms) {
    var self = this;
    var id = setTimeout(function () { fn.call(self); }, ms);
    this._cafeTimers.push(id);
  }

  cafeClearTimers() {
    this._cafeTimers.forEach(function (id) { clearTimeout(id); });
    this._cafeTimers = [];
    if (this._typeTimer) clearInterval(this._typeTimer);
    this._typeTimer = null;
    this._typeDone = null;
  }

  // Mount the About Me screen once its markup is on the page.
  aboutBoot(tries) {
    this.aboutKill();
    var sc = SCENES[this.state.current];
    if (!(this.state.modalOpen && sc && sc.cardType === "about" && this.state.cafePhase === "menu")) return;
    var root = typeof document !== "undefined" ? document.querySelector(".ab-root") : null;
    if (!root) { if (tries < 30) this.cafeLater(function () { this.aboutBoot(tries + 1); }, 50); return; }
    try { this._abCtl = createAboutScreen(root); } catch (e) { this._abCtl = null; }
  }

  aboutKill() {
    if (this._abCtl) { try { this._abCtl.destroy(); } catch (e) {} this._abCtl = null; }
  }

  // About Me outro buttons: usual walk-out to the village, then walk to that building and go in.
  aboutToBuilding(id) {
    var sc = SCENES[this.state.current];
    if (!(this.state.modalOpen && sc && sc.cardType === "about" && this.state.cafePhase === "menu")) return;
    this._afterVillage = id;
    this.menuBack();
  }

  stopCafe() {
    clearTimeout(this._sideT);
    this.aboutKill();
    this.expKill();
    this.pcKill();
    this.dojoKill();
    if (this._cafeRaf) cancelAnimationFrame(this._cafeRaf);
    this._cafeRaf = null;
    this.cafeClearTimers();
  }


  // ===== Keyboard focus: the arrow keys / WASD must work without clicking the page first =====
  // The page asks for keyboard focus when it loads, after every scene change, and whenever the pointer moves over it
  // while it does not have focus. It never takes focus away from something inside the page (a button, the About Me scroller).
  grabFocus() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    var a = document.activeElement;
    var inside = a && a !== document.body && a !== document.documentElement;
    if (inside && document.hasFocus && document.hasFocus()) return;
    try { window.focus(); } catch (e) {}
    var el = document.querySelector(".game-root");
    if (el && !inside) { try { el.focus({ preventScroll: true }); } catch (e) {} }
  }

  onFocusHover() {
    if (typeof document !== "undefined" && document.hasFocus && !document.hasFocus()) this.grabFocus();
  }

  onFocusVis() {
    if (typeof document !== "undefined" && document.visibilityState === "visible") this.grabFocus();
  }

  // ===== Shared by the village and the interiors: keys, joystick, who is in control =====
  dropKeys() { var k = this._roam.keys; for (var n in k) k[n] = false; this._keyOrder.length = 0; }

  // The one direction he should walk: the last movement key pressed that is still held, else the joystick. Never two at once.
  heldDir() {
    var k = this._roam.keys, o = this._keyOrder;
    for (var i = o.length - 1; i >= 0; i--) if (k[o[i]]) return o[i];
    return this._joy.dir || null;
  }

  anyHeld() { return !!this.heldDir(); }

  // "village", "inside" or null (a dialog, menu, loader or scripted walk has taken over)
  roamWhere() { return this.villageActive() ? "village" : (this.inActive() ? "inside" : null); }

  // a movement key or the joystick takes over from any click-walk
  takeControl(where) {
    this.clearMark();
    if (where === "village") { this._goal = null; this.movedOnce(); if (!this._raf) this.startLoop(); }
    else { this._inGoal = null; this.startInLoop(); }
  }

  // ----- touch joystick (bottom left) -----
  onJoyDown(e) {
    if (e.pointerType === "touch" && !this.state.touch) this.setState({ touch: true });
    if (this._joyId != null || typeof document === "undefined") return;
    var el = document.querySelector(".joy");
    if (!el || !this.roamWhere()) return;
    var r = el.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    this._joyId = e.pointerId;
    if (e.preventDefault) e.preventDefault();
    this.joyAt(e, r);
  }

  onJoyMove(e) {
    if (this._joyId == null || e.pointerId !== this._joyId) return;
    var el = document.querySelector(".joy");
    if (!el) { this.joyEnd(); return; }
    this.joyAt(e, el.getBoundingClientRect());
  }

  onJoyUp(e) { if (this._joyId != null && e.pointerId === this._joyId) this.joyEnd(); }

  joyAt(e, r) {
    var k = (r.width / JOY.size) || 1;
    var dx = (e.clientX - (r.left + r.width / 2)) / k, dy = (e.clientY - (r.top + r.height / 2)) / k, len = Math.sqrt(dx * dx + dy * dy);
    var j = {};
    if (len > JOY.dead) j.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");   // four directions only
    this._joy = j;
    var m = Math.min(len, JOY.reach), kx = len ? Math.round(dx / len * m) : 0, ky = len ? Math.round(dy / len * m) : 0;
    if (kx !== this.state.joyX || ky !== this.state.joyY) this.setState({ joyX: kx, joyY: ky });
    var where = this.roamWhere();
    if (where && len > JOY.dead) this.takeControl(where);
  }

  joyEnd() {
    this._joyId = null; this._joy = {};
    if (this.state.joyX || this.state.joyY) this.setState({ joyX: 0, joyY: 0 });
  }

  // ===== Interiors: free roam =====
  // Spawn on the doormat facing up; the player walks from there. Walking into the interaction zone starts the scene's
  // interaction; walking back onto the doormat leaves.
  inActive() {
    var s = this.state;
    return s.modalOpen && !!SCENES[s.current] && !!this._in && s.cafePhase === "roam" && !s.ldOn && !s.menuOpen && !s.fade;
  }

  inGrid(sc) {
    if (!sc._grid) {
      var g = makeRoamGrid(sc.map, ROAM_TILE, sc.feet);
      g.name = sc.mapName; g.mat = {};
      for (var r = sc.mat.r0; r <= sc.mat.r1; r++) for (var c = sc.mat.c0; c <= sc.mat.c1; c++) g.mat[c + "," + r] = true;
      sc._grid = g;                                        // kept, so debug edits last until the page is reloaded
    }
    return sc._grid;
  }

  inZone(sc, c, r) {                                       // is this tile inside the interaction zone?
    var T = ROAM_TILE, dx = (c + 0.5) * T - sc.zone.x, dy = (r + 0.5) * T - sc.zone.y;
    return dx * dx + dy * dy <= sc.zone.r * sc.zone.r;
  }

  inNearNpc() {
    var sc = SCENES[this.state.current], R = this._in;
    if (!sc || !R) return false;
    var t = R.g.under(R.pos);
    return this.inZone(sc, t.c, t.r);
  }

  startInLoop() {
    if (this._cafeRaf) return;
    this._cafeLast = null;
    this._cafeRaf = requestAnimationFrame(this.cafeStep);
  }

  startCafe() {
    this.stopCafe();
    if (ENTER_EVENTS[this.state.current]) trackEvent(ENTER_EVENTS[this.state.current]);   // every way into a building ends here, once
    this._dojoVisit = {};     // per visit: the fight's controls screen shows before the first match only
    if (this.state.current === "RX") {
      // the note from the last Hot Takes card counts only when he came straight from it; any other way in, it's dropped
      var note = this._fromTakes ? this.argueNoteRead() : null;
      if (!note) this.argueNoteClear();
      this.setState({ argue: note, rxLine: 0 });
    }
    this._fromTakes = false;
    if (SCENES[this.state.current] && SCENES[this.state.current].cardType === "gift") {   // a new visit to Hot Takes: a fresh score
      this._visitSeen = {};
      this.setState({ disList: [], dThud: 0 });
    }
    this.setState({ tkSel: null, tkStamp: false, tkBtns: false, tkAway: false, tkShake: false, trainOn: false, tkCopied: false });
    var sc = SCENES[this.state.current];
    if (!sc) return;
    var gap = Math.round(CAFE_DOG_GAP * (sc.spriteScale || 1));
    var g = this.inGrid(sc), pos = g.snap(sc.spawn), dog = { x: pos.x - Math.round(gap * 0.62), y: pos.y };   // he stands mid-tile on the mat, the dog beside him
    this._in = { g: g, pos: pos, dir: "up", speed: this.speed, input: null, path: null, tgt: null, ghost: false, gap: gap, spawn: pos };
    this._inAuto = null;      // scripted walk (to the NPC, or out of the door): { face, then }
    this._inGoal = null;      // "npc" while a click-walk is heading for the NPC
    this._matOff = false;     // he starts on the doormat: stepping off and back on leaves, and so does walking back down into the doorway
    this._npcArmed = true;    // the NPC triggers on walking into the zone, then not again until he has left it
    this._sideArmed = [];     // the garage's working mechanics: same, one flag each
    clearTimeout(this._sideT); if (this.state.side) this.setState({ side: null });
    this.hintReset();         // a fresh visit: the quest hint shows again (1 s after spawning)
    this._cafeF = makeFollower(dog, pos, "up");
    this._cafeF.stayBehind = true;
    this.dropKeys();
    this.setState({
      cafePos: pos, cafeFacing: 1, cafeWalking: false, cafeCharDir: "up",
      cafeDogPos: dog, cafeDogDir: "up", cafeDogMoving: false,
      cafePhase: "roam", cafeTyped: 0, cafeSel: 0, fade: false,
      npcBang: false, dojoText: "", dojoIdx: 0, mark: null, markFade: false, clipLift: 0, clipPop: false
    });
    this.grabFocus();
    if (this.state.dbg) this.drawDebug(0);
  }

  cafeStep(ts) {
    if (this._cafeLast == null) this._cafeLast = ts;
    var dt = Math.min(0.05, (ts - this._cafeLast) / 1000);
    this._cafeLast = ts;
    var s = this.state, sc = SCENES[s.current], R = this._in, D = this._cafeF;
    if (!sc || !R || !D || !s.modalOpen) { this._cafeRaf = null; return; }
    var auto = this._inAuto, active = this.inActive();
    if (s.menuOpen) {                                      // menu open: everything waits
      this._cafeRaf = (R.path || R.tgt || auto) ? requestAnimationFrame(this.cafeStep) : null;
      if (s.cafeWalking || s.cafeDogMoving) this.setState({ cafeWalking: false, cafeDogMoving: false });
      return;
    }
    R.input = active ? { dir: this.heldDir() } : null;
    if (!active && !auto) R.path = null;
    var hadPath = !!R.path;
    var moved = roamStep(R, dt);
    if (auto && auto.face && !R.path && !R.tgt) R.dir = auto.face;   // turn to face them once he is there
    if (moved) { followerRecord(D, R.pos); if (D.queue.length > 80) D.queue.splice(0, D.queue.length - 80); }
    followerStep(D, R.pos, R.gap, this.speed * dt * 1.5, !moved);
    this._animMs += dt * 1000;
    this.setState({
      cafePos: R.pos, cafeCharDir: R.dir, cafeWalking: moved,
      cafeDogPos: D.pos, cafeDogDir: D.dir, cafeDogMoving: D.moving,
      animFrame: Math.floor(this._animMs / FRAME_MS)
    });
    if (auto) {
      if (!R.path && !R.tgt) { this._inAuto = null; R.ghost = false; if (auto.then) auto.then.call(this); }
    } else if (active) {
      var t = R.g.under(R.pos), onMat = !!R.g.mat[t.c + "," + t.r], near = this.inZone(sc, t.c, t.r);
      if (!onMat) this._matOff = true;                     // stepped off the mat: it works again
      if (!near) this._npcArmed = true;                    // left the zone: the NPC can trigger again
      var want = this.heldDir();
      var back = onMat && want === "down" && !R.tgt && !R.g.ok(t.c, t.r + 1);   // on the mat, pushing down into the doorway: out he goes
      if (onMat && (this._matOff || back) && this._inGoal !== "npc") this.leaveScene();
      else if (near && this._npcArmed) this.inTalk();
      else {
        if (hadPath && !R.path) { this._inGoal = null; this.fadeMark(); }   // click-walk finished
        if (sc.side) this.sideCheck(t.c, t.r);
      }
    }
    if (s.dbg) this.drawDebug(99);
    this._cafeRaf = (moved || D.moving || R.path || R.tgt || this._inAuto || (active && this.anyHeld())) ? requestAnimationFrame(this.cafeStep) : null;
  }

  // Click / tap inside: walk there with A*. Clicking the NPC (or the register) walks up to them.
  inClick(e) {
    if (!this.inActive()) return;
    var rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    var x = ((e.clientX - rect.left) / rect.width) * 1920, y = ((e.clientY - rect.top) / rect.height) * 1080;
    var sc = SCENES[this.state.current], R = this._in, g = R.g, me = this;
    if (this.state.dbg) {                                 // debug: clicking a tile flips it
      var t = g.cell(x, y);
      if (t.r >= 0 && t.r < g.n && t.c >= 0 && t.c < g.cols) { g.rows[t.r][t.c] = g.rows[t.r][t.c] === "." ? "#" : "."; this.setState({ dbgMsg: "" }); this.drawDebug(99); }
      return;
    }
    var ct = g.cell(x, y), sr = g.under(R.spawn).r;
    if (ct.r > sr && g.mat[ct.c + "," + sr]) { this.clearMark(); this.leaveScene(); return; }   // clicked the doorway: walk to the mat and leave
    var n = sc.npc, onNpc = x >= n.x && x <= n.x + n.w && y >= n.y && y <= n.y + n.h;
    if (onNpc) { this.goToNpc(); return; }
    var avoid = function (c, r) { return (me._matOff && !!g.mat[c + "," + r]) || (me._npcArmed && g.ok(c, r) && me.inZone(sc, c, r)); };
    if (roamGo(R, x, y + 6, avoid)) {
      var p = R.path, last = p && p.length ? p[p.length - 1] : R.pos;
      this._inGoal = null;
      clearTimeout(this._markT);
      this.setState({ mark: { x: Math.round(last.x), y: Math.round(last.y - 8) }, markFade: false });
      this.startInLoop();
    }
  }

  // Walk to this room's NPC (or the register) and start the interaction, exactly like clicking them.
  goToNpc() {
    if (!this.inActive()) return;
    var sc = SCENES[this.state.current], R = this._in, g = R.g, me = this;
    this.clearMark();
    if (this.inNearNpc()) { this.inTalk(); return; }
    this._npcArmed = true;
    if (roamGo(R, sc.talk.x, sc.talk.y, function (c, r) { return me._matOff && !!g.mat[c + "," + r]; })) { this._inGoal = "npc"; this.startInLoop(); }
  }

  // ----- quest hint pop-up -----
  hintTimers() { clearTimeout(this._qShowT); clearTimeout(this._qNudgeT); clearTimeout(this._qOffT); clearTimeout(this._qShakeT); }

  hintReset() {
    var me = this;
    this.hintTimers(); this._qDone = false;
    this.setState({ qhint: "off", qShake: false });
    if (!QUEST_HINTS[this.state.current]) return;
    this._qShowT = setTimeout(function () { me.hintShow(); }, QUEST_HINT_TIMING.showAfter);
  }

  hintShow() {
    if (this._qDone || !this.state.modalOpen || !QUEST_HINTS[this.state.current]) return;
    if (this.state.cafePhase !== "roam" || this.state.ldOn) { var me0 = this; this._qShowT = setTimeout(function () { me0.hintShow(); }, 300); return; }
    this.setState({ qhint: "in", qShake: false });
    this.hintNudgeLater();
  }

  hintNudgeLater() {
    var me = this;
    clearTimeout(this._qNudgeT);
    this._qNudgeT = setTimeout(function () {
      if (me.state.qhint !== "in" || me._qDone) return;
      if (me.state.cafePhase === "roam") {                 // still wandering: a small shake to nudge them
        me.setState({ qShake: true });
        clearTimeout(me._qShakeT);
        me._qShakeT = setTimeout(function () { me.setState({ qShake: false }); }, 650);
      }
      me.hintNudgeLater();
    }, QUEST_HINT_TIMING.nudgeEvery);
  }

  // done = do not show again this visit (the interaction started, or the player dismissed it)
  hintHide(done) {
    var me = this;
    if (done) this._qDone = true;
    clearTimeout(this._qShowT); clearTimeout(this._qNudgeT);
    if (this.state.qhint !== "in") return;
    this.setState({ qhint: "out", qShake: false });
    clearTimeout(this._qOffT);
    this._qOffT = setTimeout(function () { if (me.state.qhint === "out") me.setState({ qhint: "off" }); }, 380);
  }

  // In the zone: "!" pops over the NPC, the player loses control, he walks the last steps and faces them, then the scene's interaction starts.
  // Garage: walking near a mechanic working on a car pops "!" over him, then a short bubble for about 2 s. The player keeps control.
  sideCheck(c, r) {
    var sc = SCENES[this.state.current], me = this;
    if (!sc || !sc.side) return;
    sc.side.forEach(function (s, i) {
      var T = ROAM_TILE, dx = (c + 0.5) * T - s.zone.x, dy = (r + 0.5) * T - s.zone.y;
      if (dx * dx + dy * dy > s.zone.r * s.zone.r) { me._sideArmed[i] = true; return; }   // left his zone: he can speak again
      if (me._sideArmed[i] !== false) { me._sideArmed[i] = false; me.sideTalk(i); }
    });
  }

  sideTalk(i) {
    var sc = SCENES[this.state.current], me = this, s = sc.side[i];
    clearTimeout(this._sideT);
    this.setState({ side: { i: i, say: false } });
    this._sideT = setTimeout(function () {
      me.setState({ side: { i: i, say: true } });
      me._sideT = setTimeout(function () { me.setState({ side: null }); }, s.holdMs || 2000);
    }, 450);
  }

  inTalk() {
    clearTimeout(this._sideT); if (this.state.side) this.setState({ side: null });
    var sc = SCENES[this.state.current], R = this._in, g = R.g, t0 = Date.now();
    if (!sc || !R) return;
    this.hintHide(true);      // the interaction starts: the hint slides out and stays away for the rest of this visit
    this._npcArmed = false; this._inGoal = null;
    this.clearMark(); this.dropKeys(); this.cafeClearTimers();
    var from = g.under(R.tgt || R.pos), talk = g.under(sc.talk);
    var tiles = roamPath(g, from, talk) || [];
    R.path = [g.spot(from.c, from.r)].concat(tiles.map(function (t) { return g.spot(t.c, t.r); }));   // tile by tile to the talk spot
    this._inAuto = { face: sc.talk.face, then: function () {
      this.cafeLater(function () { this.arriveScene(); }, Math.max(0, 450 - (Date.now() - t0)));   // the "!" always gets a moment
    } };
    this.setState({ cafePhase: "walk", npcBang: true });
    this.startInLoop();
  }

  arriveScene() {
    var sc = SCENES[this.state.current];
    if (sc.kind !== "dojo") this.setState({ npcBang: false });
    if (sc.kind === "speech") this.openSpeech();
    else if (sc.kind === "dojo") this.dojoArrive();
    else if (sc.kind === "gift") this.openGift();
    else if (sc.kind === "ask") this.openAsk();
    else if (sc.kind === "show") this.openShow();
    else this.openDialog();
  }

  // The interaction is over ("No", Quit, a card closed): the player has control again, right where he stands.
  toRoam() {
    this.cafeClearTimers();
    this._npcArmed = false;          // no repeat until he has left the zone and come back
    this._inGoal = null; this._inAuto = null;
    this._roamAt = Date.now();
    this.dropKeys();
    if (this._in) { this._in.path = null; this._in.ghost = false; }
    this.setState({ cafePhase: "roam", cafeWalking: false, npcBang: false, cafeTyped: 0, cafeSel: 0, dojoText: "", clipLift: 0, clipPop: false });
    this.grabFocus();
    if (this.state.dbg) this.drawDebug(0);
  }

  // Leave: walk to the doormat (if he is not on it yet), stop there in front of the door facing it, fade out to the village.
  leaveScene() {
    var sc = SCENES[this.state.current], R = this._in;
    this.stopCafe();
    this.hintHide(true);
    if (!sc || !R) { this.cafeFadeOut(); return; }
    var g = R.g, base = R.tgt || R.pos, here = g.under(base), pts = [g.spot(here.c, here.r)];
    this._inGoal = null; this.clearMark(); this.dropKeys();
    if (!g.mat[here.c + "," + here.r]) {                 // tile by tile to the doormat
      var tiles = roamPath(g, here, g.under(R.spawn)) || [];
      pts = pts.concat(tiles.map(function (t) { return g.spot(t.c, t.r); }));
    }
    R.path = pts;                                        // he stops on the mat: never walks over the wall or the door
    R.ghost = true;
    this._inAuto = { face: "down", then: function () { this.cafeFadeOut(); } };
    this.setState({ cafePhase: "walk", npcBang: false });
    this.startInLoop();
  }

  promptOf(sc) {
    if (sc.kind === "dojo") return this.state.dojoText || "";
    if (sc === SCENES.RX && this.state.argue) return argueLines(this.state.argue.count)[this.state.rxLine] || "";
    return sc.prompt;
  }




  // Shared letter-by-letter typing for the dialog box and the speech bubble.
  startTyping(text, onDone) {
    var self = this;
    if (this._typeTimer) clearInterval(this._typeTimer);
    this._typeDone = onDone || null;
    this._typeTimer = setInterval(function () {
      var n = self.state.cafeTyped + 1;
      self.setState({ cafeTyped: n });
      if (n >= text.length) { self.finishTyping(); }
    }, 38);
  }

  finishTyping() {
    var sc = SCENES[this.state.current];
    if (this._typeTimer) clearInterval(this._typeTimer);
    this._typeTimer = null;
    if (sc && this.state.cafeTyped < this.promptOf(sc).length) this.setState({ cafeTyped: this.promptOf(sc).length });
    var cb = this._typeDone;
    this._typeDone = null;
    if (cb) cb.call(this);
  }

  openDialog() {
    this.setState({ cafePhase: "dialog", cafeTyped: 0, cafeSel: 0 });
    this.startTyping(SCENES[this.state.current].prompt);
  }

  openSpeech() {
    var sc = SCENES[this.state.current];
    this.setState({ cafePhase: "speech", cafeTyped: 0, rxLine: 0 });
    if (sc === SCENES.RX && this.state.argue) this.argueNoteClear();   // the greeting is showing: the note has been used
    this.speakLine();
  }

  // One line of a speech bubble. The last line moves on by itself (as always); an earlier one waits for a click / Enter / tap.
  speakLine() {
    var sc = SCENES[this.state.current];
    this.startTyping(this.promptOf(sc), function () {
      if (this.moreLines()) return;
      this.cafeLater(function () { if (this.state.cafePhase === "speech") this.goSpiral(); }, sc.holdMs);
    });
  }

  moreLines() {
    var sc = SCENES[this.state.current];
    return sc === SCENES.RX && !!this.state.argue && this.state.rxLine < argueLines(this.state.argue.count).length - 1;
  }

  // Garage: the question types out in his speech bubble, then YES / NO comes up in the bottom-right box (the bubble stays).
  openAsk() {
    var sc = SCENES[this.state.current];
    this.setState({ cafePhase: "speech", cafeTyped: 0 });
    this.startTyping(sc.prompt, function () { this.setState({ cafePhase: "dialog", cafeSel: 0 }); });
  }

  // Garage: "Here's the update on the cars." types out in his bubble, then he lifts his clipboard towards you, a clipboard
  // icon pops above him, and about a second later (or on Enter / a tap) the spiral opens the clipboard.
  openShow() {
    var sc = SCENES[this.state.current];
    this.setState({ cafePhase: "speech", cafeTyped: 0 });
    this.startTyping(sc.prompt, function () {
      this.cafeLater(function () { if (this.state.cafePhase === "speech") this.showLift(); }, 700);
    });
  }

  showLift() {
    var sc = SCENES[this.state.current];
    this.cafeClearTimers();
    this.setState({ cafePhase: "show", clipLift: 1 });
    this.cafeLater(function () { this.setState({ clipLift: 2, clipPop: true }); }, 90);
    this.cafeLater(function () { if (this.state.cafePhase === "show") this.goSpiral(); }, sc.liftMs || 1000);
  }

  skipShow() {
    if (this.state.cafePhase === "show") this.goSpiral();
  }

  openGift() {
    this.setState({ cafePhase: "gift", cafeTyped: 0 });
    this.startTyping(SCENES[this.state.current].prompt);
  }

  // Click the gift box / press Enter: finish typing first, then open the gift.
  // Clicking the box while the text is typing just finishes the line.
  skipGiftTyping() {
    if (this.state.cafePhase === "gift" && this._typeTimer) this.finishTyping();
  }

  continueGift() {
    if (this.state.cafePhase !== "gift") return;
    if (this._typeTimer) { this.finishTyping(); return; }
    this.goSpiral();
  }

  skipSpeech() {
    if (this.state.cafePhase !== "speech") return;
    if (SCENES[this.state.current] && SCENES[this.state.current].kind === "dojo") { this.dojoAdvance(); return; }
    if (SCENES[this.state.current] && SCENES[this.state.current].kind === "ask") { if (this._typeTimer) this.finishTyping(); return; }
    if (SCENES[this.state.current] && SCENES[this.state.current].kind === "show") { if (this._typeTimer) this.finishTyping(); else this.showLift(); return; }
    if (this._typeTimer) { this.finishTyping(); return; }
    if (this.moreLines()) { this.setState({ rxLine: this.state.rxLine + 1, cafeTyped: 0 }); this.speakLine(); return; }
    this.goSpiral();
  }

  goSpiral() {
    this.cafeClearTimers();
    this.setState({ cafePhase: "spiralIn", cafeSel: 0 });
    this.cafeLater(function () {
      this.setState({ cafePhase: "menu", aboutEdge: ABOUT_FACE_MID });
      if (SCENES[this.state.current] && SCENES[this.state.current].cardType === "gift") this.htReset();
      if (SCENES[this.state.current] && SCENES[this.state.current].cardType === "about") this.aboutBoot(0);
      if (SCENES[this.state.current] && SCENES[this.state.current].cardType === "dojo") this.dojoBoot(0);
      if (SCENES[this.state.current] && SCENES[this.state.current].cardType === "menu") this.expBoot();
      if (SCENES[this.state.current] && SCENES[this.state.current].cardType === "clipboard") this.pcBoot();
    }, SPIRAL_MS + 80);
  }

  chooseYes() {
    if (this.state.cafePhase !== "dialog") return;
    if (SCENES[this.state.current].kind === "dojo") { this.dojoYes(); return; }
    this.goSpiral();
  }

  chooseNo() {
    if (this.state.cafePhase !== "dialog") return;
    this.setState({ cafeSel: 1 });
    if (SCENES[this.state.current].kind === "dojo") { this.dojoNo(); return; }
    this.toRoam();   // "No": control goes back to the player, inside the room
  }

  // ===== Shrihaan's Dojo: master cutscene =====
  // "!" (it popped when he walked into the zone) -> he stands before the stage -> short pause -> three lines (click / Enter for the next) -> YES / NO.
  dojoArrive() {
    this.setState({ cafePhase: "rest", dojoText: "", cafeTyped: 0 });
    this.cafeLater(function () { if (this.state.cafePhase === "rest") this.dojoSay(0); }, 500);
  }

  dojoSay(i) {
    var line = SCENES.BR.lines[i];
    this.setState({ cafePhase: "speech", npcBang: false, dojoIdx: i, dojoText: line, cafeTyped: 0 });
    this.startTyping(line);
  }

  dojoAdvance() {
    if (this._typeTimer) { this.finishTyping(); return; }
    if (this.state.dojoIdx < SCENES.BR.lines.length - 1) this.dojoSay(this.state.dojoIdx + 1);
    else this.dojoAsk();
  }

  // The last line stays in the bubble while the YES / NO box is up.
  dojoAsk() {
    var last = SCENES.BR.lines.length - 1, q = SCENES.BR.lines[last];
    this.setState({ cafePhase: "dialog", npcBang: false, dojoIdx: last, dojoText: q, cafeTyped: q.length, cafeSel: 0 });
  }

  dojoReply(text, then) {
    this.setState({ cafePhase: "dojoReply", dojoText: text, cafeTyped: 0 });
    this.startTyping(text, then);
  }

  dojoYes() {
    this.setState({ cafeSel: 0 });
    this.dojoReply(SCENES.BR.yesLine, function () {
      this.cafeLater(function () {
        this.dojoShake();
        this.cafeLater(function () { this.goSpiral(); }, 420);
      }, 500);
    });
  }

  dojoNo() {
    this.dojoReply(SCENES.BR.noLine, function () {
      this.cafeLater(function () { if (this.state.cafePhase === "dojoReply") this.toRoam(); }, SCENES.BR.holdMs);   // control goes back to the player
    });
  }

  // One light screen shake (scaled up a touch so no edge shows while it moves).
  dojoShake() {
    try {
      var el = typeof document !== "undefined" ? document.querySelector(".subpage") : null;
      if (el && el.animate) {
        el.animate([
          { transform: "translate(0, 0) scale(1.012)" },
          { transform: "translate(-8px, 5px) scale(1.012)" },
          { transform: "translate(7px, -5px) scale(1.012)" },
          { transform: "translate(-5px, -3px) scale(1.012)" },
          { transform: "translate(4px, 3px) scale(1.012)" },
          { transform: "translate(0, 0) scale(1)" }
        ], { duration: 380 });
      }
    } catch (e) {}
  }

  // Mount the fighting game (opponent select -> VS -> fight) once its container is on the page.
  dojoBoot(tries) {
    this.dojoKill();
    var sc = SCENES[this.state.current];
    if (!(this.state.modalOpen && sc && sc.cardType === "dojo" && this.state.cafePhase === "menu")) return;
    var root = typeof document !== "undefined" ? document.querySelector(".dj-root") : null;
    if (!root) { if (tries < 30) this.cafeLater(function () { this.dojoBoot(tries + 1); }, 50); return; }
    var me = this;
    this._dojoGame = newDojoGame();
    try {
      this._djCtl = createDojoGame(root, {
        game: this._dojoGame,
        bg: DOORS.BR.bg,
        stacked: !!(typeof window !== "undefined" && window.innerWidth && window.innerWidth < 768),
        visit: this._dojoVisit || (this._dojoVisit = {}),
        back: function () { me.menuBack(); }
      });
    } catch (e) { this._djCtl = null; this.menuBack(); }
  }

  dojoKill() {
    if (this._djCtl) { try { this._djCtl.destroy(); } catch (e) {} this._djCtl = null; }
  }

  // The Experience menu (js/experience-menu.js): drawn on the black spiral, inside the café scene; closing it reverses the spiral.
  expBoot() {
    this.expKill();
    var sc = SCENES[this.state.current];
    if (!(this.state.modalOpen && sc && sc.cardType === "menu" && this.state.cafePhase === "menu")) return;
    if (typeof document === "undefined" || typeof createExperienceMenu !== "function") return;
    var me = this;
    try { this._xm = createExperienceMenu({ mobile: djIsMobile(window), onClose: function () { me.menuBack(); } }); trackEvent("open-experience-menu"); }
    catch (e) { this._xm = null; this.menuBack(); }
  }

  expKill() {
    if (this._xm) { try { this._xm.destroy(); } catch (e) {} this._xm = null; }
  }

  // The projects clipboard (js/projects-clipboard.js): drawn on the black spiral, inside the garage scene; closing it reverses the spiral.
  pcBoot() {
    this.pcKill();
    var sc = SCENES[this.state.current];
    if (!(this.state.modalOpen && sc && sc.cardType === "clipboard" && this.state.cafePhase === "menu")) return;
    if (typeof document === "undefined" || typeof createProjectsClipboard !== "function") return;
    var me = this;
    this.setState({ clipPop: false });
    try { this._pc = createProjectsClipboard({ mobile: djIsMobile(window), onClose: function () { me.menuBack(); } }); trackEvent("open-projects-clipboard"); }
    catch (e) { this._pc = null; this.menuBack(); }
  }

  pcKill() {
    if (this._pc) { try { this._pc.destroy(); } catch (e) {} this._pc = null; }
  }


  backToVillage() {
    var sc = SCENES[this.state.current];
    var ph = this.state.cafePhase;
    if (sc && this.state.modalOpen) {
      if (ph === "roam" || ph === "dialog" || ph === "speech" || ph === "gift" || ph === "rest" || ph === "dojoReply") this.leaveScene();   // he walks to the doormat and out
      return;
    }
    if (this.state.modalOpen && !DOORS[this.state.current].notice) { this.toVillage(); return; }
    this.closeModal();
  }

  menuBack() {
    if (this.state.cafePhase !== "menu") return;
    this.aboutKill();
    this.dojoKill();
    this.expKill();
    this.pcKill();
    this.cafeClearTimers();
    this.setState({ gFlash: false, scrShake: false, cRare: false });
    this.setState({ cafePhase: "spiralOut" });
    this.cafeLater(function () {
      if (this._afterVillage || this._afterLeave) this.leaveScene();   // a link to another building: he walks to the doormat and out
      else this.toRoam();                                               // otherwise the player has control again, inside the room
    }, SPIRAL_MS + 80);
  }

  cafeFadeOut() {
    this.setState({ cafePhase: "fade", fade: true });
    this.cafeLater(function () {
      var dest = this._afterLeave;
      if (dest && DOORS[dest]) {
        // straight into another subpage, standing at its door for the walk-out later
        var fromTakes = this.state.current === "LX";
        this._afterLeave = null;
        this.stopCafe();
        if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; }
        var d = DOORS[dest];
        this.setState({ current: dest, modalOpen: true, visible: false, walking: false, menuOpen: false,
          pos: { x: sx(d.x), y: sy(d.y) }, cafePhase: "idle" });
        this.runLoader(this.assetsFor(dest), function () { if (dest === "RX" && fromTakes) this._fromTakes = true; if (SCENES[dest]) this.startCafe(); });
        var me = this;
        setTimeout(function () { me.setState({ fade: false }); }, 120);
        return;
      }
      this.stopCafe();
      this.runLoader(this.assetsFor(null), function () { this.closeModal(); this.setState({ cafePhase: "idle" }); });
      var self = this;
      setTimeout(function () { self.setState({ fade: false }); }, 120);
    }, 700);
  }

  // ===== Shared loading screen =====
  assetsFor(id) {
    var faces = [HT_IMG.serious, HT_IMG.shrug, HT_IMG.smug, HT_IMG.shocked];
    if (!id) return faces.concat(ASSET_VILLAGE);
    var d = DOORS[id] || {};
    var list = faces.concat(ASSET_HOUSE);
    if (d.bg) list.push(d.bg);
    if (id === "BR") list.push(FT.img, DOJO_STAGE_IMG);
    if (id === "TL") list.push("./assets/06ce6a3ecf5e011b3c81eafb67c03cd3.png", XM.cover, XM.page,
      EXPERIENCE_LOGOS.wedogood.src, EXPERIENCE_LOGOS.brownrice.src, EXPERIENCE_LOGOS.pyor.src, EXPERIENCE_LOGOS.boopin.src);
    if (id === "BL") list.push(PC.board, PC.clip, PC.flipped, PC.fold, GARAGE_LIFT[0], GARAGE_LIFT[1]);
    if (id === "TR") list = list.concat(["./assets/8b7f004a67fd998ce960e97b13df9b42.png", "./assets/0155764becdd4c4c962dc6c2ca96ed0b.png"]);
    if (id === "LX") list = list.concat(Object.keys(HT_IMG).map(function (k) { return HT_IMG[k]; }));
    if (id === "RX") list = list.concat(TICKETS.map(function (t) { return t.img; }), ["./assets/689cd1f8d53967891414e195aaa09270.png"]);
    return list;
  }

  // Show the loader until every url (and the pixel font) is ready, then run `then`.
  runLoader(urls, then) {
    var me = this;
    if (this._ldTimer) clearInterval(this._ldTimer);
    var token = (this._ldToken = (this._ldToken || 0) + 1);
    var uniq = urls.filter(function (u, i) { return u && urls.indexOf(u) === i; });
    var cached = uniq.every(function (u) { return IMG_DONE[u]; }) && this._fontsReady;
    var total = uniq.length + 1, done = 0;
    var bump = function () { done++; };
    var pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
    this._ldLines = [pick(LOADER_LINES.serious), pick(LOADER_LINES.shrug), pick(LOADER_LINES.smug), pick(LOADER_LINES.shocked)];
    var start = Date.now();
    var lineStart = start;
    this.setState({ ldOn: true, ldOut: false, ldShown: 0, ldStage: 0, ldDone: false, ldFlash: false, ldPop: "", ldText: "", menuOpen: false });
    uniq.forEach(function (u) { preloadImage(u, bump); });
    var fontDone = false;
    try {
      if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { fontDone = true; me._fontsReady = true; }, function () { fontDone = true; });
        setTimeout(function () { fontDone = true; }, 8000);
      } else fontDone = true;
    } catch (e) { fontDone = true; }

    var finishMoment = function (holdMs) {
      clearInterval(me._ldTimer); me._ldTimer = null;
      me.setState({ ldShown: 100, ldDone: true, ldFlash: true, ldStage: 4, ldText: LOADER_READY,
        ldPop: me.state.ldPop === "pop-a" ? "pop-b" : "pop-a" });
      setTimeout(function () { if (me._ldToken === token) me.setState({ ldFlash: false }); }, 320);
      setTimeout(function () {
        if (me._ldToken !== token) return;
        me.setState({ ldOut: true });
        setTimeout(function () {
          if (me._ldToken !== token) return;
          me.setState({ ldOn: false, ldOut: false, ldDone: false });
          if (then) then.call(me);
        }, 300);
      }, holdMs);
    };

    if (cached) {   // repeat visit: short version, just the finish moment (~600ms)
      this.setState({ ldShown: 100 });
      finishMoment(300);
      return;
    }

    this._ldTimer = setInterval(function () {
      if (me._ldToken !== token) { clearInterval(me._ldTimer); return; }
      var now = Date.now();
      var real = ((done + (fontDone ? 1 : 0)) / total) * 100;
      var timeCap = ((now - start) / 1200) * 100;           // at least ~1.2s on screen
      var target = Math.min(real, timeCap, 100);
      var shown = me.state.ldShown;
      shown = shown + Math.max(0, target - shown) * 0.18;   // ease toward the real progress
      if (target - shown < 0.4) shown = target;
      var allDone = real >= 100 && fontDone;
      if (allDone && shown >= 99.5) { finishMoment(500); return; }
      var shownCapped = allDone ? shown : Math.min(shown, 99);
      var stage = shownCapped < 30 ? 0 : (shownCapped < 60 ? 1 : (shownCapped < 90 ? 2 : 3));
      var upd = { ldShown: shownCapped, ldTick: me.state.ldTick + 1 };
      if (stage !== me.state.ldStage || !me.state.ldText) {
        if (stage !== me.state.ldStage) upd.ldPop = me.state.ldPop === "pop-a" ? "pop-b" : "pop-a";
        upd.ldStage = stage;
        lineStart = now;
      }
      var line = me._ldLines[stage];
      upd.ldText = line.slice(0, Math.max(1, Math.floor((now - lineStart) / 32)));
      me.setState(upd);
    }, 33);
  }

  // Building entry: door animation done -> fade to black -> loader -> scene.
  enterBuilding(id) {
    var me = this;
    this.setState({ fade: true });
    setTimeout(function () {
      me.setState({ modalOpen: true, cafePhase: "idle" });
      me.runLoader(me.assetsFor(id), function () { if (SCENES[id]) this.startCafe(); });
      setTimeout(function () { me.setState({ fade: false }); }, 60);
    }, 450);
  }

  // Back to the village through the loader, then the walk out of the door.
  toVillage() {
    var me = this;
    this.stopCafe();
    this.setState({ fade: true });
    setTimeout(function () {
      me.runLoader(me.assetsFor(null), function () {
        this.closeModal(); this.setState({ cafePhase: "idle" });
        if (this._finePrintNext) { this._finePrintNext = false; this.openResume(); }   // asked for from the menu inside a building
      });
      setTimeout(function () { me.setState({ fade: false }); }, 60);
    }, 300);
  }

  // ===== Contact Me: ticket board =====
  tkOn() {
    var sc = SCENES[this.state.current];
    return this.state.modalOpen && sc && sc.cardType === "tickets" && this.state.cafePhase === "menu";
  }

  tkPick(id) {
    if (!this.tkOn() || this.state.tkSel || this.state.trainOn) return;
    this.setState({ tkSel: id, tkStamp: false, tkBtns: false, tkCopied: false });
    this.cafeLater(function () { this.setState({ tkStamp: true, tkShake: true }); }, 450);
    this.cafeLater(function () { this.setState({ tkShake: false }); }, 800);
    this.cafeLater(function () { this.setState({ tkBtns: true }); }, 780);
  }

  tkBack() {
    if (!this.tkOn() || this.state.trainOn) return;
    this.setState({ tkSel: null, tkStamp: false, tkBtns: false, tkCopied: false });
  }

  tkUrl(id) {
    if (id === "linkedin") return CONTACT.LINKEDIN;
    if (id === "resume") return CONTACT.RESUME;
    var a = this.state.argue;
    if (!a || !a.count) return "mailto:" + CONTACT.EMAIL;
    var body = "Hey Shrihaan, I disagree with:\n" + a.takes.map(function (t, i) { return (i + 1) + ". " + t; }).join("\n");
    return "mailto:" + CONTACT.EMAIL + "?subject=" + encodeURIComponent("I disagree with your hot takes") + "&body=" + encodeURIComponent(body);
  }

  // Board now / Open mail app: ticket slides away, train whooshes past, then the link opens.
  tkBoard(id) {
    if (!this.tkOn() || this.state.trainOn) return;
    var url = this.tkUrl(id);
    trackEvent("click-" + id);   // click-linkedin, click-email, click-resume
    if (id === "resume") { this.resumeDownload(); url = null; }   // the resume ticket downloads the PDF, on the click itself
    this.setState({ tkAway: true, trainOn: true, tkBtns: false });
    this.cafeLater(function () {
      if (typeof window !== "undefined" && url && url.indexOf("[") === -1) {
        try { window.open(url, "_blank", "noopener"); } catch (e) {}
      }
    }, 1000);
    this.cafeLater(function () {
      this.setState({ tkSel: null, tkAway: false, trainOn: false, tkStamp: false, tkBtns: false, tkCopied: false });
    }, 1150);
  }

  tkCopy() {
    if (!this.tkOn()) return;
    var me = this, text = CONTACT.EMAIL;
    var done = function () { me.setState({ tkCopied: true }); me.cafeLater(function () { this.setState({ tkCopied: false }); }, 1600); };
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { me.tkCopyFallback(text); done(); });
      } else { this.tkCopyFallback(text); done(); }
    } catch (e) { done(); }
  }

  tkCopyFallback(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
    } catch (e) {}
  }

  // ===== Hot Takes: gift + cards =====
  htOn() {
    var sc = SCENES[this.state.current];
    return this.state.modalOpen && sc && sc.cardType === "gift" && this.state.cafePhase === "menu";
  }

  htReset() {
    this._htBusy = false;
    var seenAll = Object.keys(this._bag.collected).length >= HOT_TAKES.length;
    var banner = seenAll && !this._bag.banner;
    if (banner) { this._bag.banner = true; htBagSave(this._bag); }
    this.setState({ gp: "idle", gStage: "", gFlash: false, gPack: [], ci: 0, cDeg: 0, cNoAnim: true,
      cRare: false, cSlide: "", cLeaving: null, scrShake: false, revealed: {}, shufBanner: banner,
      collected: Object.keys(this._bag.collected).length });
    if (banner) this.cafeLater(function () { this.setState({ shufBanner: false }); }, 2800);
  }

  openGiftBox() {
    if (!this.htOn() || this.state.gp !== "idle") return;
    trackEvent("open-hot-takes-pack");
    var pack = drawPack(this._bag);
    htBagSave(this._bag);
    this._htBusy = true;
    this.setState({ gp: "opening", gStage: "shake", gPack: pack.concat([FINAL_TAKE]), shufBanner: false });
    this.cafeLater(function () { this.setState({ gStage: "lift" }); }, 900);
    this.cafeLater(function () { this.setState({ gFlash: true }); }, 1400);
    this.cafeLater(function () { this.setState({ gStage: "open" }); }, 1460);      // swap during the flash
    this.cafeLater(function () { this.setState({ gFlash: false, gStage: "fly" }); }, 1580);
    this.cafeLater(function () {
      this.setState({ gp: "cards", gStage: "", ci: 0, cDeg: 0, cNoAnim: true, cSlide: "", revealed: {},
        collected: Object.keys(this._bag.collected).length });
      this.htReveal(0);
    }, 2560);
  }

  // Flip card i face up (scorching cards tremble with a RARE! burst first).
  htReveal(i) {
    var t = this.state.gPack[i];
    this._htBusy = true;
    var scorch = t && !t.final && t.spice >= 5;
    var me = this;
    var flip = function () {
      me.setState({ cRare: false, cNoAnim: false, cDeg: 180 });
      if (t && !t.final) {
        me._visitSeen[t.id] = true;
      }
      var rev = Object.assign({}, me.state.revealed); rev[i] = true;
      me.setState({ revealed: rev });
      if (scorch) {
        me.setState({ scrShake: true });
        me.cafeLater(function () { this.setState({ scrShake: false }); }, 460);
      }
      me.cafeLater(function () { this._htBusy = false; }, 620);
    };
    if (scorch) {
      this.setState({ cRare: true });
      this.cafeLater(flip, 800);
    } else {
      this.cafeLater(flip, 60);
    }
  }

  cardNext() {
    if (!this.htOn() || this.state.gp !== "cards" || this._htBusy) return;
    var i = this.state.ci;
    if (i >= this.state.gPack.length - 1) return;
    var leaving = { idx: i };
    var already = !!this.state.revealed[i + 1];
    this._htBusy = true;
    this.setState({ cLeaving: leaving, ci: i + 1, cNoAnim: true, cDeg: already ? 180 : 0,
      cSlide: already ? (this.state.cSlide === "in-r-a" ? "in-r-b" : "in-r-a") : "" });
    this.cafeLater(function () { this.setState({ cLeaving: null }); }, 440);
    if (already) this.cafeLater(function () { this._htBusy = false; }, 400);
    else this.htReveal(i + 1);
  }

  cardBack() {
    if (!this.htOn() || this.state.gp !== "cards" || this._htBusy) return;
    var i = this.state.ci;
    if (i <= 0) return;
    this._htBusy = true;
    this.setState({ ci: i - 1, cNoAnim: true, cDeg: 180, cRare: false,
      cSlide: this.state.cSlide === "in-l-a" ? "in-l-b" : "in-l-a" });
    this.cafeLater(function () { this._htBusy = false; }, 400);
  }

  anotherPack() {
    if (!this.htOn() || this._htBusy) return;
    this.htReset();
  }

  // The last card's "Go to Contact Me": the only way the note to Contact Me is written.
  goContactFromTakes() {
    if (!this.htOn()) return;
    trackEvent("hot-takes-to-contact-me");
    var list = this.state.disList;
    var note = { from: "hottakes", count: list.length,
      takes: list.map(function (id) { var t = HOT_TAKES.filter(function (x) { return x.id === id; })[0]; return t ? t.text : ""; }) };
    this._argueNote = note;
    try { window.sessionStorage.setItem(ARGUE_KEY, JSON.stringify(note)); } catch (e) {}
    this._afterLeave = "RX";
    this.menuBack();
  }

  argueNoteRead() {
    if (this._argueNote) return this._argueNote;
    try { var raw = window.sessionStorage.getItem(ARGUE_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  argueNoteClear() {     // used once: gone as soon as Contact Me has read it for the greeting
    this._argueNote = null;
    try { window.sessionStorage.removeItem(ARGUE_KEY); } catch (e) {}
  }

  // DISAGREE (the button under a face-up card, or D): marks the take, and a red stamp thuds onto the card. Again to undo.
  htCanDisagree() {
    var t = this.state.gPack[this.state.ci];
    return this.htOn() && this.state.gp === "cards" && !!t && !t.final && this.state.cDeg === 180 && !!this.state.revealed[this.state.ci];
  }

  toggleDisagree() {
    if (!this.htCanDisagree()) return;
    var id = this.state.gPack[this.state.ci].id;
    var list = this.state.disList.slice(), at = list.indexOf(id);
    if (at >= 0) { list.splice(at, 1); this.setState({ disList: list, dThud: 0 }); return; }
    list.push(id);
    this.setState({ disList: list, dThud: id });
    this.cafeLater(function () { if (this.state.dThud === id) this.setState({ dThud: 0 }); }, 520);
  }

  onSwipeStart(e) {
    this._swipeX = (this.htOn() && this.state.gp === "cards") ? e.clientX : null;
  }

  onSwipeEnd(e) {
    if (this._swipeX == null) return;
    var dx = e.clientX - this._swipeX;
    this._swipeX = null;
    if (Math.abs(dx) < 50) return;
    if (dx < 0) this.cardNext(); else this.cardBack();
  }

  onAboutMove(e) {
    if (!(this.state.modalOpen && this.state.current === "TR" && this.state.cafePhase === "menu")) return;
    var el = typeof document !== "undefined" ? document.querySelector(".about-card") : null;
    if (!el) return;
    var r = el.getBoundingClientRect();
    if (!r.width) return;
    var x = ((e.clientX - r.left) / r.width) * 1920;
    var edge = Math.max(ABOUT_FACE_MID, Math.min(ABOUT_SHOULDER_END, x));
    if (Math.abs(edge - this.state.aboutEdge) >= 1) this.setState({ aboutEdge: edge });
  }

  onKey(e) {
    if (this.state.ldOn) return;
    if (this.state.modalOpen && DOORS[this.state.current] && DOORS[this.state.current].notice) {
      if (e.key === "Escape") { e.preventDefault(); this.closeModal(); }
      return;
    }
    var sc = SCENES[this.state.current];
    if (!this.state.modalOpen || !sc) return;
    var ph = this.state.cafePhase;
    var k = e.key;
    if (ph === "dialog") {
      if (this.state.cafeTyped < this.promptOf(sc).length) {
        if (k === "Enter" || k === " ") { e.preventDefault(); this.finishTyping(); }
        return;
      }
      if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") {
        e.preventDefault();
        this.setState({ cafeSel: this.state.cafeSel === 0 ? 1 : 0 });
      } else if (k === "Enter" || k === " ") {
        e.preventDefault();
        if (this.state.cafeSel === 0) this.chooseYes(); else this.chooseNo();
      }
    } else if (ph === "gift" && (k === "Enter" || k === " ")) {
      e.preventDefault();
      this.continueGift();
    } else if (ph === "speech" && (k === "Enter" || k === " ")) {
      e.preventDefault();
      this.skipSpeech();
    } else if (ph === "menu" && sc.cardType === "tickets") {
      if (k === "Escape") { e.preventDefault(); if (this.state.tkSel) this.tkBack(); else this.menuBack(); }
    } else if (ph === "menu" && sc.cardType === "gift") {
      if (k === "Escape") { e.preventDefault(); this.menuBack(); }
      else if (this.state.gp === "idle" && (k === "Enter" || k === " ")) { e.preventDefault(); this.openGiftBox(); }
      else if (this.state.gp === "cards" && (k === "ArrowRight" || k === "Enter")) { e.preventDefault(); this.cardNext(); }
      else if (this.state.gp === "cards" && k === "ArrowLeft") { e.preventDefault(); this.cardBack(); }
      else if (this.state.gp === "cards" && (k === "d" || k === "D") && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); this.toggleDisagree(); }
    } else if (ph === "menu" && sc.cardType === "about") {
      if (k === "Escape") { e.preventDefault(); this.menuBack(); }
    } else if (ph === "menu" && sc.cardType === "dojo") {
      // the fighting game listens for its own keys
    } else if (ph === "show" && (k === "Enter" || k === " ")) {
      e.preventDefault();
      this.skipShow();                                       // garage: straight into the spiral
    } else if (ph === "menu" && sc.cardType === "menu" && this._xm) {
      this._xm.key(e);                                       // the Experience menu: Enter, arrows, Escape
    } else if (ph === "menu" && sc.cardType === "clipboard" && this._pc) {
      this._pc.key(e);                                       // the projects clipboard: arrows, Enter, Escape
    } else if (ph === "menu" && (k === "Enter" || k === "Escape" || k === "Backspace")) {
      e.preventDefault();
      this.menuBack();
    }
  }

  renderVals() {
    var self = this;
    var fr = this.state.animFrame;
    var dogX = this.state.dogPos.x;
    var dogY = this.state.dogPos.y;
    var vChar = spriteFrame(ATLAS_V, "char", this.state.charDir, fr, this.state.walking);
    var vDog = spriteFrame(ATLAS_V, "dog", this.state.dogDir, fr, this.state.dogMoving);
    var hScene = this.state.modalOpen ? SCENES[this.state.current] : null;
    var hAtlas = hScene && hScene.atlas ? hScene.atlas : ATLAS_H;   // a scene can bring its own sprite sheet
    var hSnap = Math.round;   // whole-pixel positions, so the sprites stay crisp
    var hCharAtlas = hScene && hScene.charAtlas ? hScene.charAtlas : hAtlas;   // a scene can draw the trainer from a different sheet than the dog
    var hChar = spriteFrame(hCharAtlas, "char", this.state.cafeCharDir, fr, this.state.cafeWalking);
    var hDog = spriteFrame(hAtlas, "dog", this.state.cafeDogDir, fr, this.state.cafeDogMoving);
    var hCharFront = this.state.cafePos.y >= this.state.cafeDogPos.y;

    var scene = this.state.modalOpen ? SCENES[this.state.current] : null;
    var cafeOn = !!scene;
    // quest hint: the pop-up, who it points at, and an arrow at the trainer's side towards them
    var qOn = cafeOn && this.state.qhint !== "off" && !!QUEST_HINTS[this.state.current] && (this.state.cafePhase === "roam" || this.state.cafePhase === "walk" || this.state.qhint === "out");
    var qGuide = qOn && this.state.qhint === "in" && this.state.cafePhase === "roam";
    var qLeft = false, qArrow = { on: false, x: 0, y: 0, deg: 0, a: 0 };
    if (qOn) {
      var cp = this.state.cafePos;                         // never cover the trainer: if he is under the pop-up, it sits top left instead
      qLeft = cp.x + 70 > 1320 && cp.y - 160 < 250;
    }
    if (qGuide && scene.npc) {
      var tx = scene.npc.x + scene.npc.w / 2, ty = scene.npc.y + scene.npc.h / 2, ox = this.state.cafePos.x, oy = this.state.cafePos.y - 70;
      var ddx = tx - ox, ddy = ty - oy, dist = Math.sqrt(ddx * ddx + ddy * ddy);
      if (dist > 170) {
        var ang = Math.round(Math.atan2(ddy, ddx) / (Math.PI / 4)) * 45;   // eight pixel-art directions
        var rad = ang * Math.PI / 180;
        qArrow = { on: true, x: Math.round(ox + Math.cos(rad) * 92), y: Math.round(oy + Math.sin(rad) * 92), deg: ang,
          a: Math.max(0, Math.min(1, (dist - 170) / 330)).toFixed(2) };
      }
    }
    var prompt = scene ? this.promptOf(scene) : "";
    var aboutOn = this.state.modalOpen && this.state.current === "TR";
    var cafeNpcOn = this.state.modalOpen && this.state.current === "TL";
    var dojo = !!(scene && scene.kind === "dojo");
    var ask = !!(scene && scene.kind === "ask");
    var ph = this.state.cafePhase;
    var cafeDogP = this.state.cafeDogPos;
    var sideNpc = cafeOn && scene.side && this.state.side && (ph === "roam" || ph === "walk") ? scene.side[this.state.side.i] : null;   // garage: a working mechanic speaking
    var htOn = this.htOn();
    var tkOn = this.tkOn();
    var ldDog = spriteFrame(ATLAS_V, "dog", "right", Math.floor(this.state.ldTick * 33 / FRAME_MS), true);
    var stacked = typeof window !== "undefined" && window.innerWidth && window.innerWidth < 768 && !TOUCH_UI;   // phones are landscape: tickets in a row
    var sel = this.state.tkSel;
    var me = this;
    var tickets = TICKETS.map(function (t, i) {
      var x = stacked ? 690 : [100, 690, 1280][i];
      var y = stacked ? [190, 470, 750][i] : 380;
      var cls = "";
      if (sel) {
        if (sel === t.id) { cls = "sel" + (me.state.tkAway ? " away" : "") + (me.state.tkShake ? " shake" : ""); x = 690; y = 360; }
        else cls = "dim";
      }
      var sub = t.id === "linkedin" ? "Platform 1" : (t.id === "email" ? CONTACT.EMAIL : "In case you missed it");
      return {
        id: t.id, img: t.img, title: t.title, sub: sub, x: x, y: y,
        cls: cls + (me.state.argue && t.id !== "resume" ? " glow" : ""),   // after the Hot Takes greeting: LinkedIn and Email glow
        stamp: sel === t.id && me.state.tkStamp,
        boardBtn: sel === t.id && me.state.tkBtns && t.id !== "email",
        mailBtns: sel === t.id && me.state.tkBtns && t.id === "email",
        copyLabel: me.state.tkCopied ? "COPIED!" : "COPY",
        pick: function () { self.tkPick(t.id); },
        board: function (e) { if (e && e.stopPropagation) e.stopPropagation(); self.tkBoard(t.id); },
        copy: function (e) { if (e && e.stopPropagation) e.stopPropagation(); self.tkCopy(); }
      };
    });
    var pack = this.state.gPack;
    var ci = this.state.ci;
    var cur = pack[ci];
    var curFinal = !!(cur && cur.final);
    var curScorch = !!(cur && !cur.final && cur.spice >= 5 && this.state.cDeg === 180 && this.state.gp === "cards");
    function cardItem(t, idx, cls, deg, noanim) {
      if (!t) return null;
      var r = t.final ? "mild" : rarityOf(t.spice);
      var ch = [];
      for (var k = 1; k <= 5; k++) ch.push(!t.final && k <= t.spice ? HT_IMG.chilliFull : HT_IMG.chilliEmpty);
      return {
        key: idx,
        cls: cls,
        deg: deg,
        flipCls: noanim ? "noanim" : "",
        frontCls: deg === 180 && !t.final ? (r === "spicy" ? "glow" : (r === "scorching" ? "flame" : "")) : "",
        panelCls: t.final ? "tk-final" : "",
        frame: HT_IMG[r],
        meta: !t.final,
        category: t.category || "",
        num: t.id ? "#" + String(t.id).padStart(Math.max(2, String(HOT_TAKES.length).length), "0") : "",
        ch1: ch[0], ch2: ch[1], ch3: ch[2], ch4: ch[3], ch5: ch[4],
        rarity: r.toUpperCase(),
        rarityCls: r,
        text: t.text,
        fs: takeFontSize(t.text || "x"),
        face: HT_IMG[t.face] || HT_IMG.smug,
        dis: !t.final && me.state.disList.indexOf(t.id) >= 0,          // the DISAGREE stamp on its corner
        thud: !t.final && me.state.dThud === t.id,
        score: t.final ? { x: me.state.disList.length, y: Object.keys(me._visitSeen).length, line: scoreLine(me.state.disList.length) } : null
      };
    }
    // current card always first (keeps its element between cards); the card sliding away is drawn on top
    var cardItems = [];
    if (cur) cardItems.push(cardItem(cur, ci, (this.state.cRare ? "tremble " : "") + this.state.cSlide, this.state.cDeg, this.state.cNoAnim));
    if (this.state.cLeaving && pack[this.state.cLeaving.idx]) cardItems.push(cardItem(pack[this.state.cLeaving.idx], this.state.cLeaving.idx, "leaving", 180, true));
    var stackCards = [];
    var left = Math.max(0, 4 - ci);
    for (var sIdx = left; sIdx >= 1; sIdx--) stackCards.push({ off: sIdx * 6 });
    var aboutL = Math.round(this.state.aboutEdge - ABOUT_PHOTO_LEFT);

    var buildings = Object.keys(DOORS).map(function (id) {
      var d = DOORS[id];
      return {
        id: id,
        label: d.label,
        left: sx(d.hotspot.x),
        top: sy(d.hotspot.y),
        w: d.hotspot.w * S,
        h: d.hotspot.h * S,
        onClick: function (e) {
          var r = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : null;
          var bx = sx(d.hotspot.x), by = sy(d.hotspot.y);
          if (r && r.width) { bx += (e.clientX - r.left) / r.width * d.hotspot.w * S; by += (e.clientY - r.top) / r.height * d.hotspot.h * S; }
          self.villageClick(bx, by, id);
        }
      };
    });
    // near a door (about two tiles): its sign glows and an arrow bobs above it; near the signpost: "!"
    var roamOn = this.state.visible && !this.state.modalOpen && !this.state.fade, feet = { x: this.state.pos.x, y: this.state.pos.y - 8 };
    var near = {}, doorHints = [];
    Object.keys(DOORS).forEach(function (id) {
      var d = DOORS[id];
      if (!d.zone || !roamOn || self._auto) return;
      var zx = 0, zy = 0;
      d.zone.forEach(function (t) { zx += (t[0] + 0.5) * VILLAGE_TILE; zy += (t[1] + 0.5) * VILLAGE_TILE; });
      zx /= d.zone.length; zy /= d.zone.length;
      if ((feet.x - zx) * (feet.x - zx) + (feet.y - zy) * (feet.y - zy) <= 112 * 112) {
        near[id] = true;
        doorHints.push({ x: d.step.x, y: d.top - 30 });
      }
    });

    return {
      buildings: buildings,
      villageBg: VILLAGE_IMG.bg,
      noticeLabel: VILLAGE_SET === "new" ? "FINE PRINT" : "!",
      walking: this.state.walking,
      visible: this.state.visible,
      navLocked: !this.state.visible || !!this._auto,
      charX: Math.round(this.state.pos.x),               // whole pixels, so the sprites stay crisp
      charY: Math.round(this.state.pos.y),
      dogX: Math.round(dogX),
      dogY: Math.round(dogY),
      bgClick: function (e) { self.bgClick(e); },
      nearTL: near.TL ? "near" : "", nearTR: near.TR ? "near" : "", nearBL: near.BL ? "near" : "",
      nearRX: near.RX ? "near" : "", nearLX: near.LX ? "near" : "", nearBR: near.BR ? "near" : "",
      doorHints: doorHints,
      signBang: roamOn && this.nearSign(),
      markOn: !!this.state.mark && roamOn,
      markX: this.state.mark ? this.state.mark.x : 0,
      markY: this.state.mark ? this.state.mark.y : 0,
      markCls: this.state.markFade ? "fade" : "",
      soonOn: !!this.state.soon && roamOn,
      soonX: this.state.soon ? this.state.soon.x : 0,
      soonY: this.state.soon ? this.state.soon.y : 0,
      dbgOn: this.state.dbg && roamOn,
      dbgMsg: this.state.dbgMsg,
      moveHintOn: this.state.moveHint && roamOn && !this.state.ldOn,
      moveHintCls: this.state.moveHintFade ? "fade" : "",
      facing: this.state.facing,
      charZ: this._atDoor ? 2000 : Math.round(this.state.pos.y),   // depth order: whoever stands lower on the screen is in front (in a doorway he stays in front of the house)
      dogZ: Math.round(dogY),
      vFront: VILLAGE_FRONT_VIEW,
      charL: vChar.l, charT: vChar.t, charW: vChar.w, charH: vChar.h, charBX: vChar.bx, charBY: vChar.by,
      dogL: vDog.l, dogT: vDog.t, dogW: vDog.w, dogH: vDog.h, dogBX: vDog.bx, dogBY: vDog.by,
      cafeCharZ: hCharFront ? 10 : 9,
      cafeDogZ: hCharFront ? 9 : 10,
      hScale: scene && scene.spriteScale && !scene.atlas ? scene.spriteScale : 1,
      hCharScale: scene && scene.charScale ? scene.charScale : (scene && scene.spriteScale && !scene.atlas ? scene.spriteScale : 1),   // the trainer alone can be drawn bigger
      hAtlasImg: hAtlas.img || ASSET_HOUSE[0],
      hCharImg: hCharAtlas.img || ASSET_HOUSE[0],
      hCharL: hChar.l, hCharT: hChar.t, hCharW: hChar.w, hCharH: hChar.h, hCharBX: hChar.bx, hCharBY: hChar.by,
      hDogL: hDog.l, hDogT: hDog.t, hDogW: hDog.w, hDogH: hDog.h, hDogBX: hDog.bx, hDogBY: hDog.by,
      walkClass: this.state.walking ? "walking" : "",
      modalOpen: this.state.modalOpen,
      houseModalOpen: this.state.modalOpen && !DOORS[this.state.current].notice,
      pageTitle: DOORS[this.state.current].title || DOORS[this.state.current].page || "",
      pageBg: DOORS[this.state.current].bg || "",
      hasPageBg: !!DOORS[this.state.current].bg,
      pageBgAlt: DOORS[this.state.current].bgAlt || "",
      noticeModalOpen: this.state.modalOpen && !!DOORS[this.state.current].notice,
      noticeCls: stacked || TOUCH_UI ? "fp-mobile" : "",   // phones and tablets: the full-screen, large-text Fine Print
      noticeBackdrop: function (e) { if (e && e.target === e.currentTarget) self.closeModal(); },   // a click outside the pop-up closes it
      cafeOn: cafeOn,
      aboutOn: aboutOn,
      cafeNpcOn: cafeNpcOn,
      cafeCharX: hSnap(this.state.cafePos.x),
      cafeCharY: hSnap(this.state.cafePos.y),
      cafeDogX: hSnap(cafeDogP.x),
      cafeDogY: hSnap(cafeDogP.y),
      cafeFacing: this.state.cafeFacing,
      cafeScale: CAFE_SCALE,
      cafeWalkClass: this.state.cafeWalking ? "walking" : "",
      dialogOpen: cafeOn && ph === "dialog" && !dojo && !ask,
      dojoChoiceOpen: (dojo || ask) && ph === "dialog",
      choiceLabel: ask ? scene.prompt : "Will you fight?",
      npcBangOn: cafeOn && this.state.npcBang && (ph === "walk" || ph === "rest"),
      qHintOn: qOn,
      qHintCls: (this.state.qhint === "out" ? "out" : "in") + (this.state.qShake ? " shake" : "") + (qLeft ? " left" : "") + (this.state.touch ? " compact" : ""),
      qHintText: scene ? (QUEST_HINTS[this.state.current] || "") : "",
      qHintSub: QUEST_HINT_SUB,
      qHintLabel: scene ? (QUEST_HINTS[this.state.current] || "") + " " + QUEST_HINT_SUB : "",
      qHintGo: function (e) { if (e && e.stopPropagation) e.stopPropagation(); self.goToNpc(); },
      qHintClose: function (e) { if (e && e.stopPropagation) e.stopPropagation(); self.hintHide(true); self.grabFocus(); },
      qGuideOn: qGuide,
      qFeetX: scene && scene.npc ? Math.round(scene.npc.x + scene.npc.w / 2) : 0,
      qFeetY: scene && scene.npc ? Math.round(scene.npc.y + scene.npc.h - 4) : 0,
      qArrowOn: qArrow.on,
      qArrowX: qArrow.x, qArrowY: qArrow.y, qArrowDeg: qArrow.deg, qArrowA: qArrow.a,
      bangX: scene && scene.bang ? scene.bang.x : 0,
      bangY: scene && scene.bang ? scene.bang.y : 0,
      inWalkOn: cafeOn && ph === "roam",
      inClick: function (e) { self.inClick(e); },
      inMarkOn: cafeOn && ph === "roam" && !!this.state.mark,
      inDbgOn: this.state.dbg && cafeOn && (ph === "roam" || ph === "walk"),
      joyOn: this.state.touch && !this.state.ldOn && !this.state.menuOpen && !this.state.fade && (roamOn || (cafeOn && ph === "roam")),
      hudText: TOUCH_UI ? "Tap a building to visit" : "Click a building to visit",
      abCueText: TOUCH_UI ? "SWIPE UP " : "SCROLL ",
      abCueArrow: TOUCH_UI ? "\u25B2" : "\u25BC",
      moveHintText: TOUCH_UI ? "Tap or use the stick to move" : "WASD / arrows or click to move",
      joyX: this.state.joyX,
      joyY: this.state.joyY,
      dojoGameOpen: dojo && ph === "menu",
      dialogLabel: scene ? scene.label : "",
      speechOpen: cafeOn && (ph === "speech" || (dojo && (ph === "dialog" || ph === "dojoReply")) || (ask && ph === "dialog")),
      speechX: scene && scene.speechAt ? scene.speechAt.x : 0,
      speechShift: bubbleShift(scene && scene.speechAt ? scene.speechAt.x : 0, scene && scene.speechW ? scene.speechW : 600),
      speechY: scene && scene.speechAt ? scene.speechAt.y : 0,
      skipSpeech: function () { self.skipSpeech(); },
      liftOn: cafeOn && this.state.clipLift > 0,                              // garage: the mechanic lifting his clipboard
      liftSrc: GARAGE_LIFT[this.state.clipLift > 1 ? 1 : 0],
      clipPopOn: cafeOn && this.state.clipPop && ph === "show",
      popX: scene && scene.popAt ? scene.popAt.x : 0,
      popY: scene && scene.popAt ? scene.popAt.y : 0,
      showCatchOn: cafeOn && ph === "show",
      skipShow: function () { self.skipShow(); },
      dialogText: prompt.slice(0, this.state.cafeTyped),
      typedDone: this.state.cafeTyped >= prompt.length,
      cardTitle: scene ? scene.card : "",
      cardNote: scene ? scene.note : "",
      cardClass: scene && scene.cardClass ? scene.cardClass : "",
      backToVillage: function () { self.backToVillage(); },
      yesClass: this.state.cafeSel === 0 ? "sel" : "",
      noClass: this.state.cafeSel === 1 ? "sel" : "",
      chooseYes: function () { self.chooseYes(); },
      chooseNo: function () { self.chooseNo(); },
      spiralOn: cafeOn && (ph === "spiralIn" || ph === "spiralOut" || (ph === "menu" && scene.cardType !== "gift" && scene.cardType !== "tickets")),
      spiralClass: ph === "spiralIn" ? "spiral-in" : (ph === "spiralOut" ? "spiral-out" : "spiral-on"),   // solid black, under every card
      tiles: TILES,
      menuCardOpen: cafeOn && ph === "menu" && scene.cardType === "menu",
      blankCardOpen: cafeOn && ph === "menu" && scene.cardType === "blank",
      sideBangOn: !!sideNpc && !this.state.side.say,
      sideSayOn: !!sideNpc && this.state.side.say,
      sideX: sideNpc ? sideNpc.bang.x : 0,
      sideBangY: sideNpc ? sideNpc.bang.y : 0,
      sideSayY: sideNpc ? sideNpc.sayAt.y : 0,
      sideText: sideNpc ? sideNpc.line : "",
      sideShift: bubbleShift(sideNpc ? sideNpc.bang.x : 0, 600),
      aboutCardOpen: cafeOn && ph === "menu" && scene.cardType === "about",
      aboutToExperience: function () { self.aboutToBuilding("TL"); },
      aboutToProjects: function () { self.aboutToBuilding("BL"); },
      ldOn: this.state.ldOn,
      ldOutCls: this.state.ldOut ? "out" : "",
      ldFace: [HT_IMG.serious, HT_IMG.shrug, HT_IMG.smug, HT_IMG.shocked, HT_IMG.smug][this.state.ldStage],
      ldPopCls: this.state.ldPop,
      ldDone: this.state.ldDone,
      ldText: this.state.ldText,
      ldFlashCls: this.state.ldFlash ? "flash" : "",
      ldFillW: Math.round(708 * Math.min(100, this.state.ldShown) / 100),
      ldPctText: Math.floor(this.state.ldShown) + "%",
      ldDogW: ldDog.w, ldDogH: ldDog.h, ldDogBX: ldDog.bx, ldDogBY: ldDog.by,
      ticketSceneOpen: tkOn,
      tickets: tickets,
      tkBackOn: tkOn && !!this.state.tkSel && !this.state.trainOn,
      tkBack: function () { self.tkBack(); },
      trainOn: tkOn && this.state.trainOn,
      speechW: scene && scene.speechW ? scene.speechW : scene && scene.speechAt && scene === SCENES.RX ? Math.min(640, prompt.length * 16 + 64) : 600,
      speechWrap: scene === SCENES.RX ? "normal" : (scene && scene.speechWrap ? scene.speechWrap : "nowrap"),
      giftSceneOpen: htOn,
      giftBoxOn: htOn && (this.state.gp === "idle" || this.state.gp === "opening"),
      giftIdle: htOn && this.state.gp === "idle",
      giftBoxCls: this.state.gp === "idle" ? "idle" : (this.state.gStage === "shake" ? "shake" : (this.state.gStage === "lift" ? "lift" : (this.state.gStage === "fly" ? "out" : "open"))),
      giftSrc: this.state.gp === "idle" || this.state.gStage === "shake" ? HT_IMG.giftClosed : (this.state.gStage === "lift" ? HT_IMG.giftLifting : HT_IMG.giftOpen),
      openGiftBox: function () { self.openGiftBox(); },
      flashOn: htOn && this.state.gFlash,
      flyOn: htOn && this.state.gStage === "fly",
      flyCards: [0, 1, 2, 3, 4].map(function (k) {
        return { delay: k * 110, dx: [-260, -130, 0, 130, 260][k], r: [-24, -12, 6, 14, 24][k], sx: (4 - k) * 6, sy: (4 - k) * 6 };
      }),
      cardsOn: htOn && this.state.gp === "cards",
      stackCards: stackCards,
      cardItems: cardItems,
      rareOn: htOn && this.state.cRare,
      embersOn: htOn && curScorch,
      scrShakeCls: this.state.scrShake ? "scr-shake" : "",
      isFinal: curFinal,
      notFinal: !curFinal,
      backDisabled: this.state.ci <= 0,
      cardNext: function () { self.cardNext(); },
      cardBack: function () { self.cardBack(); },
      anotherPack: function () { self.anotherPack(); },
      goContact2: function () { self.goContactFromTakes(); },
      disOn: this.htCanDisagree(),
      disSet: !!(cur && !cur.final && this.state.disList.indexOf(cur.id) >= 0),
      toggleDisagree: function (e) { if (e && e.stopPropagation) e.stopPropagation(); self.toggleDisagree(); },
      cardCount: (Math.min(this.state.ci, 4) + 1) + " / 5",
      collectedCount: this.state.collected,
      collectedTotal: HOT_TAKES.length,
      shufBanner: !!(htOn && this.state.shufBanner && this.state.gp === "idle"),
      giftOpen: cafeOn && ph === "gift",
      continueGift: function (e) { if (e && e.stopPropagation) e.stopPropagation(); self.continueGift(); },
      skipGiftTyping: function () { self.skipGiftTyping(); },
      // clear photo stays fully solid under the fading pixel layer (no dark seam), then stops hard
      clearMask: "linear-gradient(to right, #000 " + (aboutL + ABOUT_FEATHER) + "px, transparent " + (aboutL + ABOUT_FEATHER) + "px)",
      pixMask: "linear-gradient(to right, transparent " + (aboutL - ABOUT_FEATHER) + "px, #000 " + (aboutL + ABOUT_FEATHER) + "px)",
      menuBack: function () { self.menuBack(); },
      cafeBusy: (cafeOn && (ph === "walk" || ph === "spiralIn" || ph === "spiralOut")) || ph === "fade",
      fadeClass: this.state.fade ? "on" : "",
      closeModal: function () { self.closeModal(); },
      menuOpen: this.state.menuOpen,
      menuClass: this.state.menuOpen ? "open" : "",
      openMenu: function () { self.setState({ menuOpen: true }); },
      closeMenu: function () { self.setState({ menuOpen: false }); },
      goAbout: function () { self.menuGo("TR"); },
      goExperience: function () { self.menuGo("TL"); },
      goProjects: function () { self.menuGo("BL"); },
      goContact: function () { self.menuGo("RX"); },
      goHotTakes: function () { self.menuGo("LX"); },
      goDojo: function () { self.menuGo("BR"); },
      goFinePrint: function () { self.menuFinePrint(); }
    };
  }
}
