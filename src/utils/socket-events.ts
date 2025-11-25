// Socket Event Constants
export const SOCKET_EVENTS = {
  // Room Events
  ROOM_CREATE: "room:create",
  ROOM_JOIN: "room:join",
  ROOM_LEAVE: "room:leave",
  ROOM_PLAYERS: "room:players",
  ROOM_CREATED: "room:created",
  ROOM_JOINED: "room:joined",
  ROOM_LEFT: "room:left",
  ROOM_ERROR: "room:error",

  // Chat Events
  CHAT_MESSAGE: "chat:message",
  CHAT_TYPING: "typing",
  CHAT_TYPING_STOP: "typing:stop",

  // Game Events
  GAME_START: "game:start",
  GAME_STATE_UPDATE: "game:state:update",
  GAME_END: "game:end",

  // Pictionary Events
  PICTIONARY_STROKE: "pictionary:stroke",
  PICTIONARY_CLEAR: "pictionary:clear",
  PICTIONARY_GUESS: "pictionary:guess",
  PICTIONARY_CORRECT: "pictionary:correct",
  PICTIONARY_NEXT_TURN: "pictionary:next-turn",
  PICTIONARY_WORD_ASSIGNED: "pictionary:word-assigned",

  // Battleship Events
  BATTLESHIP_PLACE_SHIPS: "battleship:place-ships",
  BATTLESHIP_ATTACK: "battleship:attack",
  BATTLESHIP_HIT: "battleship:hit",
  BATTLESHIP_MISS: "battleship:miss",
  BATTLESHIP_SUNK: "battleship:sunk",
  BATTLESHIP_GAME_OVER: "battleship:game-over",
  BATTLESHIP_TURN_CHANGE: "battleship:turn-change",
  BATTLESHIP_READY: "battleship:ready",

  // Card Game Events
  CARDS_DEAL: "cards:deal",
  CARDS_BET: "cards:bet",
  CARDS_FOLD: "cards:fold",
  CARDS_TURN: "cards:turn",
  CARDS_POT_UPDATE: "cards:pot-update",
  CARDS_ROUND_END: "cards:round-end",
  CARDS_NEW_GAME: "cards:new-game",
  CARDS_ACTION: "cards:action",
} as const;

export type SocketEvent = typeof SOCKET_EVENTS[keyof typeof SOCKET_EVENTS];

