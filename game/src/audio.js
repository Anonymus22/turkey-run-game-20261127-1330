// audio.js - all sound is synthesized live with WebAudio, no audio files.
// One distinct short sound per verb: gobble, pickup, jump, dash, hit,
// caught, escape. M toggles mute. The context starts on the first gesture,
// as browsers require.
var TR_AUDIO = (function () {
  var ctx = null;
  var muted = false;
  var active = 0;

  function ensure() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function unlock() {
    ensure();
  }

  function tone(freqStart, freqEnd, dur, type, vol, delay) {
    if (muted) return;
    var c = ensure();
    if (!c || active > 8) return;
    active++;
    var t0 = c.currentTime + (delay || 0);
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freqStart, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
    o.onended = function () { active--; };
  }

  function noise(dur, vol, filterFreq, delay) {
    if (muted) return;
    var c = ensure();
    if (!c || active > 8) return;
    active++;
    var t0 = c.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource();
    src.buffer = buf;
    var f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = filterFreq || 1200;
    var g = c.createGain();
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(c.destination);
    src.start(t0);
    src.onended = function () { active--; };
  }

  // The turkey's gobble: two quick descending clucks.
  function gobble() {
    tone(520, 260, 0.09, "square", 0.12, 0);
    tone(470, 230, 0.09, "square", 0.12, 0.11);
    tone(540, 280, 0.08, "square", 0.10, 0.22);
  }

  function pickup(combo) {
    var base = 660 + Math.min(combo || 0, 5) * 70;
    tone(base, base * 1.5, 0.12, "sine", 0.2, 0);
    tone(base * 1.5, base * 2, 0.1, "sine", 0.12, 0.06);
  }

  function jump() {
    tone(300, 620, 0.14, "sine", 0.14, 0);
  }

  function dash() {
    noise(0.22, 0.22, 2600, 0);
    tone(220, 520, 0.18, "triangle", 0.1, 0);
  }

  function hit() {
    noise(0.18, 0.3, 900, 0);
    tone(180, 60, 0.25, "sawtooth", 0.22, 0);
  }

  function spotted() {
    tone(880, 880, 0.07, "square", 0.12, 0);
    tone(880, 880, 0.07, "square", 0.12, 0.1);
  }

  function caught() {
    tone(392, 370, 0.22, "sawtooth", 0.2, 0);
    tone(370, 330, 0.22, "sawtooth", 0.2, 0.22);
    tone(330, 196, 0.5, "sawtooth", 0.22, 0.44);
    noise(0.4, 0.15, 500, 0.44);
  }

  function escaped() {
    var notes = [523, 659, 784, 1047];
    for (var i = 0; i < notes.length; i++) {
      tone(notes[i], notes[i], 0.22, "triangle", 0.18, i * 0.13);
    }
    tone(1319, 1319, 0.4, "triangle", 0.14, 0.55);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return {
    unlock: unlock,
    gobble: gobble,
    pickup: pickup,
    jump: jump,
    dash: dash,
    hit: hit,
    spotted: spotted,
    caught: caught,
    escaped: escaped,
    toggleMute: toggleMute,
    isMuted: function () { return muted; }
  };
})();
