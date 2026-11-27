// render.js - every pixel of Turkey Run is drawn in code on canvas 2D.
// Autumn palette, big readable sprites: the turkey, the farmer, the oven,
// the carving knife, corn, hay. HUD, title and end screens all live here.
var TR_RENDER = (function () {
  var C = TR_CONFIG;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function text(ctx, s, x, y, size, color, align, bold) {
    ctx.font = (bold ? "bold " : "") + size + "px Verdana, sans-serif";
    ctx.textAlign = align || "left";
    ctx.textBaseline = "middle";
    ctx.lineWidth = Math.max(3, size / 6);
    ctx.strokeStyle = "rgba(60,30,5,0.85)";
    ctx.strokeText(s, x, y);
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  }

  function panel(ctx, x, y, w, h, fill) {
    ctx.fillStyle = "rgba(40,20,5,0.55)";
    rr(ctx, x + 4, y + 5, w, h, 14);
    ctx.fill();
    ctx.fillStyle = fill || "rgba(255,244,214,0.94)";
    rr(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.strokeStyle = "#7a4a12";
    ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 14);
    ctx.stroke();
  }

  function drawBackground(ctx, w, time) {
    var stage = TR_WORLD.stageIndex(w.distance);
    var pal = stage === 0 ? C.stageColors.farmyard : stage === 1 ? C.stageColors.barn : C.stageColors.kitchen;
    // Sky.
    var sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, pal.sky);
    sky.addColorStop(1, "#f9e2a8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, C.canvasWidth, 430);
    // Sun.
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(1120, 90, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffdf6b";
    ctx.beginPath();
    ctx.arc(1120, 90, 40, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    for (var i = 0; i < 3; i++) {
      var cx = ((time * 12 + i * 480) % 1500) - 120;
      ctx.beginPath();
      ctx.ellipse(cx, 70 + i * 46, 70, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 46, 78 + i * 46, 48, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 0) drawFarmyard(ctx, time);
    if (stage === 1) drawBarn(ctx, time);
    if (stage === 2) drawKitchen(ctx, time);
    // Ground.
    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, 640, C.canvasWidth, 80);
    ctx.fillStyle = pal.grass;
    ctx.fillRect(0, 640, C.canvasWidth, 12);
    // Lane guides.
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 16]);
    for (var l = 0; l < 3; l++) {
      ctx.beginPath();
      ctx.moveTo(0, C.laneY[l] + 62);
      ctx.lineTo(C.canvasWidth, C.laneY[l] + 62);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // Distance markers every 100m.
    ctx.fillStyle = "rgba(60,30,5,0.7)";
    ctx.font = "bold 16px Verdana, sans-serif";
    ctx.textAlign = "center";
    for (var m = 100; m < 600; m += 100) {
      var mx = C.canvasWidth - ((w.distance % 100) / 100) * 0 - 0;
      void mx;
    }
  }

  function drawFarmyard(ctx, time) {
    // Fence posts marching past.
    ctx.fillStyle = "#8a5a28";
    for (var i = 0; i < 9; i++) {
      var x = ((i * 170 - time * 150) % 1560 + 1560) % 1560 - 140;
      ctx.fillRect(x, 300, 12, 130);
      ctx.fillRect(x - 8, 296, 28, 10);
    }
    ctx.fillStyle = "#a06a32";
    ctx.fillRect(0, 330, C.canvasWidth, 10);
    ctx.fillRect(0, 380, C.canvasWidth, 10);
    // Haystack and pumpkin patch.
    ctx.fillStyle = "#e0a92e";
    ctx.beginPath();
    ctx.arc(1050, 420, 62, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#c78d1d";
    ctx.beginPath();
    ctx.arc(1050, 420, 40, Math.PI, 0);
    ctx.fill();
    drawPumpkin(ctx, 180, 600, 34);
    drawPumpkin(ctx, 240, 612, 26);
    drawPumpkin(ctx, 980, 612, 28);
    // Coop sign.
    ctx.fillStyle = "#6d4420";
    ctx.fillRect(60, 250, 10, 90);
    panel(ctx, 20, 210, 150, 48, "rgba(255,244,214,0.95)");
    text(ctx, "THE COOP", 95, 234, 20, "#7a3c00", "center", true);
  }

  function drawPumpkin(ctx, x, y, r) {
    ctx.fillStyle = "#e07b24";
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#b85c14";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.4, y - r * 0.7);
    ctx.quadraticCurveTo(x - r * 0.5, y, x - r * 0.4, y + r * 0.7);
    ctx.moveTo(x + r * 0.4, y - r * 0.7);
    ctx.quadraticCurveTo(x + r * 0.5, y, x + r * 0.4, y + r * 0.7);
    ctx.stroke();
    ctx.fillStyle = "#5d7a2a";
    ctx.fillRect(x - 3, y - r - 8, 7, 14);
  }

  function drawBarn(ctx, time) {
    // Big red barn in the back.
    ctx.fillStyle = "#a83226";
    ctx.fillRect(880, 240, 320, 190);
    ctx.fillStyle = "#7c241a";
    ctx.beginPath();
    ctx.moveTo(860, 244);
    ctx.lineTo(1040, 150);
    ctx.lineTo(1220, 244);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#5d1a12";
    ctx.fillRect(990, 320, 100, 110);
    ctx.strokeStyle = "#ffd34d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(990, 320);
    ctx.lineTo(1090, 430);
    ctx.moveTo(1090, 320);
    ctx.lineTo(990, 430);
    ctx.stroke();
    ctx.fillStyle = "#fff3b0";
    ctx.fillRect(920, 280, 52, 44);
    ctx.fillRect(1120, 280, 52, 44);
    // Hanging lanterns.
    for (var i = 0; i < 4; i++) {
      var lx = 200 + i * 220;
      var sway = Math.sin(time * 1.4 + i) * 6;
      ctx.strokeStyle = "#5d3a12";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx, 150);
      ctx.lineTo(lx + sway, 196);
      ctx.stroke();
      ctx.fillStyle = "#ff9d2e";
      ctx.beginPath();
      ctx.arc(lx + sway, 210, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe9a8";
      ctx.beginPath();
      ctx.arc(lx + sway, 210, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawKitchen(ctx, time) {
    // Kitchen wall: tiles, window, hanging pans.
    ctx.fillStyle = "#f3e3c2";
    ctx.fillRect(0, 150, C.canvasWidth, 290);
    ctx.strokeStyle = "rgba(160,120,60,0.35)";
    ctx.lineWidth = 2;
    for (var x = 0; x < C.canvasWidth; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 150);
      ctx.lineTo(x, 440);
      ctx.stroke();
    }
    for (var y = 150; y < 440; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(C.canvasWidth, y);
      ctx.stroke();
    }
    // Window with autumn sky.
    ctx.fillStyle = "#7a4a12";
    ctx.fillRect(520, 180, 240, 150);
    ctx.fillStyle = "#f7c873";
    ctx.fillRect(532, 192, 216, 126);
    ctx.fillStyle = "#fff3b0";
    ctx.beginPath();
    ctx.arc(700, 230, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7a4a12";
    ctx.fillRect(632, 192, 10, 126);
    ctx.fillRect(532, 248, 216, 10);
    // Hanging pans.
    for (var i = 0; i < 3; i++) {
      var px = 120 + i * 90;
      ctx.strokeStyle = "#5d3a12";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, 150);
      ctx.lineTo(px, 190);
      ctx.stroke();
      ctx.fillStyle = "#3a3a3a";
      ctx.beginPath();
      ctx.arc(px, 216, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#666666";
      ctx.beginPath();
      ctx.arc(px, 216, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    // Counter with a pumpkin pie.
    ctx.fillStyle = "#8a5a28";
    ctx.fillRect(900, 380, 380, 60);
    drawPumpkin(ctx, 1010, 372, 26);
    ctx.fillStyle = "#e8b64c";
    ctx.beginPath();
    ctx.ellipse(1140, 372, 44, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#b5762e";
    ctx.beginPath();
    ctx.ellipse(1140, 368, 36, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    void time;
  }

  function drawTurkey(ctx, w) {
    var t = w.turkey;
    var x = C.turkeyX;
    var y = t.y + t.jumpY;
    var bob = Math.sin(t.bob) * 3;
    var squash = 1 - t.squash * 0.18;
    if (t.invuln > 0 && Math.floor(w.time * 14) % 2 === 0) return; // blink while invulnerable
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(1, squash);
    // Shadow.
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 46 - bob, 40, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Tail feathers fanned behind.
    var tailColors = ["#c0392b", "#e07b24", "#e0a92e", "#7da23a", "#8e44ad"];
    for (var i = 0; i < 5; i++) {
      var a = -Math.PI * 0.78 + i * 0.22;
      ctx.fillStyle = tailColors[i];
      ctx.save();
      ctx.translate(-26, -6);
      ctx.rotate(a + Math.PI / 2);
      ctx.beginPath();
      ctx.ellipse(0, -34, 13, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = "#8a5a28";
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#a06a32";
    ctx.beginPath();
    ctx.ellipse(4, -6, 28, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = "#6d4420";
    ctx.beginPath();
    ctx.ellipse(-6, 2, 20, 13, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.fillStyle = "#8a5a28";
    ctx.beginPath();
    ctx.ellipse(28, -34, 11, 22, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f3e3c2";
    ctx.beginPath();
    ctx.arc(34, -54, 17, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = "#e07b24";
    ctx.beginPath();
    ctx.moveTo(48, -58);
    ctx.lineTo(64, -52);
    ctx.lineTo(48, -46);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = "#c0392b";
    ctx.beginPath();
    ctx.ellipse(44, -42, 6, 10, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.arc(38, -58, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(39, -59, 1.6, 0, Math.PI * 2);
    ctx.fill();
    // Legs, running.
    var legSwing = Math.sin(t.bob * 1.6) * 12;
    ctx.strokeStyle = "#e07b24";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-8, 30);
    ctx.lineTo(-8 + legSwing, 48);
    ctx.moveTo(10, 30);
    ctx.lineTo(10 - legSwing, 48);
    ctx.stroke();
    ctx.restore();
    // Dash trail.
    if (t.dashTimer > 0) {
      ctx.fillStyle = "rgba(255,233,168,0.6)";
      ctx.beginPath();
      ctx.ellipse(x - 52, y, 34, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFarmer(ctx, w) {
    var fx = C.turkeyX - w.gap;
    var t = w.turkey;
    var fy = t.y + 4;
    var bob = Math.sin(w.time * 11) * 4;
    var mood = w.farmerMood;
    ctx.save();
    ctx.translate(fx, fy + bob);
    // Shadow.
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 50 - bob, 44, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    var swing = Math.sin(w.time * 11) * 14;
    ctx.strokeStyle = "#2e4a7a";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-8, 22);
    ctx.lineTo(-8 + swing, 50);
    ctx.moveTo(10, 22);
    ctx.lineTo(10 - swing, 50);
    ctx.stroke();
    // Overalls body.
    ctx.fillStyle = "#2e4a7a";
    rr(ctx, -26, -18, 52, 46, 10);
    ctx.fill();
    // Shirt.
    ctx.fillStyle = "#c0392b";
    rr(ctx, -26, -18, 52, 20, 10);
    ctx.fill();
    // Arms reaching forward.
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(18, -8);
    ctx.lineTo(44, -2 + Math.sin(w.time * 9) * 5);
    ctx.moveTo(18, 4);
    ctx.lineTo(44, 12 - Math.sin(w.time * 9) * 5);
    ctx.stroke();
    // Head.
    ctx.fillStyle = "#f0c08a";
    ctx.beginPath();
    ctx.arc(2, -36, 19, 0, Math.PI * 2);
    ctx.fill();
    // Beard.
    ctx.fillStyle = "#e8e0d0";
    ctx.beginPath();
    ctx.ellipse(6, -22, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = "#e0a92e";
    ctx.beginPath();
    ctx.ellipse(2, -50, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c78d1d";
    ctx.beginPath();
    ctx.ellipse(2, -54, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Angry eye.
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.arc(12, -38, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Spotted flash.
    if (w.farmerSpotted && mood !== "PATROL") {
      ctx.fillStyle = "rgba(255,60,40," + (0.25 + 0.2 * Math.sin(w.time * 10)) + ")";
      ctx.beginPath();
      ctx.arc(fx, fy - 36, 30, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Mood label, drawn after the turkey so the tail never covers it.
  function drawFarmerLabel(ctx, w) {
    var fx = C.turkeyX - w.gap;
    var fy = w.turkey.y + 4;
    var mood = w.farmerMood;
    var label = mood === "CHASE" ? "CHASE!" : mood === "CORNER" ? "CORNERED!" : "SEARCHING...";
    var lc = mood === "PATROL" ? "#ffffff" : "#ff5a4e";
    text(ctx, "FARMER: " + label, Math.max(96, fx), fy - 84, 17, lc, "center", true);
  }

  function drawOven(ctx, o, time) {
    var x = o.x;
    var y = C.laneY[o.lane];
    var glow = 0.5 + 0.4 * Math.sin(time * 6 + o.x * 0.01);
    // Heat glow.
    ctx.fillStyle = "rgba(255,120,20," + (0.25 * glow + 0.12) + ")";
    ctx.beginPath();
    ctx.ellipse(x, y + 10, 70, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body.
    ctx.fillStyle = "#3a3a3a";
    rr(ctx, x - 44, y - 78, 88, 132, 10);
    ctx.fill();
    ctx.fillStyle = "#555555";
    rr(ctx, x - 38, y - 72, 76, 120, 8);
    ctx.fill();
    // Door window with fire.
    ctx.fillStyle = "#1a1a1a";
    rr(ctx, x - 30, y - 46, 60, 52, 6);
    ctx.fill();
    ctx.fillStyle = "rgba(255," + Math.floor(140 + 80 * glow) + ",30,0.95)";
    ctx.beginPath();
    ctx.moveTo(x - 22, y + 2);
    ctx.quadraticCurveTo(x - 26, y - 22, x - 8, y - 30);
    ctx.quadraticCurveTo(x - 2, y - 14, x + 6, y - 28);
    ctx.quadraticCurveTo(x + 18, y - 18, x + 22, y + 2);
    ctx.closePath();
    ctx.fill();
    // Handle and knobs.
    ctx.fillStyle = "#c0c0c0";
    ctx.fillRect(x - 30, y - 62, 60, 8);
    for (var k = 0; k < 3; k++) {
      ctx.fillStyle = "#e07b24";
      ctx.beginPath();
      ctx.arc(x - 22 + k * 22, y + 26, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, "OVEN!", x, y - 96, 18, "#ff7b2e", "center", true);
  }

  function drawKnife(ctx, o) {
    var x = o.x;
    var y = C.laneY[o.lane] - 6;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(o.spin);
    // Blade.
    ctx.fillStyle = "#dfe6ea";
    ctx.beginPath();
    ctx.moveTo(-34, -7);
    ctx.lineTo(22, -7);
    ctx.lineTo(38, 0);
    ctx.lineTo(22, 7);
    ctx.lineTo(-34, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8a97a0";
    ctx.lineWidth = 2;
    ctx.stroke();
    // Handle.
    ctx.fillStyle = "#5d3a12";
    rr(ctx, -52, -8, 22, 16, 5);
    ctx.fill();
    ctx.fillStyle = "#c0c0c0";
    ctx.fillRect(-32, -8, 4, 16);
    ctx.restore();
    text(ctx, "KNIFE!", x, y - 52, 16, "#ff5a4e", "center", true);
  }

  function drawHay(ctx, o) {
    var x = o.x;
    var y = C.laneY[o.lane];
    ctx.fillStyle = "#e0a92e";
    ctx.beginPath();
    ctx.ellipse(x, y + 34, 42, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#b5762e";
    ctx.lineWidth = 3;
    for (var i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 14, y + 12);
      ctx.quadraticCurveTo(x + i * 16, y + 34, x + i * 14, y + 56);
      ctx.stroke();
    }
    text(ctx, "JUMP IT!", x, y - 44, 16, "#ffffff", "center", true);
  }

  function drawCorn(ctx, c) {
    var y = c.y + Math.sin(c.bob) * 4;
    ctx.save();
    ctx.translate(c.x, y);
    // Glow.
    ctx.fillStyle = "rgba(255,211,77,0.35)";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    // Cob.
    ctx.fillStyle = "#ffd34d";
    ctx.beginPath();
    ctx.ellipse(0, 0, 13, 19, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d9a400";
    ctx.lineWidth = 2;
    for (var i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-8 + i * 8, -12);
      ctx.lineTo(-8 + i * 8, 12);
      ctx.stroke();
    }
    // Husk.
    ctx.fillStyle = "#7da23a";
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-20, 22);
    ctx.lineTo(-4, 16);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, 6);
    ctx.lineTo(20, 22);
    ctx.lineTo(4, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawGate(ctx, w) {
    // The forest gate: the finish line at 600m. It only sweeps in during
    // the last 90 metres, so it never shows up mid-run.
    var progress = Math.min(1, w.distance / C.escapeDistance);
    if (progress < 0.85) return;
    var gateIn = (progress - 0.85) / 0.15;
    var gx = C.canvasWidth + 120 - gateIn * (C.canvasWidth + 240);
    if (gx > C.canvasWidth + 40 || gx < -160) return;
    ctx.fillStyle = "#5d3a12";
    ctx.fillRect(gx - 8, 180, 16, 330);
    ctx.fillRect(gx + 92, 180, 16, 330);
    ctx.fillStyle = "#7a4a12";
    ctx.fillRect(gx - 16, 170, 132, 20);
    ctx.fillStyle = "#7da23a";
    ctx.beginPath();
    ctx.arc(gx + 50, 150, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5d7a2a";
    ctx.beginPath();
    ctx.arc(gx + 26, 168, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(gx + 74, 168, 22, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, "FOREST GATE", gx + 50, 220, 15, "#ffffff", "center", true);
  }

  function drawHearts(ctx, x, y, lives) {
    for (var i = 0; i < C.maxLives; i++) {
      var hx = x + i * 34;
      var filled = i < lives;
      ctx.fillStyle = filled ? "#e63946" : "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.moveTo(hx, y + 8);
      ctx.bezierCurveTo(hx - 12, y - 4, hx - 22, y + 6, hx, y + 20);
      ctx.bezierCurveTo(hx + 22, y + 6, hx + 12, y - 4, hx, y + 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(60,30,5,0.7)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function drawHUD(ctx, w) {
    var stage = TR_WORLD.stageIndex(w.distance);
    // Top bar.
    ctx.fillStyle = "rgba(40,20,5,0.72)";
    ctx.fillRect(0, 0, C.canvasWidth, 64);
    text(ctx, "SCORE " + Math.floor(w.score), 24, 32, 26, "#ffd34d", "left", true);
    text(ctx, "DIST " + Math.floor(w.distance) + "m / 600m", 330, 32, 24, "#ffffff", "left", true);
    // Progress bar to the forest gate.
    var bx = 640, bw = 300, bh = 20;
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    rr(ctx, bx, 22, bw, bh, 10);
    ctx.fill();
    ctx.fillStyle = "#7da23a";
    rr(ctx, bx, 22, bw * Math.min(1, w.distance / C.escapeDistance), bh, 10);
    ctx.fill();
    text(ctx, "GATE", bx + bw / 2, 32, 14, "#ffffff", "center", true);
    drawHearts(ctx, 980, 14, w.lives);
    text(ctx, C.stageNames[stage], 1180, 20, 20, "#ffd34d", "right", true);
    text(ctx, w.muted ? "M: SOUND OFF" : "M: SOUND ON", 1180, 46, 14, "#ffffff", "right", false);
    if (w.combo > 1) {
      text(ctx, "COMBO x" + w.combo, 330, 56, 18, "#ff9d2e", "left", true);
    }
    // Farmer gap meter.
    var gapW = 150;
    var gx = 24, gy = 78;
    ctx.fillStyle = "rgba(40,20,5,0.6)";
    rr(ctx, gx, gy, gapW, 16, 8);
    ctx.fill();
    var gapFrac = Math.max(0, Math.min(1, w.gap / C.maxGap));
    ctx.fillStyle = gapFrac < 0.35 ? "#ff5a4e" : gapFrac < 0.65 ? "#ff9d2e" : "#7da23a";
    rr(ctx, gx, gy, gapW * gapFrac, 16, 8);
    ctx.fill();
    text(ctx, "FARMER GAP", gx, gy + 30, 13, "#ffffff", "left", true);
    // Centre message.
    if (w.messageTimer > 0 && w.message) {
      text(ctx, w.message, C.canvasWidth / 2, 120, 30, "#ff5a4e", "center", true);
    }
  }

  function drawParticles(ctx, w) {
    for (var i = 0; i < w.particles.length; i++) {
      var p = w.particles[i];
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (var j = 0; j < w.floats.length; j++) {
      var f = w.floats[j];
      ctx.globalAlpha = Math.max(0, f.life);
      text(ctx, f.text, f.x, f.y, f.big ? 26 : 20, f.color, "center", true);
    }
    ctx.globalAlpha = 1;
  }

  function drawTitle(ctx, w) {
    drawBackground(ctx, w, w.time);
    // Big turkey hero on the title.
    var hero = { turkey: { lane: 1, y: 470, targetY: 470, vy: 0, jumping: false, jumpY: 0, dashTimer: 0, dashCooldown: 0, invuln: 0, bob: w.time * 2, squash: 0, facing: 1 } };
    drawTurkey(ctx, hero);
    panel(ctx, 330, 60, 620, 250, "rgba(255,244,214,0.96)");
    text(ctx, "TURKEY RUN", 640, 118, 64, "#c0392b", "center", true);
    text(ctx, "Escape the Farmer", 640, 172, 30, "#7a3c00", "center", true);
    text(ctx, "Thanksgiving dinner is coming. Run 600m to the forest gate!", 640, 216, 20, "#5d3a12", "center", false);
    text(ctx, "Dodge ovens and carving knives. Grab corn. Lose the farmer.", 640, 248, 20, "#5d3a12", "center", false);
    text(ctx, "3 lives. One turkey. No second dinner.", 640, 282, 20, "#5d3a12", "center", false);
    panel(ctx, 380, 340, 520, 170, "rgba(255,244,214,0.92)");
    text(ctx, "HOW TO PLAY", 640, 366, 22, "#7a3c00", "center", true);
    text(ctx, "UP / DOWN or W / S - change lane", 640, 398, 19, "#3a2a12", "center", false);
    text(ctx, "SPACE - jump over knives and hay", 640, 424, 19, "#3a2a12", "center", false);
    text(ctx, "CLICK or X - dash away from the farmer", 640, 450, 19, "#3a2a12", "center", false);
    text(ctx, "P - pause      M - mute", 640, 476, 19, "#3a2a12", "center", false);
    // Start button.
    var bx = 490, by = 540, bw = 300, bh = 64;
    ctx.fillStyle = "#c0392b";
    rr(ctx, bx, by, bw, bh, 16);
    ctx.fill();
    ctx.fillStyle = "#e74c3c";
    rr(ctx, bx, by, bw, bh - 8, 16);
    ctx.fill();
    text(ctx, "START RUN", 640, by + 32, 30, "#ffffff", "center", true);
    if (w.bestDistance > 0) {
      text(ctx, "Best distance: " + w.bestDistance + "m", 640, 640, 20, "#ffffff", "center", true);
    }
    TR_INPUT.clearButtons();
    TR_INPUT.registerButton({ x: bx, y: by, w: bw, h: bh }, function () {
      if (window.TR_GAME) window.TR_GAME.startRun();
    });
  }

  function drawEnd(ctx, w) {
    drawBackground(ctx, w, w.time);
    var escaped = w.result === "escaped";
    var title = escaped ? "ESCAPED!" : "CAUGHT!";
    var titleColor = escaped ? "#2e9e4f" : "#c0392b";
    var sub = escaped
      ? "You reached the forest gate. Thanksgiving is cancelled!"
      : "The farmer got you. Dinner is served... almost.";
    panel(ctx, 290, 70, 700, 420, "rgba(255,244,214,0.97)");
    text(ctx, title, 640, 130, 62, titleColor, "center", true);
    text(ctx, sub, 640, 182, 21, "#5d3a12", "center", false);
    text(ctx, "SCORE  " + Math.floor(w.score), 640, 240, 30, "#7a3c00", "center", true);
    text(ctx, "Distance: " + Math.floor(w.distance) + "m of 600m", 640, 282, 22, "#3a2a12", "center", false);
    text(ctx, "Best distance: " + w.bestDistance + "m", 640, 312, 22, "#3a2a12", "center", false);
    text(ctx, "Corn eaten: " + w.cornEaten + "    Best combo: x" + w.bestCombo, 640, 342, 22, "#3a2a12", "center", false);
    // Stars.
    for (var i = 0; i < 3; i++) {
      var sx = 560 + i * 80;
      drawStar(ctx, sx, 400, 30, i < w.stars);
    }
    text(ctx, "GRADE " + (w.grade || "D"), 640, 458, 30, "#c0392b", "center", true);
    // Restart button.
    var bx = 490, by = 520, bw = 300, bh = 64;
    ctx.fillStyle = "#2e9e4f";
    rr(ctx, bx, by, bw, bh, 16);
    ctx.fill();
    ctx.fillStyle = "#37b45c";
    rr(ctx, bx, by, bw, bh - 8, 16);
    ctx.fill();
    text(ctx, "RUN AGAIN  (R)", 640, by + 32, 26, "#ffffff", "center", true);
    TR_INPUT.clearButtons();
    TR_INPUT.registerButton({ x: bx, y: by, w: bw, h: bh }, function () {
      if (window.TR_GAME) window.TR_GAME.startRun();
    });
  }

  function drawStar(ctx, x, y, r, filled) {
    ctx.fillStyle = filled ? "#ffd34d" : "rgba(120,90,40,0.3)";
    ctx.strokeStyle = "#b5762e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 === 0 ? r : r * 0.45;
      var px = x + Math.cos(ang) * rad;
      var py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function drawPaused(ctx) {
    ctx.fillStyle = "rgba(20,10,0,0.6)";
    ctx.fillRect(0, 0, C.canvasWidth, C.canvasHeight);
    panel(ctx, 440, 280, 400, 160, "rgba(255,244,214,0.97)");
    text(ctx, "PAUSED", 640, 330, 44, "#7a3c00", "center", true);
    text(ctx, "Press P to keep running", 640, 380, 20, "#3a2a12", "center", false);
  }

  function draw(ctx, w) {
    ctx.save();
    if (w.shake > 0) {
      var s = w.shake * 18;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    if (w.state === "title") {
      drawTitle(ctx, w);
    } else if (w.state === "end") {
      drawEnd(ctx, w);
    } else {
      drawBackground(ctx, w, w.time);
      drawGate(ctx, w);
      for (var i = 0; i < w.corns.length; i++) drawCorn(ctx, w.corns[i]);
      for (var j = 0; j < w.obstacles.length; j++) {
        var o = w.obstacles[j];
        if (o.kind === "oven") drawOven(ctx, o, w.time);
        else if (o.kind === "knife") drawKnife(ctx, o);
        else drawHay(ctx, o);
      }
      drawFarmer(ctx, w);
      drawTurkey(ctx, w);
      drawFarmerLabel(ctx, w);
      drawParticles(ctx, w);
      drawHUD(ctx, w);
      if (w.state === "paused") drawPaused(ctx);
    }
    if (w.flash > 0) {
      ctx.fillStyle = "rgba(255,40,20," + (w.flash * 0.5) + ")";
      ctx.fillRect(0, 0, C.canvasWidth, C.canvasHeight);
    }
    ctx.restore();
  }

  return {
    draw: draw,
    drawBackground: drawBackground,
    panel: panel,
    text: text
  };
})();
