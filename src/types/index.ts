// Global Types
export interface User {
  id: string;
  name: string;
  avatar: string;
  score?: number;
}

export interface Room {
  roomId: string;
  players: User[];
  status: "waiting" | "playing";
  gameType?: "pictionary" | "battleship" | "cards";
  maxPlayers?: number;
}

export interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  message: string;
  timestamp: number;
  type: "user" | "system";
}

// Pictionary Types
export interface Stroke {
  x: number;
  y: number;
  color: string;
  size: number;
  type: "start" | "move" | "end";
}

export interface GuessPayload {
  userId: string;
  guess: string;
  roomId: string;
}

export interface PictionaryGameState {
  currentDrawer: string | null;
  currentWord: string | null;
  round: number;
  timer: number;
  scores: Record<string, number>;
  guesses: Array<{ userId: string; guess: string; correct: boolean }>;
}

// Battleship Types
export interface Ship {
  id: string;
  type: "carrier" | "battleship" | "cruiser" | "submarine" | "destroyer";
  positions: Array<{ row: number; col: number }>;
  size: number;
  orientation: "horizontal" | "vertical";
  sunk: boolean;
}

export interface AttackResult {
  row: number;
  col: number;
  hit: boolean;
  shipSunk?: string;
  gameOver?: boolean;
}

export interface BattleshipGameState {
  myShips: Ship[];
  enemyShips: Ship[];
  myAttacks: Array<{ row: number; col: number; hit: boolean }>;
  enemyAttacks: Array<{ row: number; col: number; hit: boolean }>;
  currentTurn: string | null;
  gameStatus: "placing" | "playing" | "finished";
  winner: string | null;
}

// Card Game Types
export interface Card {
  suit: "hearts" | "diamonds" | "clubs" | "spades";
  rank: string;
  value: number;
}

export interface PlayerHand {
  playerId: string;
  cards: Card[];
  chips: number;
  bet: number;
  status: "active" | "folded" | "all-in";
}

export interface BetAction {
  playerId: string;
  amount: number;
  action: "call" | "raise" | "fold" | "check";
}

export interface CardGameState {
  players: PlayerHand[];
  pot: number;
  currentPlayer: string | null;
  round: "pre-flop" | "flop" | "turn" | "river" | "showdown";
  communityCards: Card[];
  timer: number;
  gameStatus: "waiting" | "playing" | "finished";
  winner: string | null;
}

