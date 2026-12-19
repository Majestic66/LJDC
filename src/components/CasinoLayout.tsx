import { useState, useEffect, type ReactNode, type CSSProperties } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Crown,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  Play,
  ExternalLink,
  Trophy,
  Gamepad2,
  Star,
} from "lucide-react";
import { Chest, chestStyle, Glint, Sprite } from "./Art";
import "../casino.css";

let sound = false;
let audio: AudioContext | undefined;
export function tone(notes: number[], duration = 0.115) {
  if (!sound || !window.AudioContext) return;
  try {
    const ctx = (audio ??= new AudioContext());
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    notes.forEach((freq, i) => {
      const start = ctx.currentTime + i * duration;
      const osc = ctx.createOscillator(),
        amp = ctx.createGain();
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(0, start);
      amp.gain.linearRampToValueAtTime(0.085, start + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, start + duration * 2);
      osc.connect(amp).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration * 2);
    });
  } catch {
    /* Silent play remains available when audio is unavailable. */
  }
}

export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <div className="horizon" />
      <div className="floor" />
      {Array.from({ length: 54 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37.31) % 100) + "%",
            top: ((i * i * 3.23) % 93) + "%",
            animationDelay: -i * 0.36 + "s",
            width: i % 7 === 0 ? 13 : 2 + (i % 3),
          }}
        >
          {i % 7 === 0 && <Glint />}
        </i>
      ))}
    </div>
  );
}
function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Les Jeux de Carlos – Accueil">
      <Crown size={30} fill="currentColor" />
      <b>LJDC</b>
    </Link>
  );
}
export function CasinoNav() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Some browsers return a Promise from scrollTo. React expects only a cleanup function or undefined.
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <header className="top">
      <Brand />
      <nav>
        <NavLink to="/">Accueil</NavLink>
        <NavLink to="/jeux/enfants">Enfants</NavLink>
        <NavLink to="/jeux/adultes">Adultes</NavLink>
      </nav>
      <span className="place">Bowling de Gramont</span>
    </header>
  );
}
export function CasinoFooter() {
  return (
    <footer className="footer">
      <span>© 2026 · Bowling de Gramont</span>
      <a
        href="https://rosevaldesign.com/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Créé par Roseval Design
      </a>
    </footer>
  );
}
export function Stage({
  adults,
  kind,
  title,
  hint,
  plays,
  wins,
  children,
}: {
  adults: boolean;
  kind: string;
  title: ReactNode;
  hint: string;
  plays: number;
  wins: number;
  children: ReactNode;
}) {
  const [enabled, setEnabled] = useState(sound);
  const [full, setFull] = useState(!!document.fullscreenElement);
  const [error, setError] = useState(false);
  useEffect(() => {
    window.scrollTo(0, 0);
    const changed = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);
  async function toggleFull() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setError(true);
    }
  }
  return (
    <div className={"arcade stage " + kind}>
      <Sky />
      <nav className="top">
        <Link className="back" to={adults ? "/jeux/adultes" : "/jeux/enfants"}>
          <ArrowLeft size={18} /> <span>Les jeux</span>
        </Link>
        <Brand />
        <div className="tools">
          {window.AudioContext && (
            <button
              aria-label="Effets sonores"
              title={enabled ? "Couper le son" : "Activer le son"}
              aria-pressed={enabled}
              onClick={() => {
                sound = !enabled;
                setEnabled(sound);
                tone([523, 784]);
              }}
            >
              {enabled ? <Volume2 /> : <VolumeX />}
            </button>
          )}
          {document.fullscreenEnabled && !error && (
            <button
              onClick={toggleFull}
              aria-label={full ? "Quitter le plein écran" : "Plein écran"}
              title="Plein écran"
            >
              {full ? <Minimize /> : <Maximize />}
            </button>
          )}
        </div>
      </nav>
      <main>
        <header className="game-title">
          <span className="meter">
            <Gamepad2 />
            <span>
              {kind === "plinko"
                ? "Lancers"
                : kind === "boxes"
                  ? "Ouvertes"
                  : "Parties"}
              <b>{plays}</b>
            </span>
          </span>
          <div>
            <h1>{title}</h1>
            <p>{hint}</p>
          </div>
          <span className="meter">
            <Trophy />
            <span>
              {kind === "boxes" ? "Lots gagnés" : "Victoires"}
              <b>{wins}</b>
            </span>
          </span>
        </header>
        {children}
      </main>
    </div>
  );
}

type Game = {
  id: number;
  title: string;
  description: string;
  image: string;
  link: string;
};
export function GameCard({ game, index }: { game: Game; index: number }) {
  const type = game.link.includes("bowling-slots")
    ? "slots"
    : game.link.includes("plinko")
      ? "plinko"
      : game.link.includes("boites-carlos")
        ? "boxes"
        : "scratch";
  const descriptions = {
    slots: "Alignez trois symboles identiques sur la ligne centrale.",
    plinko: "Lâchez la bille et suivez ses rebonds jusqu’à l’une des 12 cases.",
    boxes: "15 coffres, 5 surprises. Quel numéro allez-vous choisir ?",
    scratch: "Grattez votre ticket pour découvrir votre lot.",
  };
  const titles = {
    slots: "Bowling Slots",
    plinko: "Plinko",
    boxes: "Les Boîtes de Carlos",
    scratch: "Ticket à gratter",
  };
  const external = !game.link.startsWith("/");
  const content = (
    <>
      <div className="poster" aria-hidden="true">
        {type === "boxes" ? (
          <div style={chestStyle(2)}>
            <Chest number="?" />
          </div>
        ) : type === "slots" ? (
          <div className="minireels">
            <Sprite kind="boule" />
            <Sprite kind="quille" />
            <Sprite kind="strike" />
          </div>
        ) : type === "plinko" ? (
          <div className="minipl">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        ) : (
          <div className="ticket">
            <Star fill="currentColor" />
            <Star fill="currentColor" />
            <Star fill="currentColor" />
          </div>
        )}
        <Glint />
        <Glint />
      </div>
      <div className="summary">
        <h2>{titles[type]}</h2>
        <p>{descriptions[type]}</p>
        <span className="cta">
          {external ? (
            <ExternalLink size={18} />
          ) : (
            <Play size={17} fill="currentColor" />
          )}{" "}
          Jouer
        </span>
      </div>
    </>
  );
  return (
    <article
      className={"game-card " + type}
      style={{ "--i": index } as CSSProperties}
    >
      {external ? (
        <a
          href={game.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Ticket à gratter – ouvrir dans un nouvel onglet"
        >
          {content}
        </a>
      ) : (
        <Link to={game.link}>{content}</Link>
      )}
    </article>
  );
}
