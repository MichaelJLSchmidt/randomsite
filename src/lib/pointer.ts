/**
 * Global pointer tracker — position, direction and a speed sampled every 50ms,
 * exactly like the reference (mouseDirection + mouseSpeed loop).
 */
export const mouse = {
  x: -9999,
  y: -9999,
  lastX: 0,
  lastY: 0,
  dirX: 0,
  dirY: 0,
  speedX: 0,
  speedY: 0,
};

let started = false;

export function startPointer() {
  if (started) return;
  started = true;
  window.addEventListener(
    'pointermove',
    (e) => {
      mouse.dirX = Math.sign(e.clientX - mouse.x);
      mouse.dirY = Math.sign(e.clientY - mouse.y);
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    },
    { passive: true },
  );
  window.setInterval(() => {
    mouse.speedX = mouse.x - mouse.lastX;
    mouse.speedY = mouse.y - mouse.lastY;
    mouse.lastX = mouse.x;
    mouse.lastY = mouse.y;
  }, 50);
}
