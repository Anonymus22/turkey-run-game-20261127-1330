// world.js - the run itself: turkey, farmer AI, obstacles, corn, stages.
// The turkey auto-runs toward the forest gate 600m away. The farmer starts
// behind and creeps closer; every hit lets him lunge. Corn pushes him back,
// dashes push him back, and a clean stretch lets the turkey pull away.
// Farmer AI has three moods: PATROL (far back, searching), CHASE (closing
// in, spotted the turkey), CORNER (right behind, one more mistake ends it).
var TR_WORLD = (function () {
  var C = TR_CONFIG;

  function laneY(lane) {
    return C.laneY[lane];
  }

  function stageIndex(distance) {
    if (distance < C.stageBounds[1]) return 0;
    if (distance < C.stageBounds[2]) return 1;
    return 2;
  }

  function newRun() {
    return {
      state: "title",
      time: 0,
      distance: 0,
      score: 0,
      lives: C.maxLives,
      combo: 0,
      comboTimer: 0,
      bestCombo: 0,
      cornEaten: 0,
      hitsTaken: 0,
      gap: C.startGap,
      farmerMood: "PATROL",
      farmerSpotted: false,
      turkey: {
        lane: 1, y: laneY(1), targetY: laneY(1),
        vy: 0, jumping: false, jumpY: 0,
        dashTimer: 0, dashCooldown: 0, invuln: 0,
        bob: 0, squash: 0, facing: 1
      },
      obstacles: [],
      corns: [],
      particles: [],
      floats: [],
      spawnTimer: 0.6,
      shake: 0,
      flash: 0,
      slowmo: 0,
      result: null, // "escaped" or "caught"
      grade: null,
      stars: 0,
      bestDistance: 0,
      muted: false,
      message: "",
      messageTimer: 0
    };
  }

  function loadBest() {
    try {
      var v = window.localStorage.getItem("turkeyrun.best");
      return v ? Number(v) : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBest(d) {
    try {
      window.localStorage.setItem("turkeyrun.best", String(Math.floor(d)));
    } catch (e) { /* storage unavailable, best stays in memory */ }
  }

  function gradeFor(score) {
    for (var i = 0; i < C.gradeBands.length; i++) {
      if (score >= C.gradeBands[i].min) return C.gradeBands[i];
    }
    return C.gradeBands[C.gradeBands.length - 1];
  }

  function addFloat(w, x, y, text, color, big) {
    w.floats.push({ x: x, y: y, text: text, color: color, big: !!big, life: 1.0 });
  }

  function burst(w, x, y, color, n, speed) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var s = (speed || 160) * (0.4 + Math.random() * 0.8);
      w.particles.push({
        x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
        life: 0.6 + Math.random() * 0.4, max: 1, color: color, size: 3 + Math.random() * 4
      });
    }
  }

  function spawnWave(w) {
    var stage = stageIndex(w.distance);
    var r = Math.random();
    // Pick which lanes get an obstacle; always leave at least one lane open.
    var lanes = [0, 1, 2].sort(function () { return Math.random() - 0.5; });
    var blocked = 0;
    var maxBlocked = stage === 0 ? 1 : 2;
    var x = C.canvasWidth + 80;
    if (r < 0.62) {
      var kinds = ["oven", "knife", "hay"];
      if (stage === 2) kinds = ["oven", "oven", "knife", "knife", "hay"];
      if (stage === 0) kinds = ["hay", "knife", "oven"];
      var count = (stage === 2 && Math.random() < 0.45) ? 2 : 1;
      for (var i = 0; i < count && blocked < maxBlocked; i++) {
        var kind = kinds[Math.floor(Math.random() * kinds.length)];
        var lane = lanes[blocked];
        blocked++;
        var ox = x + i * 190;
        if (kind === "oven") {
          w.obstacles.push({ kind: "oven", lane: lane, x: ox, w: C.ovenWidth, h: C.ovenHeight, passed: false });
        } else if (kind === "knife") {
          w.obstacles.push({ kind: "knife", lane: lane, x: ox, w: 74, h: 30, spin: Math.random() * 6, passed: false });
        } else {
          w.obstacles.push({ kind: "hay", lane: lane, x: ox, w: C.hayWidth, h: C.hayHeight, passed: false });
        }
      }
    }
    // Corn trail in a free lane, sometimes a zigzag of three.
    if (Math.random() < 0.72) {
      var freeLane = lanes[blocked] !== undefined ? lanes[blocked] : lanes[0];
      var n = 2 + Math.floor(Math.random() * 3);
      for (var j = 0; j < n; j++) {
        w.corns.push({
          lane: freeLane, x: x + 60 + j * 64,
          y: laneY(freeLane) - 10, bob: Math.random() * 6, taken: false
        });
      }
    }
  }

  function hitTurkey(w, kind) {
    var t = w.turkey;
    if (t.invuln > 0 || t.dashTimer > 0) return;
    w.lives--;
    w.hitsTaken++;
    w.combo = 0;
    w.comboTimer = 0;
    t.invuln = C.invulnTime;
    t.squash = 1;
    w.gap = Math.max(C.catchGap - 6, w.gap - C.gapLungeOnHit);
    w.shake = 0.22;
    w.flash = 0.35;
    burst(w, C.turkeyX, t.y - 20, "#ffffff", 10, 220);
    burst(w, C.turkeyX, t.y - 20, "#c0392b", 8, 180);
    addFloat(w, C.turkeyX, t.y - 70, "-1 HEART!", "#ff5a4e", true);
    TR_AUDIO.hit();
    if (w.lives <= 0) {
      endRun(w, "caught");
    }
  }

  function endRun(w, result) {
    w.state = "end";
    w.result = result;
    var distanceScore = Math.floor(w.distance) * C.distanceScore;
    w.score += distanceScore;
    var g = gradeFor(w.score);
    w.grade = g.grade;
    w.stars = result === "escaped" ? Math.max(g.stars, 2) : g.stars;
    if (w.distance > w.bestDistance) {
      w.bestDistance = Math.floor(w.distance);
      saveBest(w.bestDistance);
    }
    if (result === "escaped") {
      TR_AUDIO.escaped();
      burst(w, C.turkeyX, w.turkey.y - 40, "#ffd34d", 24, 300);
      burst(w, C.turkeyX, w.turkey.y - 40, "#7da23a", 16, 240);
    } else {
      TR_AUDIO.caught();
      w.slowmo = 0.5;
    }
  }

  function updateTurkey(w, dt, input) {
    var t = w.turkey;
    var up = input.justPressed("ArrowUp") || input.justPressed("W");
    var down = input.justPressed("ArrowDown") || input.justPressed("S");
    if (up && t.lane > 0) { t.lane--; t.targetY = laneY(t.lane); TR_AUDIO.jump(); }
    if (down && t.lane < 2) { t.lane++; t.targetY = laneY(t.lane); TR_AUDIO.jump(); }
    var jumpKey = input.justPressed("Space");
    if (jumpKey && !t.jumping) {
      t.jumping = true;
      t.vy = C.jumpVelocity;
      TR_AUDIO.jump();
    }
    // Click (not on a button) dashes toward the pointer.
    var click = input.clickPoint();
    if (click && t.dashCooldown <= 0) {
      startDash(w);
      t.facing = click.x >= C.turkeyX ? 1 : -1;
    }
    if ((input.justPressed("X") || input.justPressed("Shift")) && t.dashCooldown <= 0) {
      startDash(w);
    }
    if (t.dashTimer > 0) t.dashTimer -= dt;
    if (t.dashCooldown > 0) t.dashCooldown -= dt;
    if (t.invuln > 0) t.invuln -= dt;
    if (t.squash > 0) t.squash = Math.max(0, t.squash - dt * 3);
    // Lane easing and jump physics.
    var dy = t.targetY - t.y;
    t.y += dy * Math.min(1, dt * 12);
    if (t.jumping) {
      t.jumpY += t.vy * dt;
      t.vy += C.gravity * dt;
      if (t.jumpY >= 0) {
        t.jumpY = 0;
        t.jumping = false;
        t.squash = 1;
      }
    }
    t.bob += dt * 10;
  }

  function startDash(w) {
    var t = w.turkey;
    t.dashTimer = C.dashTime;
    t.dashCooldown = C.dashCooldown;
    w.gap = Math.min(C.maxGap, w.gap + C.gapGainDash);
    TR_AUDIO.dash();
    burst(w, C.turkeyX - 30, t.y, "#ffe9a8", 8, 140);
  }

  function updateFarmer(w, dt) {
    // Farmer AI: creep closer always, faster when the turkey is hurt or slow.
    // A clean stretch lets the turkey pull away; corn pushes him back.
    var stage = stageIndex(w.distance);
    var creep = C.gapCreep + stage * 1.1;
    if (w.turkey.dashTimer > 0) creep = -30;
    w.gap -= creep * dt;
    if (w.gap > C.maxGap) w.gap = C.maxGap;
    var wasSpotted = w.farmerSpotted;
    if (w.gap < 130) {
      w.farmerMood = "CHASE";
      w.farmerSpotted = true;
    } else if (w.gap < 200) {
      w.farmerMood = "CHASE";
      w.farmerSpotted = true;
    } else {
      w.farmerMood = "PATROL";
      w.farmerSpotted = false;
    }
    if (w.farmerSpotted && !wasSpotted) {
      w.message = "SPOTTED! RUN!";
      w.messageTimer = 1.2;
      TR_AUDIO.spotted();
    }
    if (w.gap <= C.catchGap) {
      endRun(w, "caught");
    }
  }

  function updatePlay(w, dt, input) {
    w.time += dt;
    var stage = stageIndex(w.distance);
    var scroll = C.baseSpeed + stage * C.speedPerStage;
    if (w.turkey.dashTimer > 0) scroll = C.dashSpeed;
    if (w.slowmo > 0) { w.slowmo -= dt; scroll *= 0.45; }
    w.distance += (scroll / C.baseSpeed) * C.distanceRate * dt;
    // Score trickles in with distance.
    w.score += scroll * dt * 0.02;
    if (w.comboTimer > 0) {
      w.comboTimer -= dt;
      if (w.comboTimer <= 0) w.combo = 0;
    }
    if (w.messageTimer > 0) w.messageTimer -= dt;
    if (w.shake > 0) w.shake -= dt;
    if (w.flash > 0) w.flash -= dt;

    updateTurkey(w, dt, input);

    // Spawning.
    w.spawnTimer -= dt;
    if (w.spawnTimer <= 0) {
      spawnWave(w);
      var interval = Math.max(C.spawnIntervalMin, C.spawnInterval - stage * 0.14);
      w.spawnTimer = interval * (0.8 + Math.random() * 0.5);
    }

    // Move and collide obstacles.
    var t = w.turkey;
    var turkeyTop = t.y + t.jumpY - 30;
    for (var i = w.obstacles.length - 1; i >= 0; i--) {
      var o = w.obstacles[i];
      var speed = o.kind === "knife" ? C.knifeSpeed : scroll;
      o.x -= speed * dt;
      if (o.kind === "knife") o.spin += C.knifeSpin * dt;
      if (o.x < -120) { w.obstacles.splice(i, 1); continue; }
      if (o.passed) continue;
      var dx = Math.abs(o.x - C.turkeyX);
      var sameLane = o.lane === t.lane;
      if (dx < 52 && sameLane) {
        var dodged = false;
        if (o.kind === "knife" && t.jumpY < -46) dodged = true;
        if (o.kind === "hay" && t.jumpY < -40) dodged = true;
        // Ovens cannot be jumped: change lane or take the hit.
        if (dodged) {
          o.passed = true;
          w.score += 15;
          addFloat(w, o.x, t.y - 80, "DODGED! +15", "#9be15d", false);
        } else {
          o.passed = true;
          hitTurkey(w, o.kind);
          if (w.state !== "play") return;
        }
      } else if (o.x < C.turkeyX - 60 && !o.passed) {
        o.passed = true;
        w.score += 5;
      }
    }

    // Corn pickups.
    for (var j = w.corns.length - 1; j >= 0; j--) {
      var c = w.corns[j];
      c.x -= scroll * dt;
      c.bob += dt * 5;
      if (c.x < -40) { w.corns.splice(j, 1); continue; }
      var cdx = Math.abs(c.x - C.turkeyX);
      var cdy = Math.abs((c.y + Math.sin(c.bob) * 4) - (t.y + t.jumpY));
      if (cdx < 48 && cdy < 56 && c.lane === t.lane) {
        w.corns.splice(j, 1);
        w.cornEaten++;
        w.combo = Math.min(C.comboCap, w.combo + 1);
        w.bestCombo = Math.max(w.bestCombo, w.combo);
        w.comboTimer = C.comboWindow;
        var pts = C.cornScore * w.combo;
        w.score += pts;
        w.gap = Math.min(C.maxGap, w.gap + C.gapGainCorn);
        burst(w, c.x, c.y, "#ffd34d", 8, 140);
        addFloat(w, c.x, c.y - 30, "+" + pts + (w.combo > 1 ? " x" + w.combo : ""), "#ffd34d", w.combo > 1);
        TR_AUDIO.pickup(w.combo);
      }
    }

    updateFarmer(w, dt);
    if (w.state !== "play") return;

    // Stage change announcement.
    var newStage = stageIndex(w.distance);
    if (newStage !== stage) {
      w.message = newStage === 1 ? "INTO THE BARN!" : "THE KITCHEN! DODGE THE OVEN!";
      w.messageTimer = 1.6;
      TR_AUDIO.gobble();
    }

    // Reached the forest gate.
    if (w.distance >= C.escapeDistance) {
      endRun(w, "escaped");
      return;
    }

    // Particles and floating text.
    for (var p = w.particles.length - 1; p >= 0; p--) {
      var pt = w.particles[p];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 300 * dt;
      pt.life -= dt;
      if (pt.life <= 0) w.particles.splice(p, 1);
    }
    for (var f = w.floats.length - 1; f >= 0; f--) {
      var fl = w.floats[f];
      fl.y -= 42 * dt;
      fl.life -= dt * 0.9;
      if (fl.life <= 0) w.floats.splice(f, 1);
    }
  }

  function update(w, dt, input) {
    if (w.state === "play") updatePlay(w, dt, input);
  }

  return {
    newRun: newRun,
    loadBest: loadBest,
    saveBest: saveBest,
    gradeFor: gradeFor,
    stageIndex: stageIndex,
    update: update,
    endRun: endRun,
    laneY: laneY,
    addFloat: addFloat,
    burst: burst
  };
})();
