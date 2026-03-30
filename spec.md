# Ball Runner Game

## Current State
New project, no existing app files.

## Requested Changes (Diff)

### Add
- Full-screen Canvas-based endless runner game
- Orange ball that jumps over red rectangular obstacles
- Green ground strip at bottom
- Gravity physics, jump on click/tap
- Obstacles spawn from the right, move left at fixed speed
- Score increments each frame while alive
- Game over detection on collision
- Game over screen with restart on tap/click
- Sound effects for jump and game over (from CDN URLs)

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Create a React component that wraps a full-screen HTML5 Canvas
2. Use useRef for canvas and game state (ball, obstacles, score, frame, gameOver)
3. Use requestAnimationFrame loop inside useEffect
4. Port all game logic directly from provided vanilla JS
5. Handle click/touchstart to jump or restart
6. No backend needed — pure frontend game
