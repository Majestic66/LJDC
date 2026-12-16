import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Play, Star } from "lucide-react";
import WinOverlay from "../components/WinOverlay";
import { Sprite } from "../components/Art";
import { Stage, tone } from "../components/CasinoLayout";
import { rewards } from "../prizes";
import "./slots.css";

type SymbolId = "boule" | "quille" | "strike";
const ALL: SymbolId[] = ["boule", "quille", "strike"];
function getResult(): SymbolId[] {
  if (Math.random() < 0.25) {
    const w = ALL[Math.floor(Math.random() * 3)];
    return [w, w, w];
  }
  let r: SymbolId[];
  do {
    r = [0, 1, 2].map(() => ALL[Math.floor(Math.random() * 3)]) as SymbolId[];
  } while (r[0] === r[1] && r[1] === r[2]);
  return r;
}

function Reel({
  symbol,
  target,
  running,
  index,
}: {
  symbol: SymbolId;
  target: SymbolId;
  running: boolean;
  index: number;
}) {
  // The initial and final three-symbol windows match the still reel exactly.
  const steps =
    12 + index * 6 + ((ALL.indexOf(target) - ALL.indexOf(symbol) + 3) % 3);
  const count = running ? steps + 3 : 3;
  return (
    <div
      className="reel"
      role="img"
      aria-label={
        "Rouleau " + (index + 1) + " · " + (running ? "en rotation" : symbol)
      }
    >
      <div
        className="strip"
        key={running ? "spin" : "rest"}
        data-running={running}
        style={{
          animationDuration: running ? 1100 + 660 * index + "ms" : undefined,
        }}
      >
        {Array.from({ length: count }, (_, j) => (
          <div className="tile" key={j}>
            <Sprite kind={ALL[(ALL.indexOf(symbol) + 2 + j) % 3]} />
          </div>
        ))}
      </div>
    </div>
  );
}
export default function BowlingSlots() {
  const [params] = useSearchParams();
  const adults = params.get("adulte") === "1";
  const gifts = rewards(adults);
  const prizes = {
    boule: gifts.bonbons,
    quille: gifts.barbapapa,
    strike: gifts.pochette,
  };
  const [reels, setReels] = useState(ALL);
  const [target, setTarget] = useState(ALL);
  const [stopped, setStopped] = useState(3);
  const [stats, setStats] = useState({ spins: 0, wins: 0 });
  const [showWin, setShowWin] = useState(false);
  const tids = useRef<number[]>([]);
  const spinning = stopped < 3;
  const winner =
    !spinning && reels.every((s) => s === reels[0]) ? reels[0] : null;
  useEffect(() => () => tids.current.forEach(clearTimeout), []);
  function spin() {
    if (spinning || showWin) return;
    const result = getResult();
    setTarget(result);
    setStopped(0);
    tone([330, 440, 523], 0.06);
    tids.current = [0, 1, 2].map((i) =>
      window.setTimeout(
        () => {
          setReels((prev) => prev.map((s, j) => (i === j ? result[i] : s)));
          setStopped(i + 1);
          tone([440 + i * 110], 0.09);
          if (i === 2) {
            const won = result.every((s) => s === result[0]);
            setStats((s) => ({
              spins: s.spins + 1,
              wins: s.wins + Number(won),
            }));
            if (won) setShowWin(true);
          }
        },
        1100 + i * 660,
      ),
    );
  }
  const status = spinning
    ? "Les rouleaux tournent…"
    : winner
      ? prizes[winner].label
      : stats.spins
        ? "Pas de combinaison cette fois"
        : "À vous de jouer !";
  return (
    <Stage
      kind="slots"
      adults={adults}
      plays={stats.spins}
      wins={stats.wins}
      title={
        <>
          Bowling <em>Slots</em>
        </>
      }
      hint="Alignez 3 symboles identiques sur la ligne centrale."
    >
      {winner && (
        <WinOverlay
          show={showWin}
          {...prizes[winner]}
          onClose={() => setShowWin(false)}
        />
      )}
      <section
        className="machine"
        data-spinning={spinning}
        data-won={!!winner}
        aria-label="Machine à trois rouleaux"
      >
        <div className="bulbs" aria-hidden="true">
          {Array.from({ length: 17 }, (_, i) => (
            <i key={i} style={{ animationDelay: -i * 0.18 + "s" }} />
          ))}
        </div>
        <div className="windows">
          {reels.map((s, i) => (
            <Reel
              key={i}
              symbol={s}
              target={target[i]}
              running={i >= stopped}
              index={i}
            />
          ))}
          <div className="line" aria-hidden="true" />
        </div>
        <div className="console">
          <p role="status">
            <Star fill="currentColor" />
            {status}
            <Star fill="currentColor" />
          </p>
          <button className="cta" onClick={spin} disabled={spinning}>
            <Play fill="currentColor" />
            {spinning ? "En cours…" : "Lancer"}
          </button>
        </div>
        <button
          className="lever"
          onClick={spin}
          disabled={spinning}
          aria-label="Tirer le levier"
        >
          <i />
        </button>
      </section>
      <section className="payouts" aria-label="Combinaisons gagnantes">
        {ALL.map((id) => (
          <div key={id}>
            <Sprite kind={id} />
            <b>×3</b>
            <p>{prizes[id].label}</p>
          </div>
        ))}
      </section>
      <p className="odds">Chance de victoire par partie · 25 %</p>
    </Stage>
  );
}
