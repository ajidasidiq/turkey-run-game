// Gobble Run — keyboard and mouse input.
// One object owns every key and click; the game only asks questions
// like "did the player just press jump?" so rebinding is a one-line change.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let mouseX = 0;
  let mouseY = 0;
  let clicked = false;

  function codeOf(e) {
    return e.code;
  }

  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
    }
    if (!keys.has(e.code)) pressed.add(e.code);
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', () => {
    keys.clear();
    pressed.clear();
  });

  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width) * 1280;
    mouseY = ((e.clientY - r.top) / r.height) * 720;
    clicked = true;
  });

  return {
    // Held-down queries.
    jumpHeld() {
      return keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW');
    },
    slideHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    dashHeld() {
      return keys.has('ShiftLeft') || keys.has('ShiftRight');
    },
    mutePressed() {
      return pressed.has('KeyM');
    },
    restartPressed() {
      return pressed.has('KeyR') || pressed.has('Enter');
    },
    startPressed() {
      return pressed.has('Space') || pressed.has('Enter') || clicked;
    },
    // Edge-triggered: true only on the frame the key went down.
    jumpPressed() {
      return pressed.has('Space') || pressed.has('ArrowUp') || pressed.has('KeyW');
    },
    dashPressed() {
      return pressed.has('ShiftLeft') || pressed.has('ShiftRight');
    },
    hidePressed() {
      return pressed.has('ArrowDown') || pressed.has('KeyS');
    },
    mouse() {
      return { x: mouseX, y: mouseY, clicked };
    },
    consumeClick() {
      clicked = false;
    },
    // Called at the end of every frame: edges live for exactly one frame.
    endFrame() {
      pressed.clear();
      clicked = false;
    },
  };
}
