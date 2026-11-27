// main.js - game loop, screen states and staged screenshot scenes.
// States: title -> play <-> paused -> end (caught or escaped) -> title.
// ?shot=title|play|kitchen|end composes one deterministic mid-action moment
// per scene so screenshots never depend on lucky timing.
var TR_GAME = (function () {
  var C = TR_CONFIG;
  var canvas = null;
  var ctx = null;
  var world = null;
  var lastTime = 0;
  var shotMode = null;
  var shotDrawn = false;

  function query(name) {
    var m = window.location.search.match(new RegExp("[?&]" + name + "=([^&]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  }

  function init() {
    canvas = document.getElementById("game");
    ctx = canvas.getContext("2d");
    canvas.width = C.canvasWidth;
    canvas.height = C.canvasHeight;
    world = TR_WORLD.newRun();
    world.bestDistance = TR_WORLD.loadBest();
    TR_INPUT.attach(canvas, function () { TR_AUDIO.unlock(); });
    shotMode = query("shot");
    if (shotMode) stageShot(shotMode);
    window.addEventListener("resize", fitCanvas);
    fitCanvas();
    lastTime = performance.now();
    requestAnimationFrame(frame);
  }

  function fitCanvas() {
    var scale = Math.min(window.innerWidth / C.canvasWidth, window.innerHeight / C.canvasHeight);
    canvas.style.width = Math.floor(C.canvasWidth * scale) + "px";
    canvas.style.height = Math.floor(C.canvasHeight * scale) + "px";
  }

  function startRun() {
    var best = world.bestDistance;
    world = TR_WORLD.newRun();
    world.bestDistance = best;
    world.state = "play";
    world.message = "RUN! The farmer is coming!";
    world.messageTimer = 1.6;
    TR_AUDIO.gobble();
  }

  function togglePause() {
    if (world.state === "play") world.state = "paused";
    else if (world.state === "paused") world.state = "play";
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (!shotMode) {
      step(dt);
    } else if (!shotDrawn) {
      // Staged scenes render one composed frame and hold it.
      TR_RENDER.draw(ctx, world);
      shotDrawn = true;
    }
    requestAnimationFrame(frame);
  }

  function step(dt) {
    // Global keys, whatever the screen.
    if (TR_INPUT.justPressed("M")) {
      world.muted = TR_AUDIO.toggleMute();
    }
    if (world.state === "title") {
      world.time += dt;
      if (TR_INPUT.justPressed("Enter") || TR_INPUT.justPressed("Space")) {
        startRun();
      } else {
        TR_INPUT.clickButton();
      }
    } else if (world.state === "play") {
      if (TR_INPUT.justPressed("P") || TR_INPUT.justPressed("Escape")) {
        togglePause();
      } else {
        TR_WORLD.update(world, dt, TR_INPUT);
      }
    } else if (world.state === "paused") {
      if (TR_INPUT.justPressed("P") || TR_INPUT.justPressed("Escape")) {
        togglePause();
      }
    } else if (world.state === "end") {
      world.time += dt;
      if (TR_INPUT.justPressed("R") || TR_INPUT.justPressed("Enter") || TR_INPUT.justPressed("Space")) {
        startRun();
      } else {
        TR_INPUT.clickButton();
      }
    }
    TR_RENDER.draw(ctx, world);
    TR_INPUT.endFrame();
  }

  // Deterministic staged scenes for screenshots. Every element is placed
  // by hand: no random spawns, no timing luck.
  function stageShot(scene) {
    if (scene === "title") {
      world.state = "title";
      world.time = 1.2;
      world.bestDistance = 412;
      return;
    }
    if (scene === "play") {
      world.state = "play";
      world.time = 12.4;
      world.distance = 182;
      world.score = 1240;
      world.lives = 3;
      world.combo = 3;
      world.comboTimer = 2.0;
      world.gap = 78; // farmer close behind, chasing
      world.farmerMood = "CHASE";
      world.farmerSpotted = true;
      world.message = "SPOTTED! RUN!";
      world.messageTimer = 5;
      world.turkey.lane = 1;
      world.turkey.y = C.laneY[1];
      world.turkey.targetY = C.laneY[1];
      world.turkey.bob = 1.0;
      // Glowing oven blocking the middle lane, knife mid-air above it.
      world.obstacles.push({ kind: "oven", lane: 1, x: 760, w: C.ovenWidth, h: C.ovenHeight, passed: false });
      world.obstacles.push({ kind: "knife", lane: 0, x: 900, w: 74, h: 30, spin: 0.8, passed: false });
      world.obstacles.push({ kind: "hay", lane: 2, x: 1060, w: C.hayWidth, h: C.hayHeight, passed: false });
      // Corn trail in the free top lane.
      world.corns.push({ lane: 0, x: 620, y: C.laneY[0] - 10, bob: 1.0, taken: false });
      world.corns.push({ lane: 0, x: 684, y: C.laneY[0] - 10, bob: 2.0, taken: false });
      world.corns.push({ lane: 0, x: 748, y: C.laneY[0] - 10, bob: 3.0, taken: false });
      return;
    }
    if (scene === "kitchen") {
      world.state = "play";
      world.time = 34.0;
      world.distance = 468;
      world.score = 2980;
      world.lives = 2;
      world.combo = 2;
      world.comboTimer = 1.5;
      world.gap = 120;
      world.farmerMood = "CHASE";
      world.farmerSpotted = true;
      world.message = "THE KITCHEN! DODGE THE OVEN!";
      world.messageTimer = 5;
      world.turkey.lane = 2;
      world.turkey.y = C.laneY[2];
      world.turkey.targetY = C.laneY[2];
      world.turkey.bob = 2.0;
      world.turkey.jumping = true;
      world.turkey.jumpY = -52;
      world.turkey.vy = -200;
      world.obstacles.push({ kind: "oven", lane: 2, x: 700, w: C.ovenWidth, h: C.ovenHeight, passed: false });
      world.obstacles.push({ kind: "oven", lane: 1, x: 980, w: C.ovenWidth, h: C.ovenHeight, passed: false });
      world.obstacles.push({ kind: "knife", lane: 2, x: 560, w: 74, h: 30, spin: 2.1, passed: false });
      world.obstacles.push({ kind: "knife", lane: 0, x: 1120, w: 74, h: 30, spin: 4.4, passed: false });
      world.corns.push({ lane: 1, x: 620, y: C.laneY[1] - 10, bob: 0.5, taken: false });
      world.corns.push({ lane: 1, x: 684, y: C.laneY[1] - 10, bob: 1.5, taken: false });
      return;
    }
    if (scene === "end") {
      world.state = "play";
      world.time = 58.0;
      world.distance = 600;
      world.score = 4120;
      world.lives = 2;
      world.cornEaten = 34;
      world.bestCombo = 5;
      world.bestDistance = 600;
      TR_WORLD.endRun(world, "escaped");
      return;
    }
    // Unknown shot name: fall back to the title screen.
    world.state = "title";
    world.time = 1.0;
  }

  // Test hooks for the automated playtest: read-only state, no cheating.
  function testState() {
    return {
      state: world.state,
      distance: Math.floor(world.distance),
      score: Math.floor(world.score),
      lives: world.lives,
      gap: Math.round(world.gap),
      result: world.result,
      grade: world.grade,
      stars: world.stars,
      obstacles: world.obstacles.length,
      corns: world.corns.length
    };
  }

  function forceEnd(result) {
    TR_WORLD.endRun(world, result);
  }

  function forceHit() {
    world.turkey.invuln = 0;
    world.turkey.dashTimer = 0;
    world.obstacles.push({ kind: "knife", lane: world.turkey.lane, x: C.turkeyX + 10, w: 74, h: 30, spin: 0, passed: false });
  }

  return {
    init: init,
    startRun: startRun,
    togglePause: togglePause,
    testState: testState,
    forceEnd: forceEnd,
    forceHit: forceHit,
    getWorld: function () { return world; }
  };
})();

window.TR_GAME = TR_GAME;
document.addEventListener("DOMContentLoaded", function () { TR_GAME.init(); });
