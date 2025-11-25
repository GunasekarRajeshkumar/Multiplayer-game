import React from "react";
import { Link } from "react-router-dom";
import "./GameCard.css";

interface GameCardProps {
  title: string;
  description: string;
  icon: string;
  path: string;
  color: string;
  players: string;
}

const GameCard: React.FC<GameCardProps> = ({
  title,
  description,
  icon,
  path,
  color,
  players,
}) => {
  return (
    <Link to={path} className="game-card">
      <div className="game-card-content" style={{ borderColor: color }}>
        <div className="game-icon" style={{ color }}>
          {icon}
        </div>
        <h3 className="game-title">{title}</h3>
        <p className="game-description">{description}</p>
        <div className="game-meta">
          <span className="game-players">{players}</span>
        </div>
        <div className="game-card-overlay" style={{ background: color }}></div>
      </div>
    </Link>
  );
};

export default GameCard;

