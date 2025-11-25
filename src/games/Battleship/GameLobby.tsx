import { useState, useEffect } from 'react'
import './GameLobby.css'

interface GameLobbyProps {
  roomId: string
  onOpponentJoined: () => void
  aiMode: boolean
  onAiModeChange: (mode: boolean) => void
  aiDifficulty: 'easy' | 'medium' | 'hard'
  onAiDifficultyChange: (difficulty: 'easy' | 'medium' | 'hard') => void
}

const GameLobby = ({ roomId, onOpponentJoined, aiMode, onAiModeChange, aiDifficulty, onAiDifficultyChange }: GameLobbyProps) => {
  const [players, setPlayers] = useState<string[]>(['You'])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (aiMode) {
      // Immediately start with AI
      setPlayers(['You', 'AI Opponent'])
      onOpponentJoined()
    } else {
      // Simulate opponent joining after 2 seconds
      const timer = setTimeout(() => {
        setPlayers(prev => [...prev, 'Opponent'])
        onOpponentJoined()
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [aiMode, onOpponentJoined])

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="game-lobby">
      <div className="lobby-card">
        <h2>🚢 Battleship Lobby</h2>
        <div className="room-info">
          <p>Room ID:</p>
          <div className="room-id-display">
            <code>{roomId}</code>
            <button onClick={copyRoomId} className="copy-btn">
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
        </div>
        <div className="mode-selector">
          <h3>Game Mode</h3>
          <div className="mode-options">
            <button
              className={`mode-btn ${!aiMode ? 'active' : ''}`}
              onClick={() => onAiModeChange(false)}
            >
              👥 Multiplayer
            </button>
            <button
              className={`mode-btn ${aiMode ? 'active' : ''}`}
              onClick={() => onAiModeChange(true)}
            >
              🤖 AI Opponent
            </button>
          </div>
          {aiMode && (
            <div className="difficulty-selector">
              <label>AI Difficulty:</label>
              <select
                value={aiDifficulty}
                onChange={(e) => onAiDifficultyChange(e.target.value as 'easy' | 'medium' | 'hard')}
                className="difficulty-select"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          )}
        </div>
        <div className="players-waiting">
          <h3>Players ({players.length}/2)</h3>
          <div className="player-list">
            {players.map((player, index) => (
              <div key={index} className="player-badge">
                {player}
              </div>
            ))}
          </div>
          {!aiMode && players.length < 2 && (
            <p className="waiting-text">Waiting for opponent...</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default GameLobby

