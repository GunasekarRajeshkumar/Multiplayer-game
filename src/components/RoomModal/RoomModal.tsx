import React, { useState } from "react";
import { useSocket } from "../../context/SocketContext";
import { useUser } from "../../context/UserContext";
import { generateRoomId } from "../../utils/helpers";
import { SOCKET_EVENTS } from "../../utils/socket-events";
import "./RoomModal.css";

interface RoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoinRoom: (roomId: string) => void;
  gameType: "pictionary" | "battleship" | "cards";
  onPlayWithComputer?: () => void;
}

const RoomModal: React.FC<RoomModalProps> = ({
  isOpen,
  onClose,
  onJoinRoom,
  gameType,
  onPlayWithComputer,
}) => {
  const [roomId, setRoomId] = useState("");
  const [mode, setMode] = useState<"create" | "join" | "matchmaking">("create");
  const { socket } = useSocket();
  const { user } = useUser();

  if (!isOpen) return null;

  const handleCreateRoom = () => {
    if (!user || !socket) return;
    const newRoomId = generateRoomId();
    socket.emit(SOCKET_EVENTS.ROOM_CREATE, {
      roomId: newRoomId,
      gameType,
      userId: user.id,
    });
    onJoinRoom(newRoomId);
    onClose();
  };

  const handleJoinRoom = () => {
    if (!roomId.trim() || !user || !socket) return;
    socket.emit(SOCKET_EVENTS.ROOM_JOIN, {
      roomId: roomId.trim().toUpperCase(),
      userId: user.id,
    });
    onJoinRoom(roomId.trim().toUpperCase());
    onClose();
  };

  const handleMatchmaking = () => {
    if (!user || !socket) return;
    socket.emit("matchmaking:join", { gameType, userId: user.id });
    // Matchmaking will emit room:joined when matched
    socket.once(SOCKET_EVENTS.ROOM_JOINED, (data: { roomId: string }) => {
      onJoinRoom(data.roomId);
      onClose();
    });
  };

  return (
    <div className="room-modal-overlay" onClick={onClose}>
      <div className="room-modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>
          ×
        </button>

        <h2 className="modal-title">Join Game</h2>

        <div className="modal-tabs">
          <button
            className={`tab ${mode === "create" ? "active" : ""}`}
            onClick={() => setMode("create")}
          >
            Create Room
          </button>
          <button
            className={`tab ${mode === "join" ? "active" : ""}`}
            onClick={() => setMode("join")}
          >
            Join Room
          </button>
          <button
            className={`tab ${mode === "matchmaking" ? "active" : ""}`}
            onClick={() => setMode("matchmaking")}
          >
            Matchmaking
          </button>
        </div>

        <div className="modal-content">
          {mode === "create" && (
            <div className="mode-content">
              <p>Create a new room and share the room ID with friends.</p>
              <button className="primary-button" onClick={handleCreateRoom}>
                Create Room
              </button>
            </div>
          )}

          {mode === "join" && (
            <div className="mode-content">
              <p>Enter a room ID to join an existing game.</p>
              <input
                type="text"
                className="room-input"
                placeholder="Enter Room ID"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                maxLength={6}
              />
              <button
                className="primary-button"
                onClick={handleJoinRoom}
                disabled={!roomId.trim()}
              >
                Join Room
              </button>
            </div>
          )}

          {mode === "matchmaking" && (
            <div className="mode-content">
              <p>Find a random opponent to play with.</p>
              <button className="primary-button" onClick={handleMatchmaking}>
                Find Match
              </button>
            </div>
          )}
        </div>

        {onPlayWithComputer && (
          <div className="modal-footer">
            <button className="secondary-button" onClick={onPlayWithComputer}>
              Play with Computer
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomModal;

