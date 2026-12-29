import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, RotateCcw, Volume2, VolumeX, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GameDialog } from "./GameDialog";
import { L } from "@/lib/lang";

interface BugHunterGameProps {
  isOpen: boolean;
  onClose: () => void;
}

class SoundFX {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private init() {
    if (!this.ctx && typeof window !== "undefined") {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
  }

  playShoot() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(700, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, this.ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.07);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.07);
    } catch {
      // Ignore
    }
  }

  playHit() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(200, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, this.ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch {
      // Ignore
    }
  }

  playLevelUp() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(440, this.ctx.currentTime);
      osc.frequency.setValueAtTime(660, this.ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    } catch {
      // Ignore
    }
  }
}

const sfx = new SoundFX();

export default function BugHunterGame({ isOpen, onClose }: BugHunterGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<"start" | "playing" | "gameover">("start");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [soundOn, setSoundOn] = useState(true);
  const [levelUpToast, setLevelUpToast] = useState<string | null>(null);

  // Virtual DPad state
  const touchCtrlRef = useRef({ left: false, right: false, fire: false });

  const scoreRef = useRef(0);
  const levelRef = useRef(1);

  useEffect(() => {
    const saved = localStorage.getItem("bughunter_highscore");
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  useEffect(() => {
    sfx.enabled = soundOn;
  }, [soundOn]);

  useEffect(() => { if (!isOpen) setGameState("start"); }, [isOpen]);

  const triggerLevelUpToast = useCallback((lvlName: string) => {
    setLevelUpToast(lvlName);
    sfx.playLevelUp();
    setTimeout(() => setLevelUpToast(null), 2000);
  }, []);

  useEffect(() => {
    if (!isOpen || gameState !== "playing") return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    // Reset controls
    touchCtrlRef.current = { left: false, right: false, fire: false };
    scoreRef.current = 0;
    levelRef.current = 1;
    setScore(0);
    setLevel(1);

    const player = {
      x: canvas.width / 2 - 25,
      y: canvas.height - 45,
      width: 50,
      height: 32,
      speed: 480,
    };

    let lasers: Array<{ x: number; y: number; width: number; height: number; speed: number }> = [];
    let bugs: Array<{ x: number; y: number; width: number; height: number; speed: number; label: string; color: string; hp: number }> = [];
    let particles: Array<{ x: number; y: number; vx: number; vy: number; color: string; alpha: number }> = [];

    const bugTypes = [
      { label: "NullPointer", color: "#FF8A7A", hp: 1, speed: 130 },
      { label: "500 Error", color: "#FFC247", hp: 2, speed: 100 },
      { label: "Merge Conflict", color: "#FF8FC4", hp: 2, speed: 115 },
      { label: "Memory Leak", color: "#B7A6FF", hp: 3, speed: 85 },
      { label: "Infinite Loop", color: "#5FE0AE", hp: 1, speed: 175 },
    ];

    let spawnTimer = 0;
    let lastShoot = 0;
    const keys: Record<string, boolean> = {};

    const fireLaser = () => {
      const now = performance.now();
      if (now - lastShoot > 150) {
        lasers.push({
          x: player.x + player.width / 2 - 3,
          y: player.y,
          width: 6,
          height: 14,
          speed: 680,
        });
        sfx.playShoot();
        lastShoot = now;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ([" ", "Spacebar", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key) || e.code === "Space") {
        e.preventDefault();
      }
      keys[e.key] = true;
      keys[e.code] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key] = false;
      keys[e.code] = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (keys["ArrowLeft"] || keys["ArrowRight"] || touchCtrlRef.current.left || touchCtrlRef.current.right) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const mouseX = (e.clientX - rect.left) * scaleX;
      player.x = Math.max(0, Math.min(canvas.width - player.width, mouseX - player.width / 2));
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const touchX = (e.touches[0].clientX - rect.left) * scaleX;
        player.x = Math.max(0, Math.min(canvas.width - player.width, touchX - player.width / 2));
      }
    };

    const handleCanvasClick = () => {
      fireLaser();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("touchmove", handleTouchMove, { passive: true });
    canvas.addEventListener("click", handleCanvasClick);

    const createExplosion = (x: number, y: number, color: string) => {
      if (particles.length > 30) particles.splice(0, 10);
      for (let i = 0; i < 6; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 200,
          vy: (Math.random() - 0.5) * 200,
          color,
          alpha: 1,
        });
      }
    };

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#0B1030";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "rgba(77, 107, 255, 0.06)";
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      // Movement Logic
      if (keys["ArrowLeft"] || keys["a"] || keys["A"] || touchCtrlRef.current.left) {
        player.x = Math.max(0, player.x - player.speed * dt);
      }
      if (keys["ArrowRight"] || keys["d"] || keys["D"] || touchCtrlRef.current.right) {
        player.x = Math.min(canvas.width - player.width, player.x + player.speed * dt);
      }

      // Continuous Auto-Fire when holding Space or Fire Button
      if (keys[" "] || keys["Space"] || keys["Spacebar"] || touchCtrlRef.current.fire) {
        fireLaser();
      }

      // Draw Ship
      ctx.save();
      ctx.fillStyle = "#38BDF8";
      ctx.shadowColor = "#38BDF8";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(player.x + player.width / 2, player.y);
      ctx.lineTo(player.x + player.width, player.y + player.height);
      ctx.lineTo(player.x, player.y + player.height);
      ctx.closePath();
      ctx.fill();

      // Thruster
      ctx.fillStyle = "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(player.x + 18, player.y + player.height);
      ctx.lineTo(player.x + 25, player.y + player.height + 5 + Math.random() * 5);
      ctx.lineTo(player.x + 32, player.y + player.height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Level Up Check
      const calcLevel = Math.floor(scoreRef.current / 100) + 1;
      if (calcLevel !== levelRef.current) {
        levelRef.current = calcLevel;
        setLevel(calcLevel);
        triggerLevelUpToast(`${L('Nível', 'Level')} ${calcLevel}`);
      }

      // Spawn Bugs
      spawnTimer += dt;
      const spawnInterval = Math.max(0.45, 1.2 - (levelRef.current - 1) * 0.15);

      if (spawnTimer > spawnInterval) {
        spawnTimer = 0;
        const bType = bugTypes[Math.floor(Math.random() * bugTypes.length)];
        ctx.font = "700 17px 'Space Grotesk Variable', sans-serif";
        const width = ctx.measureText(bType.label).width + 26;
        bugs.push({
          x: Math.random() * (canvas.width - width),
          y: -34,
          width,
          height: 30,
          speed: bType.speed + (levelRef.current - 1) * 18,
          label: bType.label,
          color: bType.color,
          hp: bType.hp,
        });
      }

      // Lasers
      for (let lIndex = lasers.length - 1; lIndex >= 0; lIndex--) {
        const laser = lasers[lIndex];
        laser.y -= laser.speed * dt;

        ctx.save();
        ctx.fillStyle = "#60A5FA";
        ctx.shadowColor = "#60A5FA";
        ctx.shadowBlur = 6;
        ctx.fillRect(laser.x, laser.y, laser.width, laser.height);
        ctx.restore();

        if (laser.y < -20) lasers.splice(lIndex, 1);
      }

      // Bugs
      for (let bIndex = bugs.length - 1; bIndex >= 0; bIndex--) {
        const bug = bugs[bIndex];
        bug.y += bug.speed * dt;

        ctx.save();
        ctx.fillStyle = bug.color;
        ctx.shadowColor = bug.color;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.roundRect(bug.x, bug.y, bug.width, bug.height, 6);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = bug.color;
        ctx.lineWidth = 3;
        const wag = Math.sin(now / 90 + bug.x) * 4;
        ctx.beginPath();
        for (const px of [0.2, 0.5, 0.8]) {
          const lx = bug.x + bug.width * px;
          ctx.moveTo(lx, bug.y); ctx.lineTo(lx + wag, bug.y - 8);
          ctx.moveTo(lx, bug.y + bug.height); ctx.lineTo(lx - wag, bug.y + bug.height + 8);
        }
        ctx.stroke();
        ctx.fillStyle = "#0B1020";
        ctx.font = "700 17px 'Space Grotesk Variable', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(bug.label, bug.x + bug.width / 2, bug.y + 21);
        ctx.restore();

        // Player Collision
        if (
          bug.y + bug.height >= player.y &&
          bug.x + bug.width >= player.x &&
          bug.x <= player.x + player.width
        ) {
          createExplosion(player.x + player.width / 2, player.y, "#38BDF8");
          sfx.playHit();
          setGameState("gameover");
          return;
        }

        // Bottom Reached
        if (bug.y > canvas.height) {
          sfx.playHit();
          setGameState("gameover");
          return;
        }

        // Laser Hits
        for (let lIndex = lasers.length - 1; lIndex >= 0; lIndex--) {
          const laser = lasers[lIndex];
          if (
            laser.x >= bug.x &&
            laser.x <= bug.x + bug.width &&
            laser.y <= bug.y + bug.height &&
            laser.y >= bug.y
          ) {
            bug.hp--;
            lasers.splice(lIndex, 1);
            createExplosion(laser.x, laser.y, bug.color);

            if (bug.hp <= 0) {
              sfx.playHit();
              scoreRef.current += 15;
              setScore(scoreRef.current);
              bugs.splice(bIndex, 1);

              setHighScore((prev) => {
                const next = Math.max(prev, scoreRef.current);
                localStorage.setItem("bughunter_highscore", next.toString());
                return next;
              });
              break;
            }
          }
        }
      }

      // Particles
      for (let pIndex = particles.length - 1; pIndex >= 0; pIndex--) {
        const p = particles[pIndex];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= 2.5 * dt;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.alpha <= 0) particles.splice(pIndex, 1);
      }

      if (gameState === "playing") {
        animationFrameId = requestAnimationFrame(loop);
      }
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("click", handleCanvasClick);
    };
  }, [isOpen, gameState, triggerLevelUpToast]);

  const startGame = () => {
    scoreRef.current = 0;
    levelRef.current = 1;
    setScore(0);
    setLevel(1);
    setGameState("playing");
  };

  const small = innerWidth < 560;
  const hold = (k: 'left' | 'right' | 'fire') => {
    const set = (v: boolean) => () => { touchCtrlRef.current[k] = v; };
    return { onPointerDown: set(true), onPointerUp: set(false), onPointerLeave: set(false), onPointerCancel: set(false) };
  };

  return (
    <GameDialog open={isOpen} onClose={onClose} title="Bug Hunter" tone="#4d86f5"
      sub={L('Elimine os bugs antes que cheguem à produção.', 'Clear the bugs before they reach production.')}
      stats={[[L('Pontos', 'Score'), score], [L('Nível', 'Level'), level], [L('Recorde', 'Best'), highScore]]}
      tools={<Button variant="secondary" size="icon" onClick={() => setSoundOn(!soundOn)} aria-label={soundOn ? L('Desligar o som', 'Mute') : L('Ligar o som', 'Unmute')}>{soundOn ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}</Button>}>
      <div className="field">
        <canvas ref={canvasRef} width={small ? 380 : 600} height={small ? 340 : 400} />
        <AnimatePresence>
          {levelUpToast && <motion.p className="lvl" key={levelUpToast} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>{levelUpToast}</motion.p>}
        </AnimatePresence>
        {gameState === "start" && (
          <div className="over">
            <h4>{L('Como se joga', 'How to play')}</h4>
            <p>{matchMedia('(pointer: coarse)').matches ? L('Use os botões, ou arraste e toque no ecrã.', 'Use the buttons, or drag and tap the screen.') : L('Setas para mover, barra de espaço para disparar.', 'Arrow keys to move, space bar to fire.')}</p>
            <Button size="lg" onClick={startGame}><Play className="size-5" />{L('Começar', 'Start')}</Button>
          </div>
        )}
        {gameState === "gameover" && (
          <div className="over">
            <h4>{L('Um bug chegou à produção', 'A bug reached production')}</h4>
            <p>{Math.floor(score / 15)} bugs, {score} {L('pontos', 'points')}</p>
            <Button size="lg" onClick={startGame}><RotateCcw className="size-5" />{L('Jogar de novo', 'Play again')}</Button>
          </div>
        )}
      </div>
      <div className="pad" data-off={gameState !== 'playing'}>
        <Button variant="secondary" {...hold('left')} aria-label={L('Mover para a esquerda', 'Move left')}><ArrowLeft className="size-6" /></Button>
        <Button variant="secondary" {...hold('right')} aria-label={L('Mover para a direita', 'Move right')}><ArrowRight className="size-6" /></Button>
        <Button {...hold('fire')}>{L('Disparar', 'Fire')}</Button>
      </div>
    </GameDialog>
  );
}
