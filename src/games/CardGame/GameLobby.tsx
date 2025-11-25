import { useState } from 'react'
import './GameLobby.css'

interface GameLobbyProps {
  roomId: string
  gameMode: 'teen-patti' | 'poker' | 'rummy'
  onModeChange: (mode: 'teen-patti' | 'poker' | 'rummy') => void
  onStartGame: () => void
  playerCount: number
  aiMode: boolean
  onAiModeChange: (mode: boolean) => void
  aiDifficulty: 'easy' | 'medium' | 'hard'
  onAiDifficultyChange: (difficulty: 'easy' | 'medium' | 'hard') => void
}

const GameLobby = ({ roomId, gameMode, onModeChange, onStartGame, playerCount, aiMode, onAiModeChange, aiDifficulty, onAiDifficultyChange }: GameLobbyProps) => {
  const [copied, setCopied] = useState(false)

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const gameModes = [
    { id: 'teen-patti' as const, name: 'Teen Patti', icon: '🎴', description: 'Indian 3-card game' },
    { id: 'poker' as const, name: 'Texas Hold\'em', icon: '🃏', description: 'Classic poker' },
    { id: 'rummy' as const, name: 'Rummy', icon: '🂮', description: '13-card rummy' }
  ]

  return (
    <div className="card-game-lobby">
      <div className="lobby-card">
        <h2>🃏 Card Game Lobby</h2>
        
        <div className="room-info">
          <p>Room ID:</p>
          <div className="room-id-display">
            <code>{roomId}</code>
            <button onClick={copyRoomId} className="copy-btn">
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="game-mode-selector">
          <h3>Select Game Mode</h3>
          <div className="mode-buttons">
            {gameModes.map(mode => (
              <button
                key={mode.id}
                className={`mode-btn ${gameMode === mode.id ? 'active' : ''}`}
                onClick={() => onModeChange(mode.id)}
              >
                <div className="mode-icon">{mode.icon}</div>
                <div className="mode-name">{mode.name}</div>
                <div className="mode-desc">{mode.description}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="opponent-selector">
          <h3>Opponent Type</h3>
          <div className="opponent-options">
            <button
              className={`opponent-btn ${!aiMode ? 'active' : ''}`}
              onClick={() => onAiModeChange(false)}
            >
              👥 Multiplayer
            </button>
            <button
              className={`opponent-btn ${aiMode ? 'active' : ''}`}
              onClick={() => onAiModeChange(true)}
            >
              🤖 AI Opponents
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
          <h3>Players ({aiMode ? 4 : playerCount}/4)</h3>
          <div className="player-list">
            {Array.from({ length: aiMode ? 4 : playerCount }, (_, i) => (
              <div key={i} className="player-badge">
                {i === 0 ? 'You' : aiMode ? `AI Player ${i}` : `Player ${i + 1}`}
              </div>
            ))}
          </div>
          {!aiMode && playerCount < 2 && (
            <p className="waiting-text">Waiting for more players...</p>
          )}
        </div>

        {(aiMode || playerCount >= 2) && (
          <button className="start-game-btn" onClick={onStartGame}>
            Start Game
          </button>
        )}
      </div>
    </div>
  )
}

export default GameLobby

