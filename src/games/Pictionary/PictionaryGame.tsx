import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar/Navbar";
import RoomModal from "../../components/RoomModal/RoomModal";
import ChatBox from "../../components/ChatBox/ChatBox";
import DrawingCanvas from "./DrawingCanvas";
import WordDisplay from "./WordDisplay";
import PlayerList from "./PlayerList";
import { useSocket } from "../../context/SocketContext";
import { useUser } from "../../context/UserContext";
import { SOCKET_EVENTS } from "../../utils/socket-events";
import { ChatMessage, PictionaryGameState, Stroke } from "../../types";
import "./PictionaryGame.css";

interface Player {
  id: string;
  name: string;
  score: number;
  isDrawing: boolean;
}

const PictionaryGame = () => {
  const navigate = useNavigate();
  const { socket } = useSocket();
  const { user } = useUser();
  const [players, setPlayers] = useState<Player[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentWord, setCurrentWord] = useState<string>("");
  const [isDrawing, setIsDrawing] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [roomId, setRoomId] = useState<string>("");
  const [gameStarted, setGameStarted] = useState(false);
  const [round, setRound] = useState(1);
  const [showRoomModal, setShowRoomModal] = useState(true);
  const [gameState, setGameState] = useState<PictionaryGameState | null>(null);

  const wordList = [
    "Elephant",
    "Pizza",
    "Rainbow",
    "Telescope",
    "Guitar",
    "Butterfly",
    "Castle",
    "Rocket",
    "Dinosaur",
    "Ocean",
    "Volcano",
    "Dragon",
    "Tornado",
    "Pyramid",
    "Spaceship",
    "Unicorn",
    "Wizard",
    "Treasure",
    "Lighthouse",
    "Kangaroo",
    "Jellyfish",
    "Waterfall",
    "Mountain",
    "Forest",
  ];

  useEffect(() => {
    if (!socket || !user) return;

    // Initialize player list with current user
    setPlayers([
      {
        id: user.id,
        name: user.name,
        score: 0,
        isDrawing: false,
      },
    ]);

    socket.on(
      SOCKET_EVENTS.ROOM_JOINED,
      (data: { roomId: string; players?: any[] }) => {
        setRoomId(data.roomId);
        if (data.players) {
          setPlayers(
            data.players.map((p: any) => ({
              id: p.id,
              name: p.name,
              score: p.score || 0,
              isDrawing: false,
            }))
          );
        }
      }
    );

    socket.on(SOCKET_EVENTS.ROOM_PLAYERS, (data: { players: any[] }) => {
      setPlayers(
        data.players.map((p: any) => ({
          id: p.id,
          name: p.name,
          score: p.score || 0,
          isDrawing: p.id === gameState?.currentDrawer,
        }))
      );
    });

    socket.on(SOCKET_EVENTS.CHAT_MESSAGE, (message: ChatMessage) => {
      setMessages((prev) => [...prev, message]);

      // Check if guess is correct
      if (
        message.type === "user" &&
        currentWord &&
        message.message.toLowerCase().trim() === currentWord.toLowerCase()
      ) {
        // Handle correct guess
        socket.emit(SOCKET_EVENTS.PICTIONARY_CORRECT, {
          roomId,
          userId: message.userId,
          guess: message.message,
        });
      }
    });

    socket.on(
      SOCKET_EVENTS.PICTIONARY_WORD_ASSIGNED,
      (data: { word: string; drawerId: string }) => {
        if (data.drawerId === user?.id) {
          setCurrentWord(data.word);
          setIsDrawing(true);
        } else {
          setCurrentWord("");
          setIsDrawing(false);
        }
      }
    );

    socket.on(
      SOCKET_EVENTS.PICTIONARY_CORRECT,
      (data: { userId: string; word: string }) => {
        setPlayers((prev) =>
          prev.map((p) =>
            p.id === data.userId ? { ...p, score: p.score + 10 } : p
          )
        );

        // Add system message
        const player = players.find((p) => p.id === data.userId);
        setMessages((prev) => [
          ...prev,
          {
            id: `sys_${Date.now()}`,
            userId: "system",
            userName: "System",
            message: `${player?.name || "Someone"} guessed correctly!`,
            timestamp: Date.now(),
            type: "system",
          },
        ]);

        setTimeout(() => {
          startNewRound();
        }, 2000);
      }
    );

    socket.on(SOCKET_EVENTS.PICTIONARY_NEXT_TURN, () => {
      startNewRound();
    });

    socket.on(SOCKET_EVENTS.GAME_START, () => {
      setGameStarted(true);
      startNewRound();
    });

    socket.on(SOCKET_EVENTS.GAME_STATE_UPDATE, (state: PictionaryGameState) => {
      setGameState(state);
      if (state.currentDrawer === user?.id) {
        setIsDrawing(true);
        if (state.currentWord) {
          setCurrentWord(state.currentWord);
        }
      } else {
        setIsDrawing(false);
        setCurrentWord("");
      }
    });

    return () => {
      socket.off(SOCKET_EVENTS.ROOM_JOINED);
      socket.off(SOCKET_EVENTS.ROOM_PLAYERS);
      socket.off(SOCKET_EVENTS.CHAT_MESSAGE);
      socket.off(SOCKET_EVENTS.PICTIONARY_WORD_ASSIGNED);
      socket.off(SOCKET_EVENTS.PICTIONARY_CORRECT);
      socket.off(SOCKET_EVENTS.PICTIONARY_NEXT_TURN);
      socket.off(SOCKET_EVENTS.GAME_START);
      socket.off(SOCKET_EVENTS.GAME_STATE_UPDATE);
    };
  }, [socket, user, roomId, currentWord, gameState, players]);

  useEffect(() => {
    if (gameStarted && timeLeft > 0 && isDrawing) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && isDrawing) {
      startNewRound();
    }
  }, [gameStarted, timeLeft, isDrawing]);

  const handleJoinRoom = (newRoomId: string) => {
    setRoomId(newRoomId);
    setShowRoomModal(false);
  };

  const handlePlayWithComputer = () => {
    setShowRoomModal(false);
    // Add AI players
    const aiPlayers: Player[] = [
      { id: "ai1", name: "AI Player 1", score: 0, isDrawing: false },
      { id: "ai2", name: "AI Player 2", score: 0, isDrawing: false },
    ];
    setPlayers((prev) => [...prev, ...aiPlayers]);
    startGame();
  };

  const startGame = () => {
    if (!socket || !user) return;
    setGameStarted(true);
    setTimeLeft(60);
    socket.emit(SOCKET_EVENTS.GAME_START, { roomId, gameType: "pictionary" });
    startNewRound();
  };

  const startNewRound = () => {
    if (!socket || !user || !gameStarted) return;

    const nextDrawer =
      players.length > 0 ? players[(round - 1) % players.length] : user;

    const word = wordList[Math.floor(Math.random() * wordList.length)];

    setRound((prev) => prev + 1);
    setTimeLeft(60);
    setIsDrawing(nextDrawer.id === user.id);

    if (nextDrawer.id === user.id) {
      setCurrentWord(word);
    } else {
      setCurrentWord("");
    }

    socket.emit(SOCKET_EVENTS.PICTIONARY_NEXT_TURN, {
      roomId,
      drawerId: nextDrawer.id,
      word: nextDrawer.id === user.id ? word : undefined,
    });
  };

  const handleDrawingUpdate = (stroke: Stroke) => {
    if (!socket || !isDrawing) return;
    socket.emit(SOCKET_EVENTS.PICTIONARY_STROKE, {
      roomId,
      stroke,
    });
  };

  const handleClearCanvas = () => {
    if (!socket || !isDrawing) return;
    socket.emit(SOCKET_EVENTS.PICTIONARY_CLEAR, { roomId });
  };

  return (
    <div className="pictionary-game">
      <Navbar />
      <RoomModal
        isOpen={showRoomModal}
        onClose={() => !roomId && navigate("/")}
        onJoinRoom={handleJoinRoom}
        gameType="pictionary"
        onPlayWithComputer={handlePlayWithComputer}
      />

      <div className="pictionary-header">
        <div className="game-info-bar">
          <div className="info-item">
            <span className="info-label">Room:</span>
            <span className="info-value">{roomId || "Not joined"}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Round:</span>
            <span className="info-value">{round}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Time:</span>
            <span className="info-value">{timeLeft}s</span>
          </div>
        </div>
      </div>

      <div className="pictionary-content">
        <div className="left-panel">
          <PlayerList players={players} />
          {!gameStarted && roomId && (
            <button className="start-button" onClick={startGame}>
              Start Game
            </button>
          )}
        </div>

        <div className="center-panel">
          <WordDisplay word={currentWord} isDrawing={isDrawing} />
          <DrawingCanvas
            isDrawing={isDrawing}
            onDrawingUpdate={handleDrawingUpdate}
            onClear={handleClearCanvas}
            disabled={!gameStarted}
          />
        </div>

        <div className="right-panel">
          <ChatBox roomId={roomId} messages={messages} />
        </div>
      </div>
    </div>
  );
};

export default PictionaryGame;
