import React, { useEffect, useState, useRef } from 'react';
import './About.css';

interface SpaceObject {
  x: number;
  y: number;
  vx: number;
  vy: number;
  type: 'player' | 'enemy' | 'bullet' | 'enemyBullet';
  health?: number;
}

interface Obstacle {
  x: number;
  width: number;
  height: number;
  type: 'cactus' | 'bird';
}

const About: React.FC = () => {
  const [konamiProgress, setKonamiProgress] = useState(0);
  const [showGame, setShowGame] = useState(false);
  const [gameType, setGameType] = useState<'space' | 'runner'>('runner');
  const [showSecret, setShowSecret] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runnerStateRef = useRef<{
    dino: { x: number; y: number; vy: number; jumping: boolean };
    obstacles: Obstacle[];
    score: number;
    gameOver: boolean;
    speed: number;
    frameCount: number;
  }>({
    dino: { x: 50, y: 150, vy: 0, jumping: false },
    obstacles: [],
    score: 0,
    gameOver: false,
    speed: 5,
    frameCount: 0
  });
  const gameStateRef = useRef<{
    player: SpaceObject;
    enemies: SpaceObject[];
    bullets: SpaceObject[];
    enemyBullets: SpaceObject[];
    score: number;
    gameOver: boolean;
    keys: { [key: string]: boolean };
  }>({
    player: { x: 400, y: 500, vx: 0, vy: 0, type: 'player', health: 3 },
    enemies: [],
    bullets: [],
    enemyBullets: [],
    score: 0,
    gameOver: false,
    keys: {}
  });

  const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

  useEffect(() => {
    // 8-bit animation effect
    const letters = document.querySelectorAll('.pixel-letter');
    letters.forEach((letter, index) => {
      (letter as HTMLElement).style.animationDelay = `${index * 0.1}s`;
    });

    // Konami code listener
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === konamiCode[konamiProgress]) {
        const newProgress = konamiProgress + 1;
        setKonamiProgress(newProgress);
        if (newProgress === konamiCode.length) {
          setGameType('space');
          setShowGame(true);
          setKonamiProgress(0);
        }
      } else {
        setKonamiProgress(0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Random glitch effect
    const glitchInterval = setInterval(() => {
      if (Math.random() > 0.95) {
        setGlitchActive(true);
        setTimeout(() => setGlitchActive(false), 200);
      }
    }, 3000);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearInterval(glitchInterval);
    };
  }, [konamiProgress]);

  // Space game logic
  useEffect(() => {
    if (!showGame || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = gameStateRef.current;

    const handleKeyDown = (e: KeyboardEvent) => {
      state.keys[e.key] = true;
      if (e.key === ' ' && !state.gameOver) {
        state.bullets.push({ x: state.player.x, y: state.player.y - 10, vx: 0, vy: -8, type: 'bullet' });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      state.keys[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animationId: number;
    let lastEnemySpawn = 0;

    const gameLoop = (timestamp: number) => {
      if (!ctx) return;

      // Clear canvas
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw stars
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 50; i++) {
        const x = (i * 37) % canvas.width;
        const y = (timestamp * 0.05 + i * 23) % canvas.height;
        ctx.fillRect(x, y, 1, 1);
      }

      if (state.gameOver) {
        ctx.fillStyle = '#ff0';
        ctx.font = '30px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
        ctx.font = '16px "Press Start 2P"';
        ctx.fillText(`Score: ${state.score}`, canvas.width / 2, canvas.height / 2 + 40);
        ctx.fillText('Press R to Restart', canvas.width / 2, canvas.height / 2 + 70);

        if (state.keys['r']) {
          state.player = { x: 400, y: 500, vx: 0, vy: 0, type: 'player', health: 3 };
          state.enemies = [];
          state.bullets = [];
          state.enemyBullets = [];
          state.score = 0;
          state.gameOver = false;
        }
        animationId = requestAnimationFrame(gameLoop);
        return;
      }

      // Move player
      if (state.keys['ArrowLeft']) state.player.x -= 5;
      if (state.keys['ArrowRight']) state.player.x += 5;
      if (state.keys['ArrowUp']) state.player.y -= 5;
      if (state.keys['ArrowDown']) state.player.y += 5;

      state.player.x = Math.max(20, Math.min(canvas.width - 20, state.player.x));
      state.player.y = Math.max(20, Math.min(canvas.height - 20, state.player.y));

      // Draw player
      ctx.fillStyle = '#0f0';
      ctx.beginPath();
      ctx.moveTo(state.player.x, state.player.y - 15);
      ctx.lineTo(state.player.x - 10, state.player.y + 10);
      ctx.lineTo(state.player.x + 10, state.player.y + 10);
      ctx.closePath();
      ctx.fill();

      // Spawn enemies
      if (timestamp - lastEnemySpawn > 1000) {
        state.enemies.push({
          x: Math.random() * (canvas.width - 40) + 20,
          y: -20,
          vx: 0,
          vy: 2,
          type: 'enemy',
          health: 1
        });
        lastEnemySpawn = timestamp;
      }

      // Update and draw enemies
      state.enemies = state.enemies.filter(enemy => {
        enemy.y += enemy.vy;

        // Enemy shooting
        if (Math.random() > 0.99) {
          state.enemyBullets.push({ x: enemy.x, y: enemy.y + 10, vx: 0, vy: 4, type: 'enemyBullet' });
        }

        ctx.fillStyle = '#f00';
        ctx.fillRect(enemy.x - 10, enemy.y - 10, 20, 20);

        if (enemy.y > canvas.height) return false;
        return true;
      });

      // Update and draw bullets
      state.bullets = state.bullets.filter(bullet => {
        bullet.y += bullet.vy;
        ctx.fillStyle = '#ff0';
        ctx.fillRect(bullet.x - 2, bullet.y - 5, 4, 10);
        return bullet.y > 0;
      });

      // Update and draw enemy bullets
      state.enemyBullets = state.enemyBullets.filter(bullet => {
        bullet.y += bullet.vy;
        ctx.fillStyle = '#f0f';
        ctx.fillRect(bullet.x - 2, bullet.y - 5, 4, 10);
        return bullet.y < canvas.height;
      });

      // Collision detection
      state.bullets = state.bullets.filter(bullet => {
        let hit = false;
        state.enemies = state.enemies.filter(enemy => {
          if (Math.abs(bullet.x - enemy.x) < 15 && Math.abs(bullet.y - enemy.y) < 15) {
            hit = true;
            state.score += 10;
            return false;
          }
          return true;
        });
        return !hit;
      });

      // Player hit detection
      state.enemyBullets = state.enemyBullets.filter(bullet => {
        if (Math.abs(bullet.x - state.player.x) < 15 && Math.abs(bullet.y - state.player.y) < 15) {
          state.player.health = (state.player.health || 3) - 1;
          if (state.player.health <= 0) {
            state.gameOver = true;
          }
          return false;
        }
        return true;
      });

      // Draw HUD
      ctx.fillStyle = '#fff';
      ctx.font = '16px "Press Start 2P"';
      ctx.textAlign = 'left';
      ctx.fillText(`Score: ${state.score}`, 10, 30);
      ctx.fillText(`Health: ${'♥'.repeat(state.player.health || 0)}`, 10, 60);

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [showGame]);

  // Chrome Dino Runner Game Logic
  useEffect(() => {
    if (!showGame || gameType !== 'runner' || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const state = runnerStateRef.current;
    const GROUND_Y = 150;
    const DINO_WIDTH = 30;
    const DINO_HEIGHT = 40;
    const GRAVITY = 0.6;
    const JUMP_STRENGTH = -12;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'ArrowUp') && !state.dino.jumping && !state.gameOver) {
        state.dino.vy = JUMP_STRENGTH;
        state.dino.jumping = true;
        e.preventDefault();
      }
      if (e.key === 'r' && state.gameOver) {
        state.dino = { x: 50, y: GROUND_Y, vy: 0, jumping: false };
        state.obstacles = [];
        state.score = 0;
        state.gameOver = false;
        state.speed = 5;
        state.frameCount = 0;
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    let animationId: number;

    const gameLoop = () => {
      if (!ctx) return;

      // Clear canvas
      ctx.fillStyle = '#f7f7f7';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw ground
      ctx.strokeStyle = '#535353';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y + DINO_HEIGHT);
      ctx.lineTo(canvas.width, GROUND_Y + DINO_HEIGHT);
      ctx.stroke();

      // Draw clouds
      ctx.fillStyle = '#ccc';
      for (let i = 0; i < 3; i++) {
        const cloudX = ((state.frameCount * 0.5 + i * 300) % (canvas.width + 100)) - 50;
        ctx.fillRect(cloudX, 30 + i * 20, 40, 15);
        ctx.fillRect(cloudX + 10, 25 + i * 20, 20, 15);
      }

      if (state.gameOver) {
        ctx.fillStyle = '#535353';
        ctx.font = '30px "Press Start 2P"';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
        ctx.font = '16px "Press Start 2P"';
        ctx.fillText(`Score: ${Math.floor(state.score)}`, canvas.width / 2, canvas.height / 2 + 20);
        ctx.fillText('Press R to Restart', canvas.width / 2, canvas.height / 2 + 50);
        ctx.fillText('Press SPACE to Jump', canvas.width / 2, canvas.height / 2 + 80);
        animationId = requestAnimationFrame(gameLoop);
        return;
      }

      // Update dino physics
      state.dino.vy += GRAVITY;
      state.dino.y += state.dino.vy;

      if (state.dino.y >= GROUND_Y) {
        state.dino.y = GROUND_Y;
        state.dino.vy = 0;
        state.dino.jumping = false;
      }

      // Draw dino (T-Rex style)
      ctx.fillStyle = '#535353';
      // Body
      ctx.fillRect(state.dino.x, state.dino.y, DINO_WIDTH, DINO_HEIGHT);
      // Head
      ctx.fillRect(state.dino.x + 20, state.dino.y - 10, 20, 20);
      // Eye
      ctx.fillStyle = '#fff';
      ctx.fillRect(state.dino.x + 30, state.dino.y - 5, 5, 5);
      // Legs (animated)
      ctx.fillStyle = '#535353';
      const legOffset = Math.floor(state.frameCount / 5) % 2 === 0 ? 0 : 5;
      ctx.fillRect(state.dino.x + 5, state.dino.y + DINO_HEIGHT, 8, 10 + legOffset);
      ctx.fillRect(state.dino.x + 17, state.dino.y + DINO_HEIGHT, 8, 10 + (5 - legOffset));
      // Tail
      ctx.fillRect(state.dino.x - 10, state.dino.y + 10, 10, 8);

      // Spawn obstacles
      state.frameCount++;
      if (state.frameCount % 100 === 0) {
        const obstacleType = Math.random() > 0.5 ? 'cactus' : 'bird';
        state.obstacles.push({
          x: canvas.width,
          width: obstacleType === 'cactus' ? 20 : 30,
          height: obstacleType === 'cactus' ? 40 : 25,
          type: obstacleType
        });
      }

      // Update and draw obstacles
      state.obstacles = state.obstacles.filter(obstacle => {
        obstacle.x -= state.speed;

        ctx.fillStyle = '#535353';
        if (obstacle.type === 'cactus') {
          // Draw cactus
          ctx.fillRect(obstacle.x, GROUND_Y + DINO_HEIGHT - obstacle.height, obstacle.width, obstacle.height);
          ctx.fillRect(obstacle.x + 5, GROUND_Y + DINO_HEIGHT - obstacle.height - 10, 10, 15);
        } else {
          // Draw bird
          const birdY = GROUND_Y - 20;
          ctx.fillRect(obstacle.x, birdY, obstacle.width, 15);
          // Wings
          const wingFlap = Math.floor(state.frameCount / 5) % 2 === 0;
          ctx.fillRect(obstacle.x + 5, birdY - (wingFlap ? 10 : 5), 20, 5);
        }

        // Collision detection
        const dinoRight = state.dino.x + DINO_WIDTH;
        const dinoBottom = state.dino.y + DINO_HEIGHT;
        const obstacleRight = obstacle.x + obstacle.width;
        const obstacleTop = obstacle.type === 'cactus'
          ? GROUND_Y + DINO_HEIGHT - obstacle.height
          : GROUND_Y - 20;
        const obstacleBottom = obstacleTop + obstacle.height;

        if (
          state.dino.x < obstacleRight &&
          dinoRight > obstacle.x &&
          state.dino.y < obstacleBottom &&
          dinoBottom > obstacleTop
        ) {
          state.gameOver = true;
        }

        return obstacle.x > -obstacle.width;
      });

      // Update score and speed
      state.score += 0.1;
      state.speed = 5 + Math.floor(state.score / 100) * 0.5;

      // Draw HUD
      ctx.fillStyle = '#535353';
      ctx.font = '16px "Press Start 2P"';
      ctx.textAlign = 'right';
      ctx.fillText(`Score: ${Math.floor(state.score)}`, canvas.width - 20, 30);
      ctx.fillText(`Speed: ${state.speed.toFixed(1)}x`, canvas.width - 20, 55);

      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showGame, gameType]);

  const handleLogoClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    if (newCount === 7) {
      setShowSecret(true);
      setTimeout(() => setShowSecret(false), 5000);
      setClickCount(0);
    }
  };

  const renderPixelText = (text: string, className: string = '') => {
    return (
      <div
        className={`flex justify-center mb-3 ${className} ${glitchActive ? 'glitch-text' : ''}`}
        onClick={handleLogoClick}
        style={{ cursor: 'pointer' }}
      >
        {text.split('').map((char, index) => (
          <span
            key={index}
            className="pixel-letter inline-block text-4xl md:text-5xl font-bold text-indigo-700 opacity-0 transform -translate-y-4 neon-text"
            style={{
              textShadow: '2px 2px 0px #4f46e5',
              animation: 'pixelRise 0.5s ease-out forwards, neonPulse 2s ease-in-out infinite',
              animationDelay: `${index * 0.1}s`,
              fontFamily: '"Press Start 2P", cursive, monospace'
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 via-purple-50 to-pink-50 p-3 relative overflow-hidden">
      {/* Animated background particles */}
      <div className="floating-particles">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      {/* Game Modal */}
      {showGame && (
        <div className="fixed inset-0 bg-black bg-opacity-95 z-50 flex items-center justify-center p-4">
          <div className="relative">
            <button
              onClick={() => setShowGame(false)}
              className="absolute -top-12 right-0 text-white text-3xl hover:text-red-500 transition-colors"
              title="Close Game"
            >
              ✕
            </button>
            <div className="bg-white p-4 rounded-lg shadow-2xl">
              <canvas
                ref={canvasRef}
                width={800}
                height={250}
                className="border-4 border-gray-800 shadow-xl"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
            <div className="text-white text-center mt-4 font-mono">
              {gameType === 'runner' ? (
                <>
                  <p className="text-lg mb-2">🦖 DINO RUNNER 🦖</p>
                  <p>Press SPACE or ↑ to Jump | R: Restart</p>
                  <p className="text-xs mt-2 text-cyan-400">Avoid the cacti and birds!</p>
                </>
              ) : (
                <>
                  <p className="text-lg mb-2">🚀 SPACE SHOOTER 🚀</p>
                  <p>Arrow Keys: Move | Space: Shoot | R: Restart</p>
                  <p className="text-xs mt-2 text-cyan-400">🎮 Konami Code Activated! 🎮</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Secret Message */}
      {showSecret && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-40 secret-message">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-8 rounded-lg shadow-2xl border-4 border-yellow-400">
            <p className="text-2xl font-bold mb-2">🎉 SECRET UNLOCKED! 🎉</p>
            <p className="text-lg">You found the hidden easter egg!</p>
            <p className="text-sm mt-2">Try the Konami Code: ↑↑↓↓←→←→BA</p>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-4 lg:px-5 relative z-10">
        {renderPixelText('BICAN PVT LTD')}

        <div className="pixel-box rounded-xl p-6 mb-6 relative overflow-hidden">
          {/* Animated border */}
          <div className="animated-border"></div>

          <div className="text-center mb-6">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2 hover-float">
              🏦 Loan Management System 💰
            </h2>
            <p className="text-indigo-600 font-mono text-lg">v1.0.0 - Retro Edition</p>
            <div className="mt-2 text-xs text-gray-500 italic">
              <p>💡 Hint: Click the logo 7 times for a surprise...</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="info-card">
              <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b-2 border-indigo-200 pb-2 flex items-center">
                <span className="mr-2">🏢</span> Company Info
              </h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start hover-slide">
                  <span className="text-indigo-500 mr-2">▸</span>
                  <span>Established: 2025</span>
                </li>
                <li className="flex items-start hover-slide">
                  <span className="text-indigo-500 mr-2">▸</span>
                  <span>Location: India 🇮🇳</span>
                </li>
                <li className="flex items-start hover-slide">
                  <span className="text-indigo-500 mr-2">▸</span>
                  <span>Employees: 50+ 👥</span>
                </li>
                <li className="flex items-start hover-slide">
                  <span className="text-indigo-500 mr-2">▸</span>
                  <span>Industry: FinTech 💳</span>
                </li>
              </ul>
            </div>

            <div className="info-card">
              <h3 className="text-lg font-semibold text-gray-700 mb-3 border-b-2 border-indigo-200 pb-2 flex items-center">
                <span className="mr-2">📞</span> Contact Us
              </h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start hover-slide">
                  <span className="text-indigo-500 mr-2">▸</span>
                  <span>Email: support@bican.com 📧</span>
                </li>
                <li className="flex items-start hover-slide">
                  <span className="text-indigo-500 mr-2">▸</span>
                  <span>Phone: +91 12345 67890 ☎️</span>
                </li>
                <li className="flex items-start hover-slide">
                  <span className="text-indigo-500 mr-2">▸</span>
                  <span>Website: www.bican.com 🌐</span>
                </li>
                <li className="flex items-start hover-slide">
                  <span className="text-indigo-500 mr-2">▸</span>
                  <span>Support: 24/7 Available ⏰</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Developer Credit */}
          <div className="mt-6 pt-6 border-t-2 border-indigo-200">
            <div className="text-center developer-credit">
              <p className="text-sm text-gray-600 mb-2">👨‍💻 Crafted with ❤️ by</p>
              <p className="text-xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent animate-gradient">
                Your Name Here
              </p>
              <p className="text-xs text-gray-500 mt-1 italic">Full Stack Developer & Easter Egg Enthusiast</p>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-indigo-100 text-center">
            <p className="text-gray-500 text-sm">
              © {new Date().getFullYear()} Bican Private Limited. All rights reserved.
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Made with React ⚛️ | TypeScript 📘 | NestJS 🐈
            </p>
          </div>
        </div>

        {/* Feature Cards with Enhanced Animation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-6">
          {[
            { name: 'Security', icon: '🔒', color: 'from-blue-400 to-blue-600' },
            { name: 'Reliability', icon: '⚡', color: 'from-yellow-400 to-orange-600' },
            { name: 'Innovation', icon: '💡', color: 'from-purple-400 to-pink-600' },
            { name: 'Support', icon: '🛠️', color: 'from-green-400 to-teal-600' }
          ].map((item, index) => (
            <div
              key={index}
              className="feature-card bg-white p-4 rounded-lg shadow-lg border-2 border-indigo-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg icon-bounce`}>
                <span className="text-white text-2xl">{item.icon}</span>
              </div>
              <h4 className="font-bold text-gray-800">{item.name}</h4>
            </div>
          ))}
        </div>

        {/* Fun Stats Section */}
        <div className="pixel-box rounded-xl p-6 mb-6">
          <h3 className="text-xl font-bold text-center mb-4 text-gray-800">
            🎮 Fun Stats 🎮
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-6">
            <div className="stat-item">
              <div className="text-3xl font-bold text-indigo-600 counter">1000+</div>
              <div className="text-sm text-gray-600">Lines of Code</div>
            </div>
            <div className="stat-item">
              <div className="text-3xl font-bold text-purple-600 counter">99.9%</div>
              <div className="text-sm text-gray-600">Uptime</div>
            </div>
            <div className="stat-item">
              <div className="text-3xl font-bold text-pink-600 counter">24/7</div>
              <div className="text-sm text-gray-600">Support</div>
            </div>
            <div className="stat-item">
              <div className="text-3xl font-bold text-blue-600 counter">∞</div>
              <div className="text-sm text-gray-600">Possibilities</div>
            </div>
          </div>

          {/* Play Game Button */}
          <div className="text-center">
            <button
              onClick={() => {
                setGameType('runner');
                setShowGame(true);
              }}
              className="game-button bg-gradient-to-r from-green-500 via-blue-500 to-purple-500 text-white font-bold py-4 px-8 rounded-lg text-lg shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 border-4 border-white"
              style={{ fontFamily: '"Press Start 2P", monospace' }}
            >
              🦖 PLAY DINO RUNNER 🎮
            </button>
            <p className="text-xs text-gray-500 mt-3 italic">
              Just like Chrome's offline game! Press SPACE to jump!
            </p>
            <p className="text-xs text-gray-400 mt-1">
              💡 Secret: Try the Konami Code (↑↑↓↓←→←→BA) for a different game!
            </p>
          </div>
        </div>

        {/* Easter Egg Hints */}
        <div className="text-center text-xs text-gray-400 space-y-1">
          <p>🎯 Easter Eggs: {clickCount}/7 clicks | Konami Progress: {konamiProgress}/{konamiCode.length}</p>
          <p className="blink">✨ Keep exploring... secrets await! ✨</p>
        </div>
      </div>
    </div>
  );
};

export default About;
