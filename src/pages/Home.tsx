import { Link } from "react-router-dom";
import { Crown, Gamepad2 } from "lucide-react";
import { CasinoNav, CasinoFooter, Sky } from "../components/CasinoLayout";
import { Chest, chestStyle, Glint, Sprite } from "../components/Art";

export default function Home() {
  return (
    <div className="arcade home">
      <Sky />
      <CasinoNav />
      <main>
        <div className="hero-copy">
          <div className="kicker">
            <span /> Bowling de Gramont <span />
          </div>
          <h1>
            Les jeux
            <br />
            de <em>Carlos</em>
          </h1>
          <p>
            Un tour de rouleaux, une bille qui rebondit ou un coffre à ouvrir…
            Choisissez votre univers !
          </p>
          <div className="actions">
            <Link className="cta" to="/jeux/enfants">
              <Gamepad2 /> Jeux enfants
            </Link>
            <Link className="cta alt" to="/jeux/adultes">
              <Crown /> Jeux adultes
            </Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="rays" />
          <div className="orbit" />
          <div className="hero-chest" style={chestStyle(2)}>
            <Chest number="?" />
          </div>
          <div className="hero-ball">
            <Sprite kind="boule" />
          </div>
          <div className="hero-pin">
            <Sprite kind="quille" />
          </div>
          <div className="hero-coin">
            <Sprite kind="coin" />
          </div>
          <div className="hero-coin second">
            <Sprite kind="coin" />
          </div>
          <div className="hero-bolt">
            <Sprite kind="strike" />
          </div>
          <Glint />
          <Glint />
          <Glint />
        </div>
      </main>
      <CasinoFooter />
    </div>
  );
}
