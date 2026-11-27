// config.js - every tuning number for Turkey Run: Escape the Farmer.
// One place to balance the game: speeds, distances, spawn rates, scoring.
var TR_CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  groundTop: 250,
  groundBottom: 640,
  // Three run lanes (top, middle, bottom) across the yard and kitchen floor.
  laneY: [330, 450, 570],
  turkeyX: 240,
  turkeyRadius: 42,
  // The run is 600 metres from the coop to the forest gate.
  escapeDistance: 600,
  // Stage boundaries in metres: farmyard, barn, kitchen.
  stageBounds: [0, 200, 400, 600],
  stageNames: ["FARMYARD", "BARN", "KITCHEN"],
  stageColors: {
    farmyard: { sky: "#f7c873", ground: "#b5762e", grass: "#7da23a" },
    barn: { sky: "#e8a35c", ground: "#8a5a28", grass: "#6d8a2f" },
    kitchen: { sky: "#d98a4a", ground: "#a86432", grass: "#5d7a2a" }
  },
  baseSpeed: 150,        // world scroll, pixels per second
  speedPerStage: 26,     // extra scroll per stage
  distanceRate: 4.6,     // metres per second at base speed
  dashSpeed: 340,        // scroll speed while dashing
  dashTime: 0.38,        // seconds of dash
  dashCooldown: 1.1,     // seconds before the next dash
  jumpVelocity: -640,    // pixels per second, upward
  gravity: 2100,         // pixels per second squared
  maxLives: 3,
  startGap: 175,         // pixels between farmer and turkey at start
  catchGap: 34,          // farmer catches the turkey at this gap
  maxGap: 280,           // farmer falls this far back at most
  gapCreep: 2.5,         // farmer gains this many px per second, always
  gapLungeOnHit: 62,     // farmer lunges this far on every hit
  gapGainCorn: 7,        // farmer loses this much ground per corn
  gapGainDash: 12,       // farmer loses this much ground per dash
  gapRecover: 9,         // gap recovered per second while unspotted
  spawnInterval: 0.95,   // seconds between spawn waves
  spawnIntervalMin: 0.55,// fastest spawn interval in the kitchen
  cornScore: 10,
  comboWindow: 3.0,      // seconds to keep a corn combo alive
  comboCap: 5,
  distanceScore: 2,      // points per metre survived
  invulnTime: 1.3,       // seconds of safety after a hit
  knifeSpeed: 420,       // knives fly faster than the world scrolls
  knifeSpin: 9,          // radians per second of knife spin
  ovenWidth: 86,
  ovenHeight: 150,
  hayWidth: 78,
  hayHeight: 52,
  cornRadius: 15,
  // Grades on the end screen, by final score.
  gradeBands: [
    { min: 5200, grade: "S", stars: 3 },
    { min: 3800, grade: "A", stars: 3 },
    { min: 2400, grade: "B", stars: 2 },
    { min: 1200, grade: "C", stars: 1 },
    { min: 0, grade: "D", stars: 1 }
  ]
};
