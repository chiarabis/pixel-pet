import idle from "./assets/sprites/catgray/32x32/idle.png";
import walk from "./assets/sprites/catgray/32x32/walk.png";
import run from "./assets/sprites/catgray/32x32/run.png";
import jump from "./assets/sprites/catgray/32x32/jump.png";
import attack from "./assets/sprites/catgray/32x32/attack.png";
import sleep from "./assets/sprites/sleep.png";

export const FRAME_SIZE = 32; // px del frame originale
export const SCALE = 4;       // 32 * 4 = 128px a schermo

// Verso in cui guarda lo sprite nei PNG: se cammina dall'altra parte viene rispecchiato
export const NATIVE_FACING = "right";

// Ogni PNG è una striscia orizzontale di `frames` frame da FRAME_SIZE px
// once = l'animazione gira una sola volta invece che in loop
export const sprites = {
  idle:   { src: idle,   frames: 7, fps: 6 },
  drag:   { src: idle,   frames: 7, fps: 6 },
  jump:   { src: jump,   frames: 7, fps: 12, once: true },
  // dorme: 4 frame lenti (il respiro). `ears` è dove stanno le orecchie in questo sprite (in pixel del frame),
  // perché la testa è più in basso e a destra che da seduto: il fumetto ci allinea la punta
  sleep:  { src: sleep,  frames: 4, fps: 2, ears: { x: 22.5, y: 12 } },
  // pausa della sveglia: lo stesso salto, in loop e sul posto
  alarm:  { src: jump,   frames: 7, fps: 12 },
  walk:   { src: walk,   frames: 7, fps: 10 },
  run:    { src: run,    frames: 7, fps: 14 },
  // il graffio è l'animazione "attack" del pack (3 frame): 3 / 7 fps ≈ 0,43 s
  scratch: { src: attack, frames: 3, fps: 7, once: true },
  // stesso graffio ma in loop: contro il bordo dello schermo dura circa un secondo
  wallScratch: { src: attack, frames: 3, fps: 7 },
};
