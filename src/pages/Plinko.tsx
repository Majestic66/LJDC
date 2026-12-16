import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useSearchParams } from "react-router-dom";
import { Stage, tone } from "../components/CasinoLayout";
import { rewards } from "../prizes";
import "./plinko.css";
import WinOverlay from "../components/WinOverlay";

// ─── Prize layout ────────────────────────────────────────────────────────────
// Twelve buckets: seven empty and five with prizes.
// Spread the prizes evenly across the 12 slots.
type PrizeId = "bonbons" | "barbapapa" | "pochette" | null;

const PRIZES: PrizeId[] = [
  null,
  "pochette",
  null,
  "barbapapa",
  null,
  "bonbons",
  null,
  "barbapapa",
  null,
  "pochette",
  null,
  null,
];

// ─── Physics constants ───────────────────────────────────────────────────────
const ROWS = 18; // pegs rows
const GRAVITY = 0.42;
const BOUNCE = 0.4;
const BALL_R = 12;
const PEG_R = 7;
const FPS = 60;

interface Peg {
  x: number;
  y: number;
}
interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  done: boolean;
  bucket: number | null;
}

function buildPegs(W: number, H: number): Peg[] {
  const pegs: Peg[] = [];
  const topPad = H * 0.06;
  const botPad = H * 0.18;
  const usableH = H - topPad - botPad;
  const rowGap = usableH / (ROWS - 1);

  // True quincunx: fixed horizontal spacing s = W/COLS
  // Even rows: COLS pegs starting at s/2   → x = s/2,  3s/2, 5s/2 …
  // Odd  rows: COLS-1 pegs starting at s   → x = s,    2s,   3s   …
  // Every odd-row peg sits exactly halfway between two even-row pegs.
  const COLS = 20;
  const s = W / COLS;

  for (let r = 0; r < ROWS; r++) {
    const isOdd = r % 2 === 1;
    const cols = isOdd ? COLS - 1 : COLS;
    const startX = isOdd ? s : s / 2;
    for (let c = 0; c < cols; c++) {
      pegs.push({
        x: startX + c * s,
        y: topPad + r * rowGap,
      });
    }
  }
  return pegs;
}

function bucketX(idx: number, W: number): number {
  const bucketW = W / 12;
  return bucketW * idx + bucketW / 2;
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function Plinko() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pegsRef = useRef<Peg[]>([]);
  const ballRef = useRef<Ball | null>(null);
  const rafRef = useRef<number>(0);
  const lastRef = useRef<number>(0);
  const [phase, setPhase] = useState<"idle" | "dropping" | "won" | "lost">(
    "idle",
  );
  const [prize, setPrize] = useState<PrizeId>(null);
  const [stats, setStats] = useState({ drops: 0, wins: 0 });
  const [highlight, setHighlight] = useState<number | null>(null);
  const [showWin, setShowWin] = useState(false);

  const [searchParams] = useSearchParams();
  const isAdulte = searchParams.get("adulte") === "1";
  const visiblePrizes = rewards(isAdulte);
  const hits = useRef(new Map<Peg, number>());
  const lastSound = useRef(0);

  const reducedMotion = useReducedMotion();
  const backgroundRef = useRef<HTMLCanvasElement | null>(null);
  const trailRef = useRef<Array<{ x: number; y: number }>>([]);
  const viewHeightRef = useRef(850);
  const lastTrailPositionRef = useRef<Ball | null>(null);

  // Canvas dimensions (responsive)
  const W = 1500;
  const H = 850;

  // Build pegs once on mount
  useEffect(() => {
    pegsRef.current = buildPegs(W, H);
  }, []);

  // Rendering uses separate display coordinates. Physics stays at 1500 × 850.
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const vh = viewHeightRef.current;
    const sy = vh / H;
    const bucketW = W / 12;
    const floor = H * 0.78 * sy;
    const mobile = vh > 1250;
    if (!backgroundRef.current) {
      const surface = document.createElement("canvas");
      surface.width = W;
      surface.height = vh;
      const bg = surface.getContext("2d")!;
      const field = bg.createLinearGradient(0, 0, W, vh);
      field.addColorStop(0, "#2a236c");
      field.addColorStop(0.45, "#1b144e");
      field.addColorStop(1, "#060839");
      bg.fillStyle = field;
      bg.fillRect(0, 0, W, vh);
      const light = bg.createRadialGradient(
        W * 0.5,
        vh * 0.14,
        0,
        W * 0.5,
        vh * 0.4,
        W * 0.8,
      );
      light.addColorStop(0, "#3c97ff49");
      light.addColorStop(1, "#03101a00");
      bg.fillStyle = light;
      bg.fillRect(0, 0, W, vh);
      // Cache the illuminated wells and metal pins at the current display scale.
      for (let i = 0; i < 12; i++) {
        const x = i * bucketW,
          id = PRIZES[i];
        const reward = id ? visiblePrizes[id] : null;
        const color = reward?.color ?? "#7569c9";
        const well = bg.createLinearGradient(0, floor, 0, vh);
        well.addColorStop(0, color + "9c");
        well.addColorStop(0.8, color + "38");
        bg.fillStyle = well;
        bg.beginPath();
        bg.roundRect(x + 6, floor + 5, bucketW - 12, vh - floor - 10, 15);
        bg.fill();
        bg.strokeStyle = color;
        bg.lineWidth = 4;
        bg.stroke();
        bg.textAlign = "center";
        bg.textBaseline = "middle";
        bg.font = "900 " + (mobile ? 54 : 32) + "px sans-serif";
        bg.fillStyle = "#eeeaff";
        bg.fillText(
          String(i + 1),
          x + bucketW / 2,
          floor + (vh - floor) * 0.36,
        );
        bg.font =
          (mobile ? 78 : 54) +
          'px "Apple Color Emoji","Segoe UI Emoji",sans-serif';
        bg.fillStyle = reward ? "#ffffff" : "#9991cd";
        bg.fillText(
          reward?.emoji ?? "–",
          x + bucketW / 2,
          floor + (vh - floor) * 0.72,
        );
      }
      for (const peg of pegsRef.current) {
        if (peg.y > H * 0.78) continue; // Hidden below the collection line.
        const y = peg.y * sy;
        bg.beginPath();
        bg.arc(peg.x, y, mobile ? 13 : 10, 0, Math.PI * 2);
        bg.fillStyle = "#64edff88";
        bg.fill();
        bg.beginPath();
        bg.ellipse(
          peg.x + 5,
          y + 8,
          PEG_R * 1.55,
          PEG_R * 0.8,
          0,
          0,
          Math.PI * 2,
        );
        bg.fillStyle = "#00000070";
        bg.fill();
        bg.fillStyle = "#4777e6";
        bg.beginPath();
        bg.arc(peg.x, y + 3, PEG_R + 2, 0, Math.PI * 2);
        bg.fill();
        const steel = bg.createRadialGradient(
          peg.x - 3,
          y - 3,
          0,
          peg.x,
          y,
          PEG_R,
        );
        steel.addColorStop(0, "#f5fffa");
        steel.addColorStop(0.28, "#c3e5db");
        steel.addColorStop(0.56, "#5edaff");
        steel.addColorStop(1, "#2190fc");
        bg.fillStyle = steel;
        bg.beginPath();
        bg.arc(peg.x, y, PEG_R, 0, Math.PI * 2);
        bg.fill();
        bg.fillStyle = "#ffffffb0";
        bg.beginPath();
        bg.arc(peg.x - 2, y - 3, 1.4, 0, Math.PI * 2);
        bg.fill();
      }
      backgroundRef.current = surface;
    }
    ctx.clearRect(0, 0, W, vh);
    ctx.drawImage(backgroundRef.current, 0, 0);
    if (highlight !== null) {
      const x = highlight * bucketW,
        p = PRIZES[highlight];
      const color = p ? visiblePrizes[p].color : "#a1c7cc";
      const glow = ctx.createLinearGradient(0, floor, 0, vh);
      glow.addColorStop(0, color + "06");
      glow.addColorStop(1, color + "70");
      ctx.fillStyle = glow;
      ctx.fillRect(x + 9, floor, bucketW - 13, vh - floor);
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 9, floor + 2, bucketW - 15, vh - floor - 5);
    }
    if (!reducedMotion) {
      const now = performance.now();
      for (const [peg, time] of hits.current) {
        const age = (now - time) / 360;
        if (age >= 1) {
          hits.current.delete(peg);
          continue;
        }
        ctx.lineWidth = 5 * (1 - age);
        ctx.strokeStyle = "rgba(87,252,255," + (1 - age) + ")";
        ctx.beginPath();
        ctx.arc(peg.x, peg.y * sy, 12 + age * 38, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const ball = ballRef.current;
    // Reset the visual trail for each new ball without consuming game randomness.
    if (lastTrailPositionRef.current !== ball) {
      trailRef.current = [];
      lastTrailPositionRef.current = ball;
    }
    if (ball) {
      if (!reducedMotion && !ball.done) {
        trailRef.current.push({ x: ball.x, y: ball.y });
        if (trailRef.current.length > 14) trailRef.current.shift();
        trailRef.current.forEach((p, i) => {
          ctx.beginPath();
          ctx.arc(p.x, p.y * sy, 4 + i * 0.99, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,209,59,${i / 40})`;
          ctx.fill();
        });
      }
      const x =
        ball.done && ball.bucket !== null ? bucketX(ball.bucket, W) : ball.x;
      const y = ball.done ? floor + (vh - floor) * 0.13 : ball.y * sy;
      if (!ball.done) {
        for (const peg of pegsRef.current) {
          const distance = Math.hypot(ball.x - peg.x, ball.y - peg.y);
          if (distance < 34) {
            ctx.beginPath();
            ctx.arc(peg.x, peg.y * sy, PEG_R + 7, 0, Math.PI * 2);
            ctx.strokeStyle = "#a6ffe99a";
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      }
      ctx.beginPath();
      ctx.ellipse(x + 8, y + 12, BALL_R * 1.3, BALL_R * 0.7, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#00000080";
      ctx.fill();
      const radius = ball.done ? 14 : mobile ? 23 : BALL_R + 5;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, 50);
      halo.addColorStop(0, "#ffff45c0");
      halo.addColorStop(1, "#ffa50000");
      ctx.fillStyle = halo;
      ctx.fillRect(x - 45, y - 45, 90, 90);
      const chrome = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, radius);
      chrome.addColorStop(0, "#ffffff");
      chrome.addColorStop(0.26, "#fffca4");
      chrome.addColorStop(0.57, "#ffca21");
      chrome.addColorStop(0.8, "#ff6912");
      chrome.addColorStop(1, "#ffe672");
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = chrome;
      ctx.fill();
    }
  }, [highlight, reducedMotion, visiblePrizes]);

  // Fit the visible board to the available screen while preserving all physical coordinates.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const height = Math.max(300, Math.round((W * rect.height) / rect.width));
      if (canvas.height !== height) {
        canvas.width = W;
        canvas.height = height;
        viewHeightRef.current = height;
      }
      backgroundRef.current = null;
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    return () => observer.disconnect();
  }, [draw, isAdulte]);

  // ── Physics loop ─────────────────────────────────────────────────────────────
  const tick = useCallback(
    (ts: number) => {
      const dt = Math.min(ts - lastRef.current, 32);
      lastRef.current = ts;

      const ball = ballRef.current;
      if (!ball || ball.done) {
        draw();
        return;
      }

      const steps = 3;
      const dts = dt / 1000 / steps;

      for (let s = 0; s < steps; s++) {
        ball.vy += GRAVITY;
        ball.x += ball.vx * dts * FPS;
        ball.y += ball.vy * dts * FPS;

        // Wall bounce
        if (ball.x - BALL_R < 0) {
          ball.x = BALL_R;
          ball.vx = Math.abs(ball.vx) * BOUNCE;
        }
        if (ball.x + BALL_R > W) {
          ball.x = W - BALL_R;
          ball.vx = -Math.abs(ball.vx) * BOUNCE;
        }

        // Peg collision
        for (const peg of pegsRef.current) {
          const dx = ball.x - peg.x;
          const dy = ball.y - peg.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const min = BALL_R + PEG_R;
          if (dist < min && dist > 0) {
            if (!reducedMotion) hits.current.set(peg, ts);
            if (ts - lastSound.current > 85) {
              tone([490 + Math.round((peg.x / W) * 8) * 42], 0.05);
              lastSound.current = ts;
            }
            const nx = dx / dist;
            const ny = dy / dist;
            ball.x = peg.x + nx * (min + 0.5);
            ball.y = peg.y + ny * (min + 0.5);
            const dot = ball.vx * nx + ball.vy * ny;
            ball.vx =
              (ball.vx - 2 * dot * nx) * BOUNCE + (Math.random() - 0.5) * 1.2;
            ball.vy = (ball.vy - 2 * dot * ny) * BOUNCE;
          }
        }

        // Landed in bucket zone
        if (ball.y + BALL_R >= H * 0.78) {
          const bucketW = W / 12;
          const idx = Math.min(11, Math.max(0, Math.floor(ball.x / bucketW)));
          ball.done = true;
          ball.bucket = idx;
          ball.y = H * 0.78 - BALL_R;

          hits.current.clear();
          setHighlight(idx);
          const won = PRIZES[idx];
          setPrize(won);
          setPhase(won ? "won" : "lost");
          if (won) setShowWin(true);
          setStats((st) => ({
            drops: st.drops + 1,
            wins: st.wins + (won ? 1 : 0),
          }));
          break;
        }
      }

      draw();
      rafRef.current = requestAnimationFrame(tick);
    },
    [draw, reducedMotion],
  );

  // Start/stop loop
  useEffect(() => {
    if (phase === "dropping") {
      lastRef.current = performance.now();
      rafRef.current = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(rafRef.current);
      draw();
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [phase, tick, draw]);

  // Redraw on highlight change
  useEffect(() => {
    draw();
  }, [highlight, draw]);

  const handleDrop = () => {
    if (phase === "dropping") return;
    tone([659, 494], 0.09);
    setHighlight(null);
    setPrize(null);
    setPhase("dropping");

    // Every 10th drop, force ball towards pochette surprise (buckets 1 or 9)
    const nextDropCount = stats.drops + 1;
    let startX = W / 2 + (Math.random() - 0.5) * 30;
    let startVx = (Math.random() - 0.5) * 1.5;

    if (nextDropCount % 10 === 0) {
      // Force towards bucket 9 (right side) for pochette
      const bucketW = W / 12;
      const targetX = 9.5 * bucketW;
      startX = targetX + (Math.random() - 0.5) * 40;
      startVx = 1.0 + Math.random() * 0.5; // Bias right
    }

    ballRef.current = {
      x: startX,
      y: 10,
      vx: startVx,
      vy: 0,
      done: false,
      bucket: null,
    };
  };

  const isDropping = phase === "dropping";

  const reward = prize ? visiblePrizes[prize] : null;
  const status = isDropping
    ? "La bille est en jeu…"
    : reward
      ? reward.label
      : phase === "lost"
        ? "Case vide !"
        : "À vous de jouer !";
  return (
    <Stage
      kind="plinko"
      adults={isAdulte}
      plays={stats.drops}
      wins={stats.wins}
      title={
        <>
          Plin<em>ko</em>
        </>
      }
      hint="Lâchez la bille et suivez ses rebonds."
    >
      {reward && (
        <WinOverlay
          show={showWin}
          {...reward}
          onClose={() => setShowWin(false)}
        />
      )}
      <div className="pl-game">
        <section
          className="pl-cabinet"
          aria-label="Plateau de Plinko"
          data-active={isDropping}
        >
          <div className="pl-launcher" aria-hidden="true">
            <i className="marble" />
          </div>
          <div className="pl-frame">
            <canvas
              ref={canvasRef}
              width={W}
              height={H}
              role="img"
              aria-label="Plateau à 12 cases. Le résultat est annoncé après chaque lancer."
            />
          </div>
        </section>
        <aside className="pl-panel">
          <div className="pl-info" role="status">
            <h2>{status}</h2>
            <p>
              {highlight === null
                ? "5 cases gagnantes sur 12"
                : "Bille arrivée dans la case " + (highlight + 1)}
            </p>
          </div>
          <motion.button
            type="button"
            onClick={handleDrop}
            disabled={isDropping}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            className="cta"
          >
            <i className="marble" />
            {isDropping ? "Bille en jeu…" : "Lâcher la bille"}
          </motion.button>
          <div className="pl-prizes">
            <h2>Les lots à gagner</h2>
            {Object.entries(visiblePrizes).map(([id, p]) => (
              <div key={id}>
                <span aria-hidden="true">{p.emoji}</span>
                <div>
                  <strong>{p.label}</strong>
                  <small>
                    Case{PRIZES.filter((x) => x === id).length > 1 ? "s" : ""}{" "}
                    {PRIZES.flatMap((x, i) => (x === id ? [i + 1] : [])).join(
                      " et ",
                    )}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </Stage>
  );
}
