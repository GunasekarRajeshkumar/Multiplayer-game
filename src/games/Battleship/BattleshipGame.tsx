import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { createMockSocket } from '../../utils/mockSocket'
import { aiMakeShot } from '../../utils/aiPlayer'
import GameLobby from './GameLobby'
import GameBoard from './GameBoard'
import './BattleshipGame.css'

interface Ship {
  id: string
  name: string
  size: number
  positions: { row: number; col: number }[]
  hits: number
  sunk: boolean
}

interface GameState {
  phase: 'lobby' | 'setup' | 'playing' | 'finished'
  currentPlayer: string | null
  winner: string | null
  playerBoard: (string | null)[][]
  opponentBoard: (string | null)[][]
  ships: Ship[]
  opponentShips: Ship[]
}

const SHIP_TYPES: Ship[] = [
  { id: 'carrier', name: 'Carrier', size: 5, positions: [], hits: 0, sunk: false },
  { id: 'battleship', name: 'Battleship', size: 4, positions: [], hits: 0, sunk: false },
  { id: 'cruiser', name: 'Cruiser', size: 3, positions: [], hits: 0, sunk: false },
  { id: 'submarine', name: 'Submarine', size: 3, positions: [], hits: 0, sunk: false },
  { id: 'destroyer', name: 'Destroyer', size: 2, positions: [], hits: 0, sunk: false }
]

const BattleshipGame = () => {
  const navigate = useNavigate()
  const socketRef = useRef(createMockSocket())
  const [gameState, setGameState] = useState<GameState>({
    phase: 'lobby',
    currentPlayer: null,
    winner: null,
    playerBoard: Array(10).fill(null).map(() => Array(10).fill(null)),
    opponentBoard: Array(10).fill(null).map(() => Array(10).fill(null)),
    ships: [],
    opponentShips: []
  })
  const [roomId, setRoomId] = useState<string>('')
  const [opponent, setOpponent] = useState<string | null>(null)
  const [selectedShip, setSelectedShip] = useState<Ship | null>(null)
  const [shipOrientation, setShipOrientation] = useState<'horizontal' | 'vertical'>('horizontal')
  const [aiMode, setAiMode] = useState(false)
  const [aiDifficulty, setAiDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium')
  const aiShotsRef = useRef<{ row: number; col: number }[]>([])

  useEffect(() => {
    const socket = socketRef.current

    socket.on('connect', () => {
      const newRoomId = `battleship_${Math.random().toString(36).substr(2, 9)}`
      setRoomId(newRoomId)
      socket.emit('create-room', { roomId: newRoomId, gameType: 'battleship' })
    })

    socket.on('room-created', ({ roomId }: { roomId: string }) => {
      setRoomId(roomId)
    })

    socket.on('user-joined', ({ userId }: { userId: string }) => {
      setOpponent(userId)
      setGameState(prev => ({ ...prev, phase: 'setup' }))
    })

    socket.on('game-update', (data: any) => {
      if (data.type === 'shot') {
        handleOpponentShot(data.row, data.col)
      } else if (data.type === 'ships-placed') {
        checkBothReady()
      } else if (data.type === 'turn-switch') {
        setGameState(prev => ({ ...prev, currentPlayer: data.currentPlayer }))
      }
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  const handleOpponentShot = (row: number, col: number) => {
    setGameState(prev => {
      const newBoard = prev.playerBoard.map(r => [...r])
      const cell = newBoard[row][col]
      
      if (cell === 'ship') {
        newBoard[row][col] = 'hit'
        // Update ship hits
        const updatedShips = prev.ships.map(ship => {
          const isHit = ship.positions.some(p => p.row === row && p.col === col)
          if (isHit) {
            const newHits = ship.hits + 1
            return { ...ship, hits: newHits, sunk: newHits >= ship.size }
          }
          return ship
        })
        
        const allSunk = updatedShips.every(s => s.sunk)
        if (allSunk) {
          return { ...prev, playerBoard: newBoard, ships: updatedShips, phase: 'finished', winner: opponent || 'Opponent' }
        }
        
        return { ...prev, playerBoard: newBoard, ships: updatedShips }
      } else {
        newBoard[row][col] = 'miss'
        return { ...prev, playerBoard: newBoard, currentPlayer: socketRef.current.getUserId() }
      }
    })
  }

  const checkBothReady = () => {
    // In real implementation, check if both players placed ships
    setGameState(prev => ({ ...prev, phase: 'playing', currentPlayer: socketRef.current.getUserId() }))
  }

  const placeShip = (row: number, col: number) => {
    if (!selectedShip || gameState.phase !== 'setup') return

    const positions: { row: number; col: number }[] = []
    for (let i = 0; i < selectedShip.size; i++) {
      if (shipOrientation === 'horizontal') {
        positions.push({ row, col: col + i })
      } else {
        positions.push({ row: row + i, col })
      }
    }

    // Validate placement
    if (isValidPlacement(positions)) {
      setGameState(prev => {
        const newBoard = prev.playerBoard.map(r => [...r])
        positions.forEach(p => {
          newBoard[p.row][p.col] = 'ship'
        })
        const updatedShips = [...prev.ships, { ...selectedShip, positions }]
        return { ...prev, playerBoard: newBoard, ships: updatedShips }
      })

      // Remove placed ship from available
      setSelectedShip(null)
    }
  }

  const isValidPlacement = (positions: { row: number; col: number }[]): boolean => {
    return positions.every(p => {
      if (p.row < 0 || p.row >= 10 || p.col < 0 || p.col >= 10) return false
      if (gameState.playerBoard[p.row][p.col] !== null) return false
      return true
    })
  }

  const fireShot = (row: number, col: number) => {
    if (gameState.phase !== 'playing' || gameState.currentPlayer !== socketRef.current.getUserId()) return
    if (gameState.opponentBoard[row][col] !== null) return

    // Check if hit (in real game, this would check opponent's ships)
    // For now, simulate based on a pattern
    const hit = gameState.opponentShips.some(ship => 
      ship.positions.some(pos => pos.row === row && pos.col === col)
    ) || (row + col) % 3 === 0 // Simple pattern for demo

    setGameState(prev => {
      const newBoard = prev.opponentBoard.map(r => [...r])
      newBoard[row][col] = hit ? 'hit' : 'miss'
      
      // Update opponent ships if hit
      let updatedOpponentShips = prev.opponentShips
      if (hit) {
        updatedOpponentShips = prev.opponentShips.map(ship => {
          const isHit = ship.positions.some(pos => pos.row === row && pos.col === col)
          if (isHit) {
            const newHits = ship.hits + 1
            return { ...ship, hits: newHits, sunk: newHits >= ship.size }
          }
          return ship
        })
        
        const allSunk = updatedOpponentShips.every(s => s.sunk)
        if (allSunk) {
          return { ...prev, opponentBoard: newBoard, opponentShips: updatedOpponentShips, phase: 'finished', winner: socketRef.current.getUserId() }
        }
      }
      
      const nextPlayer = aiMode ? 'ai' : opponent
      return { ...prev, opponentBoard: newBoard, opponentShips: updatedOpponentShips, currentPlayer: nextPlayer }
    })

    socketRef.current.emit('game-action', {
      type: 'shot',
      roomId,
      row,
      col,
      hit
    })

    // AI turn after player shot
    if (aiMode && !hit) {
      setTimeout(() => {
        makeAIShot()
      }, 1500)
    } else if (aiMode && hit) {
      // Player gets another turn on hit
      setGameState(prev => ({ ...prev, currentPlayer: socketRef.current.getUserId() }))
    }
  }

  const makeAIShot = () => {
    const shot = aiMakeShot(aiDifficulty, gameState.playerBoard, aiShotsRef.current)
    aiShotsRef.current.push(shot)

    const cell = gameState.playerBoard[shot.row][shot.col]
    const hit = cell === 'ship'

    setGameState(prev => {
      const newBoard = prev.playerBoard.map(r => [...r])
      if (hit) {
        newBoard[shot.row][shot.col] = 'hit'
        // Check if all ships are sunk
        const updatedShips = prev.ships.map(ship => {
          const isHit = ship.positions.some(p => p.row === shot.row && p.col === shot.col)
          if (isHit) {
            const newHits = ship.hits + 1
            return { ...ship, hits: newHits, sunk: newHits >= ship.size }
          }
          return ship
        })
        const allSunk = updatedShips.every(s => s.sunk)
        if (allSunk) {
          return { ...prev, playerBoard: newBoard, ships: updatedShips, phase: 'finished', winner: 'AI' }
        }
        return { ...prev, playerBoard: newBoard, ships: updatedShips, currentPlayer: 'ai' }
      } else {
        newBoard[shot.row][shot.col] = 'miss'
        return { ...prev, playerBoard: newBoard, currentPlayer: socketRef.current.getUserId() }
      }
    })
  }

  const startGame = () => {
    if (gameState.ships.length === SHIP_TYPES.length) {
      socketRef.current.emit('game-action', {
        type: 'ships-placed',
        roomId
      })
      checkBothReady()
    }
  }

  if (gameState.phase === 'lobby') {
    return (
      <GameLobby
        roomId={roomId}
        onOpponentJoined={() => setGameState(prev => ({ ...prev, phase: 'setup' }))}
        aiMode={aiMode}
        onAiModeChange={setAiMode}
        aiDifficulty={aiDifficulty}
        onAiDifficultyChange={setAiDifficulty}
      />
    )
  }

  return (
    <div className="battleship-game">
      <div className="battleship-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Back to Hub
        </button>
        <h1>🚢 Battleship</h1>
        <div className="game-status">
          <span>Room: {roomId}</span>
          {gameState.phase === 'playing' && (
            <span className={gameState.currentPlayer === socketRef.current.getUserId() ? 'your-turn' : 'opponent-turn'}>
              {gameState.currentPlayer === socketRef.current.getUserId() ? 'Your Turn' : "Opponent's Turn"}
            </span>
          )}
        </div>
      </div>

      <div className="battleship-content">
        {gameState.phase === 'setup' && (
          <div className="setup-phase">
            <div className="ship-selector">
              <h3>Place Your Ships</h3>
              <div className="available-ships">
                {SHIP_TYPES.filter(ship => !gameState.ships.some(s => s.id === ship.id)).map(ship => (
                  <button
                    key={ship.id}
                    className={`ship-btn ${selectedShip?.id === ship.id ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedShip(ship)
                    }}
                  >
                    {ship.name} ({ship.size})
                  </button>
                ))}
              </div>
              {selectedShip && (
                <>
                  <button
                    className="orientation-btn"
                    onClick={() => setShipOrientation(prev => prev === 'horizontal' ? 'vertical' : 'horizontal')}
                  >
                    Orientation: {shipOrientation}
                  </button>
                  <p className="placement-hint">Click on the board to place {selectedShip.name}</p>
                </>
              )}
              {gameState.ships.length === SHIP_TYPES.length && (
                <button className="start-game-btn" onClick={startGame}>
                  Start Game
                </button>
              )}
            </div>
            <div className="setup-board">
              <h3>Your Board</h3>
              <GameBoard
                board={gameState.playerBoard}
                onCellClick={placeShip}
                showShips={true}
              />
            </div>
          </div>
        )}

        {gameState.phase === 'playing' && (
          <div className="game-boards">
            <div className="board-section">
              <h3>Your Board</h3>
              <GameBoard
                board={gameState.playerBoard}
                onCellClick={() => {}}
                showShips={true}
              />
            </div>
            <div className="board-section">
              <h3>Opponent Board</h3>
              <GameBoard
                board={gameState.opponentBoard}
                onCellClick={fireShot}
                showShips={false}
                disabled={gameState.currentPlayer !== socketRef.current.getUserId()}
              />
            </div>
          </div>
        )}

        {gameState.phase === 'finished' && (
          <div className="game-finished">
            <h2>{gameState.winner === socketRef.current.getUserId() ? '🎉 You Won!' : '😔 You Lost'}</h2>
            <button onClick={() => navigate('/')}>Back to Hub</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default BattleshipGame

