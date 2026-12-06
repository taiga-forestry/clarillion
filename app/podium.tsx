import type { PublicPlayer } from "../src/game/room-types.js";
import { Avatar } from "./avatar-picker.js";

export function Podium({ players }: { players: PublicPlayer[] }) {
  const topPlayers = players.slice(0, 3);
  const places = [
    { place: 2, player: topPlayers[1] },
    { place: 1, player: topPlayers[0] },
    { place: 3, player: topPlayers[2] },
  ];

  return (
    <section className="panel podium-panel" aria-labelledby="podium-title">
      <div className="section-heading">
        <div><p className="eyebrow">GAME COMPLETE</p><h2 id="podium-title">Podium</h2></div>
        <span className="count-badge">Top {topPlayers.length}</span>
      </div>
      <div className="podium" role="list" aria-label="Final player standings">
        {places.map(({ place, player }) => (
          <div className={`podium-column podium-place-${place}`} key={place} role="listitem">
            {player ? <div className="podium-profile"><span className="podium-medal">{place === 1 ? "★" : place}</span><Avatar avatarUrl={player.avatarUrl} name={player.name} size="large" /><strong>{player.name}</strong><small>{player.totalScore} pts</small></div> : <div className="podium-profile podium-empty" aria-hidden="true" />}
            <div className="podium-step"><span>{place}</span></div>
          </div>
        ))}
      </div>
    </section>
  );
}
