import { useState, useEffect, useRef, type CSSProperties } from "react";
import { useReducedMotion } from "motion/react";
import { useSearchParams } from "react-router-dom";
import { Gift, RefreshCw, Wind } from "lucide-react";
import WinOverlay from "../components/WinOverlay";
import { Chest, chestStyle, Glint } from "../components/Art";
import { Stage, tone } from "../components/CasinoLayout";
import { type PrizeId, rewards } from "../prizes";
import "./chests.css";

const pool: (PrizeId | null)[] = [
  "bonbons",
  "bonbons",
  "barbapapa",
  "barbapapa",
  "pochette",
  ...Array(10).fill(null),
];
function shuffle() {
  const a = [...pool];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function BoitesCarlos() {
  const [params] = useSearchParams();
  const adults = params.get("adulte") === "1";
  const prizes = rewards(adults);
  const reduced = useReducedMotion();
  const [boxes, setBoxes] = useState(shuffle);
  const [opened, setOpened] = useState<number[]>([]);
  const [opening, setOpening] = useState<number | null>(null);
  const [won, setWon] = useState<PrizeId | null>(null);
  const [round, setRound] = useState(0);
  const [message, setMessage] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const wins = opened.filter((i) => boxes[i]).length;
  const left = boxes.length - opened.length;
  function choose(i: number) {
    if (opening !== null || opened.includes(i) || won) return;
    const prize = boxes[i];
    setOpening(i);
    setMessage("");
    tone([330, 494, 660], 0.085);
    timer.current = window.setTimeout(
      () => {
        setOpened((prev) => [...prev, i]);
        setMessage(
          "Boîte " + (i + 1) + " · " + (prize ? prizes[prize].label : "Vide"),
        );
        if (prize) {
          timer.current = window.setTimeout(
            () => {
              setWon(prize);
              setOpening(null);
            },
            reduced ? 0 : 450,
          );
        } else {
          setOpening(null);
          tone([294, 220]);
        }
      },
      reduced ? 0 : 560,
    );
  }
  function reset() {
    clearTimeout(timer.current);
    setRound((r) => r + 1);
    setBoxes(shuffle());
    setOpening(null);
    setOpened([]);
    setWon(null);
    setMessage("");
    tone([392, 523, 659]);
  }
  return (
    <Stage
      kind="boxes"
      adults={adults}
      plays={opened.length}
      wins={wins}
      title={
        <>
          Les boîtes de <em>Carlos</em>
        </>
      }
      hint={
        left
          ? "Choisissez une boîte pour découvrir son contenu."
          : "Partie terminée !"
      }
    >
      {won && <WinOverlay show {...prizes[won]} onClose={() => setWon(null)} />}
      <section className="cache" aria-label="Les quinze boîtes de Carlos">
        <div className="chest-grid" key={round}>
          {boxes.map((prize, i) => {
            const open = opened.includes(i);
            const state = open ? "open" : opening === i ? "opening" : "closed";
            const meta = prize ? prizes[prize] : null;
            return (
              <button
                key={i}
                style={
                  {
                    ...chestStyle((i + Math.floor(i / 5)) % 5),
                    "--i": i,
                  } as CSSProperties
                }
                className="box"
                data-state={state}
                disabled={open || opening !== null}
                onClick={() => choose(i)}
                aria-label={
                  "Boîte " +
                  (i + 1) +
                  (open ? " · " + (meta?.label ?? "Vide") : "")
                }
              >
                <span className="pedestal" />
                <span className="figure">
                  <Chest number={i + 1} />
                  <span className="spark">
                    <Glint />
                  </span>
                  {state !== "closed" && <span className="burst" />}
                  {state === "opening" && !reduced && (
                    <span className="scatter" aria-hidden="true">
                      {Array.from({ length: 10 }, (_, k) => (
                        <i key={k} style={{ rotate: k * 36 + "deg" }}>
                          <Glint />
                        </i>
                      ))}
                    </span>
                  )}
                  {open && (
                    <span
                      className={"loot " + (meta ? "treasure" : "empty")}
                      aria-hidden="true"
                    >
                      {meta ? <b>{meta.emoji}</b> : <Wind />}
                      {meta?.short ?? "Vide"}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
        <div className="board-tools">
          <span>
            <Gift size={19} />
            {5 - wins} lot{wins === 4 ? "" : "s"} à trouver
          </span>
          <span className="announce" role="status">
            {message}
          </span>
          <button type="button" className="reset" onClick={reset}>
            <RefreshCw size={17} /> Nouvelle partie
          </button>
        </div>
      </section>
      <div className="payouts" aria-label="Lots en jeu">
        {Object.entries(prizes).map(([id, p]) => (
          <div key={id}>
            <span aria-hidden="true">{p.emoji}</span>
            <p>{p.label}</p>
            <b>×{pool.filter((x) => x === id).length}</b>
          </div>
        ))}
      </div>
    </Stage>
  );
}
