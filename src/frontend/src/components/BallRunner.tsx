import { useEffect, useRef } from "react";

export default function BallRunner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const groundY = canvas.height - 60;

    const ball = {
      x: 100,
      y: canvas.height - 120,
      radius: 20,
      velocityY: 0,
      gravity: 0.6,
      jumpPower: -12,
      color: localStorage.getItem("ballColor") || "orange",
    };

    let obstacles: { x: number; y: number; width: number; height: number }[] =
      [];
    let coins: { x: number; y: number; radius: number }[] = [];
    let score = 0;
    let gameOver = false;
    let speed = 6;
    let frame = 0;
    let animId: number;

    let highScore = Number.parseInt(localStorage.getItem("highScore") || "0");
    let totalCoins = Number.parseInt(localStorage.getItem("coins") || "0");

    // Sounds
    const jumpSound = new Audio(
      "https://cdn.pixabay.com/download/audio/2022/03/15/audio_jump.mp3?filename=jump-14437.mp3",
    );
    const gameOverSound = new Audio(
      "https://cdn.pixabay.com/download/audio/2022/03/15/audio_gameover.mp3?filename=game-over-arcade-6435.mp3",
    );
    const coinSound = new Audio(
      "https://cdn.pixabay.com/download/audio/2022/03/15/audio_coin.mp3?filename=coin-collect-2.mp3",
    );

    function jump() {
      if (!gameOver) {
        ball.velocityY = ball.jumpPower;
        jumpSound.currentTime = 0;
        jumpSound.play().catch(() => {});
      } else {
        restartGame();
      }
    }

    function spawnObstacle() {
      const height = 40 + Math.random() * 50;
      obstacles.push({
        x: canvas.width,
        y: groundY - height,
        width: 30,
        height,
      });
    }

    function spawnCoin() {
      coins.push({
        x: canvas.width,
        y: groundY - 100 - Math.random() * 100,
        radius: 10,
      });
    }

    function isColliding(rect: {
      x: number;
      y: number;
      width: number;
      height: number;
    }) {
      return (
        ball.x + ball.radius > rect.x &&
        ball.x - ball.radius < rect.x + rect.width &&
        ball.y + ball.radius > rect.y
      );
    }

    function collectCoin(c: { x: number; y: number; radius: number }) {
      const dx = ball.x - c.x;
      const dy = ball.y - c.y;
      return Math.sqrt(dx * dx + dy * dy) < ball.radius + c.radius;
    }

    function restartGame() {
      if (score > highScore) {
        highScore = score;
        localStorage.setItem("highScore", String(highScore));
      }
      localStorage.setItem("coins", String(totalCoins));
      score = 0;
      obstacles = [];
      coins = [];
      speed = 6;
      gameOver = false;
    }

    function handleShopClick(e: MouseEvent) {
      if (e.clientX > canvas.width - 100 && e.clientY < 100) {
        if (totalCoins >= 50) {
          ball.color = "cyan";
          localStorage.setItem("ballColor", "cyan");
          totalCoins -= 50;
        }
      }
    }

    function update() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background gradient
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
      grad.addColorStop(0, "#2c5364");
      grad.addColorStop(1, "#0f2027");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Ground
      ctx.fillStyle = "#27ae60";
      ctx.fillRect(0, groundY, canvas.width, 60);

      if (!gameOver) {
        ball.velocityY += ball.gravity;
        ball.y += ball.velocityY;

        if (ball.y + ball.radius > groundY) {
          ball.y = groundY - ball.radius;
          ball.velocityY = 0;
        }

        if (frame % 80 === 0) spawnObstacle();
        if (frame % 120 === 0) spawnCoin();

        speed += 0.001;

        for (const obs of obstacles) {
          obs.x -= speed;
          ctx.fillStyle = "red";
          ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
          if (isColliding(obs)) {
            gameOver = true;
            gameOverSound.play().catch(() => {});
          }
        }

        for (const c of coins) {
          c.x -= speed;
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
          ctx.fillStyle = "yellow";
          ctx.fill();
          if (collectCoin(c)) {
            totalCoins++;
            coinSound.play().catch(() => {});
            c.x = -100;
          }
        }

        obstacles = obstacles.filter((o) => o.x > -50);
        coins = coins.filter((c) => c.x > -50);

        score++;
      }

      // Ball
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = ball.color;
      ctx.fill();

      // UI
      ctx.fillStyle = "white";
      ctx.font = "18px Arial";
      ctx.fillText(`Score: ${score}`, 20, 40);
      ctx.fillText(`High: ${highScore}`, 20, 70);
      ctx.fillText(`Coins: ${totalCoins}`, 20, 100);

      ctx.fillText("Shop (50 coins)", canvas.width - 130, 40);

      if (gameOver) {
        ctx.font = "40px Arial";
        ctx.fillText("Game Over", canvas.width / 2 - 110, canvas.height / 2);
        ctx.font = "20px Arial";
        ctx.fillText(
          "Tap to Restart",
          canvas.width / 2 - 80,
          canvas.height / 2 + 40,
        );
      }

      frame++;
      animId = requestAnimationFrame(update);
    }

    canvas.addEventListener("touchstart", jump);
    canvas.addEventListener("mousedown", jump);
    canvas.addEventListener("click", handleShopClick);

    animId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener("touchstart", jump);
      canvas.removeEventListener("mousedown", jump);
      canvas.removeEventListener("click", handleShopClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ display: "block", width: "100vw", height: "100vh" }}
    />
  );
}
