import Navbar from "./Navbar/Navbar";
import GameCard from "./GameCard/GameCard";
import "./GameHub.css";

const GameHub = () => {
  const games = [
    {
      id: "pictionary",
      title: "Pictionary",
      description:
        "Draw and guess with friends in real-time. One player draws while others guess the word!",
      icon: "🎨",
      color: "#4A90E2",
      path: "/pictionary",
      players: "2-8 Players",
    },
    {
      id: "battleship",
      title: "Battleship",
      description:
        "Strategic naval warfare - place your ships and destroy your opponent's fleet!",
      icon: "🚢",
      color: "#0A2342",
      path: "/battleship",
      players: "2 Players",
    },
    {
      id: "cards",
      title: "Card Games",
      description:
        "Play Teen Patti, Poker, or Rummy with friends. Real-time betting and card dealing!",
      icon: "🃏",
      color: "#064E3B",
      path: "/cards",
      players: "3-6 Players",
    },
  ];

  return (
    <div className="game-hub">
      <Navbar />
      <div className="game-hub-content">
        <div className="game-hub-header">
          <h1>🎮 Multiplayer Game Hub</h1>
          <p>Choose a game to play with friends or AI</p>
        </div>

        <div className="games-grid">
          {games.map((game) => (
            <GameCard
              key={game.id}
              title={game.title}
              description={game.description}
              icon={game.icon}
              path={game.path}
              color={game.color}
              players={game.players}
            />
          ))}
        </div>

        <div className="hub-footer">
          <p>🎯 Play with friends or challenge AI opponents</p>
        </div>
      </div>
    </div>
  );
};

export default GameHub;
