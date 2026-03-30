import { useEffect, useRef } from "react";

interface Ball {
  x: number;
  y: number;
  radius: number;
  velocityY: number;
  gravity: number;
  jumpPower: number;
}

interface Obstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

interface GameState {
  ball: Ball;
  obstacles: Obstacle[];
  score: number;
  frame: number;
  gameOver: boolean;
  groundY: number;
}

export default function BallRunner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameState | null>(null);
  const rafRef = useRef<number>(0);
  const jumpAudioRef = useRef<HTMLAudioElement | null>(null);
  const gameOverAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Audio setup
    const jumpAudio = new Audio(
      "https://cdn.pixabay.com/download/audio/2022/03/15/audio_jump.mp3?filename=jump-14437.mp3",
    );
    const gameOverAudio = new Audio(
      "https://cdn.pixabay.com/download/audio/2022/03/15/audio_gameover.mp3?filename=game-over-arcade-6435.mp3",
    );
    jumpAudioRef.current = jumpAudio;
    gameOverAudioRef.current = gameOverAudio;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (gameRef.current) {
        gameRef.current.groundY = canvas.height - 80;
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const initGame = (): GameState => ({
      ball: {
        x: 100,
        y: canvas.height - 150,
        radius: 20,
        velocityY: 0,
        gravity: 0.7,
        jumpPower: -13,
      },
      obstacles: [],
      score: 0,
      frame: 0,
      gameOver: false,
      groundY: canvas.height - 80,
    });

    gameRef.current = initGame();

    const spawnObstacle = (state: GameState) => {
      const height = 40 + Math.random() * 40;
      state.obstacles.push({
        x: canvas.width,
        y: state.groundY - height,
        width: 30,
        height,
        speed: 6,
      });
    };

    const isColliding = (state: GameState, obs: Obstacle): boolean => {
      const { ball } = state;
      return (
        ball.x + ball.radius > obs.x &&
        ball.x - ball.radius < obs.x + obs.width &&
        ball.y + ball.radius > obs.y
      );
    };

    const update = () => {
      const state = gameRef.current;
      if (!state) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background
      ctx.fillStyle = "#111111";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Ground
      ctx.fillStyle = "#2d8a2d";
      ctx.fillRect(
        0,
        state.groundY,
        canvas.width,
        canvas.height - state.groundY,
      );

      // Ground highlight line
      ctx.fillStyle = "#3aad3a";
      ctx.fillRect(0, state.groundY, canvas.width, 4);

      if (!state.gameOver) {
        // Physics
        state.ball.velocityY += state.ball.gravity;
        state.ball.y += state.ball.velocityY;

        if (state.ball.y + state.ball.radius > state.groundY) {
          state.ball.y = state.groundY - state.ball.radius;
          state.ball.velocityY = 0;
        }

        // Spawn obstacles
        if (state.frame % 90 === 0) {
          spawnObstacle(state);
        }

        // Update & draw obstacles
        for (const obs of state.obstacles) {
          obs.x -= obs.speed;

          // Obstacle shadow
          ctx.fillStyle = "rgba(0,0,0,0.3)";
          ctx.fillRect(obs.x + 4, obs.y + 4, obs.width, obs.height);

          // Obstacle body
          ctx.fillStyle = "#e53e3e";
          ctx.fillRect(obs.x, obs.y, obs.width, obs.height);

          // Obstacle highlight
          ctx.fillStyle = "#fc6868";
          ctx.fillRect(obs.x, obs.y, obs.width, 4);
          ctx.fillRect(obs.x, obs.y, 4, obs.height);

          if (isColliding(state, obs)) {
            state.gameOver = true;
            gameOverAudioRef.current?.play().catch(() => {});
          }
        }

        state.obstacles = state.obstacles.filter((o) => o.x > -50);
        state.score++;
      }

      // Ball shadow
      ctx.beginPath();
      ctx.ellipse(
        state.ball.x,
        state.groundY + 6,
        state.ball.radius * 0.8,
        6,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fill();

      // Ball glow
      const gradient = ctx.createRadialGradient(
        state.ball.x - 6,
        state.ball.y - 6,
        2,
        state.ball.x,
        state.ball.y,
        state.ball.radius,
      );
      gradient.addColorStop(0, "#ffcc66");
      gradient.addColorStop(0.5, "#ff8c00");
      gradient.addColorStop(1, "#cc5500");

      ctx.beginPath();
      ctx.arc(state.ball.x, state.ball.y, state.ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Ball shine
      ctx.beginPath();
      ctx.arc(state.ball.x - 7, state.ball.y - 7, 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fill();

      // Score
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.font = "bold 22px Arial";
      ctx.fillText(`Score: ${state.score}`, 22, 42);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px Arial";
      ctx.fillText(`Score: ${state.score}`, 20, 40);

      // Game over screen
      if (state.gameOver) {
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Panel
        const panelW = 340;
        const panelH = 160;
        const panelX = canvas.width / 2 - panelW / 2;
        const panelY = canvas.height / 2 - panelH / 2;

        ctx.fillStyle = "rgba(20,20,20,0.92)";
        ctx.beginPath();
        ctx.roundRect(panelX, panelY, panelW, panelH, 12);
        ctx.fill();

        ctx.strokeStyle = "rgba(255,255,255,0.15)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(panelX, panelY, panelW, panelH, 12);
        ctx.stroke();

        ctx.fillStyle = "#ff4444";
        ctx.font = "bold 42px Arial";
        ctx.textAlign = "center";
        ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2 - 10);

        ctx.fillStyle = "#cccccc";
        ctx.font = "20px Arial";
        ctx.fillText(
          "Tap to Restart",
          canvas.width / 2,
          canvas.height / 2 + 36,
        );
        ctx.textAlign = "left";
      }

      state.frame++;
      rafRef.current = requestAnimationFrame(update);
    };

    rafRef.current = requestAnimationFrame(update);

    const handleInput = () => {
      const state = gameRef.current;
      if (!state) return;
      if (!state.gameOver) {
        state.ball.velocityY = state.ball.jumpPower;
        const audio = jumpAudioRef.current;
        if (audio) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        }
      } else {
        // Restart
        const newState = initGame();
        gameRef.current = newState;
      }
    };

    canvas.addEventListener("mousedown", handleInput);
    canvas.addEventListener("touchstart", handleInput, { passive: true });

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("mousedown", handleInput);
      canvas.removeEventListener("touchstart", handleInput);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-ocid="game.canvas_target"
      style={{
        display: "block",
        cursor: "pointer",
        touchAction: "none",
      }}
    />
  );
}
