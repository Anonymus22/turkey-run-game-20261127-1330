// input.js - keyboard and mouse input for Turkey Run.
// Keys answer in the same frame they land; clicks hit on-screen buttons
// and dash the turkey toward the pointer. No input is read before the
// player presses a key or clicks, so audio can start on that gesture.
var TR_INPUT = (function () {
  var keys = {};
  var pressed = {};
  var mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0 };
  var buttons = [];
  var onFirstGesture = null;
  var gestureFired = false;

  function fireGesture() {
    if (!gestureFired && onFirstGesture) {
      gestureFired = true;
      onFirstGesture();
    }
  }

  function keyName(e) {
    var k = e.key;
    if (k === " ") return "Space";
    if (k.length === 1) return k.toUpperCase();
    return k;
  }

  function onKeyDown(e) {
    var k = keyName(e);
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].indexOf(k) !== -1) {
      e.preventDefault();
    }
    if (!keys[k]) pressed[k] = true;
    keys[k] = true;
    fireGesture();
  }

  function onKeyUp(e) {
    keys[e.key === " " ? "Space" : (e.key.length === 1 ? e.key.toUpperCase() : e.key)] = false;
  }

  function onMouseMove(e) {
    var r = e.target.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  }

  function onMouseDown(e) {
    var r = e.target.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    mouse.clicked = true;
    mouse.clickX = mouse.x;
    mouse.clickY = mouse.y;
    fireGesture();
  }

  function attach(canvas, firstGesture) {
    onFirstGesture = firstGesture || null;
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mousedown", onMouseDown);
  }

  // True only on the frame the key went down.
  function justPressed(name) {
    return !!pressed[name];
  }

  function held(name) {
    return !!keys[name];
  }

  function endFrame() {
    pressed = {};
    mouse.clicked = false;
  }

  function registerButton(rect, action) {
    buttons.push({ rect: rect, action: action });
  }

  function clearButtons() {
    buttons = [];
  }

  // If the click landed on a registered button, run it and report true.
  function clickButton() {
    if (!mouse.clicked) return false;
    for (var i = 0; i < buttons.length; i++) {
      var r = buttons[i].rect;
      if (mouse.clickX >= r.x && mouse.clickX <= r.x + r.w &&
          mouse.clickY >= r.y && mouse.clickY <= r.y + r.h) {
        buttons[i].action();
        return true;
      }
    }
    return false;
  }

  function clickPoint() {
    if (!mouse.clicked) return null;
    return { x: mouse.clickX, y: mouse.clickY };
  }

  return {
    attach: attach,
    justPressed: justPressed,
    held: held,
    endFrame: endFrame,
    registerButton: registerButton,
    clearButtons: clearButtons,
    clickButton: clickButton,
    clickPoint: clickPoint,
    mouse: mouse
  };
})();
