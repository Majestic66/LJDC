import { useParams } from "react-router-dom";
import { gamesData } from "../data";
import {
  CasinoNav,
  CasinoFooter,
  GameCard,
  Sky,
} from "../components/CasinoLayout";

export default function Games() {
  const adults = useParams().category === "adultes";
  const games = adults ? gamesData.adultes : gamesData.enfants;
  return (
    <div className="arcade lobby">
      <Sky />
      <CasinoNav />
      <main>
        <div className="kicker">
          <span /> Les jeux de Carlos <span />
        </div>
        <h1>
          Jeux <em>{adults ? "adultes" : "enfants"}</em>
        </h1>
        <div className={"cards " + (adults ? "three" : "four")}>
          {games.map((game, index) => (
            <GameCard key={game.id} game={game} index={index} />
          ))}
        </div>
      </main>
      <CasinoFooter />
    </div>
  );
}
