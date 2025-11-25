import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { createMockSocket } from '../../utils/mockSocket'
import { createAIPlayer, aiMakeDecision, calculateAIBet } from '../../utils/aiPlayer'
import GameTable from './GameTable'
import PlayerHand from './PlayerHand'
import GameControls from './GameControls'
import GameLobby from './GameLobby'
import './CardGame.css'

type GameMode = 'teen-patti' | 'poker' | 'rummy'

interface Card {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades'
  rank: string
  value: number
}

interface Player {
  id: string
  name: string
  chips: number
  bet: number
  cards: Card[]
  isActive: boolean
  isFolded: boolean
}

const CardGame = () => {
  const navigate = useNavigate()
  const socketRef = useRef(createMockSocket())
  const [gameMode, setGameMode] = useState<GameMode>('teen-patti')
  const [phase, setPhase] = useState<'lobby' | 'waiting' | 'playing' | 'finished'>('lobby')
  const [players, setPlayers] = useState<Player[]>([
    { id: socketRef.current.getUserId(), name: 'You', chips: 1000, bet: 0, cards: [], isActive: true, isFolded: false }
  ])
  const [currentPlayer, setCurrentPlayer] = useState<string | null>(null)
  const [pot, setPot] = useState(0)
  const [roomId, setRoomId] = useState<string>('')
  const [yourCards, setYourCards] = useState<Card[]>([])
  const [communityCards] = useState<Card[]>([])
  const [gameRound] = useState(1)
  const [aiMode, setAiMode] = useState(false)
  const [aiDifficulty, setAiDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium')
  const aiPlayersRef = useRef<Player[]>([])

  useEffect(() => {
    const socket = socketRef.current

    socket.on('connect', () => {
      const newRoomId = `cards_${Math.random().toString(36).substr(2, 9)}`
      setRoomId(newRoomId)
      socket.emit('create-room', { roomId: newRoomId, gameType: 'cards' })
    })

    socket.on('room-created', ({ roomId }: { roomId: string }) => {
      setRoomId(roomId)
    })

    socket.on('user-joined', ({ userId }: { userId: string }) => {
      setPlayers(prev => {
        const newPlayers = [...prev, {
          id: userId,
          name: `Player ${prev.length + 1}`,
          chips: 1000,
          bet: 0,
          cards: [],
          isActive: true,
          isFolded: false
        }]
        if (newPlayers.length >= 2) {
          setPhase('waiting')
        }
        return newPlayers
      })
    })

    socket.on('game-update', (data: any) => {
      if (data.type === 'deal-cards') {
        setYourCards(data.cards)
        setPhase('playing')
        setCurrentPlayer(socket.getUserId())
      } else if (data.type === 'bet') {
        handleBet(data.userId, data.amount)
      } else if (data.type === 'fold') {
        handleFold(data.userId)
      } else if (data.type === 'turn') {
        setCurrentPlayer(data.currentPlayer)
      }
    })

    return () => {
      socket.disconnect()
    }
  }, [])

  const startGame = () => {
    let gamePlayers = [...players]
    
    if (aiMode && aiPlayersRef.current.length === 0) {
      // Add AI players
      const ai1 = createAIPlayer('AI Player 1', aiDifficulty)
      const ai2 = createAIPlayer('AI Player 2', aiDifficulty)
      const ai3 = createAIPlayer('AI Player 3', aiDifficulty)
      aiPlayersRef.current = [
        { id: ai1.id, name: ai1.name, chips: 1000, bet: 0, cards: [], isActive: true, isFolded: false },
        { id: ai2.id, name: ai2.name, chips: 1000, bet: 0, cards: [], isActive: true, isFolded: false },
        { id: ai3.id, name: ai3.name, chips: 1000, bet: 0, cards: [], isActive: true, isFolded: false }
      ]
      gamePlayers = [...players, ...aiPlayersRef.current]
      setPlayers(gamePlayers)
    }
    
    const deck = createDeck()
    const shuffled = shuffleDeck(deck)
    const dealtCards = dealCards(shuffled, gamePlayers.length)
    
    setYourCards(dealtCards[0])
    setPlayers(prev => prev.map((p, i) => ({
      ...p,
      cards: dealtCards[i] || [],
      bet: 10,
      chips: p.chips - 10
    })))
    
    setPot(gamePlayers.length * 10)
    setPhase('playing')
    setCurrentPlayer(socketRef.current.getUserId())
  }

  const createDeck = (): Card[] => {
    const suits: Card['suit'][] = ['hearts', 'diamonds', 'clubs', 'spades']
    const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
    const deck: Card[] = []

    suits.forEach(suit => {
      ranks.forEach((rank, index) => {
        deck.push({
          suit,
          rank,
          value: rank === 'A' ? 14 : index + 1
        })
      })
    })

    return deck
  }

  const shuffleDeck = (deck: Card[]): Card[] => {
    const shuffled = [...deck]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  const dealCards = (deck: Card[], playerCount: number): Card[][] => {
    const hands: Card[][] = []
    const cardsPerPlayer = gameMode === 'rummy' ? 13 : gameMode === 'poker' ? 2 : 3

    for (let i = 0; i < playerCount; i++) {
      hands.push([])
    }

    for (let i = 0; i < cardsPerPlayer; i++) {
      for (let j = 0; j < playerCount; j++) {
        if (deck.length > 0) {
          hands[j].push(deck.pop()!)
        }
      }
    }

    return hands
  }

  const handleBet = (userId: string, amount: number) => {
    setPlayers(prev => prev.map(p => {
      if (p.id === userId) {
        return { ...p, chips: p.chips - amount, bet: p.bet + amount }
      }
      return p
    }))
    setPot(prev => prev + amount)
  }

  const handleFold = (userId: string) => {
    setPlayers(prev => prev.map(p => {
      if (p.id === userId) {
        return { ...p, isFolded: true, isActive: false }
      }
      return p
    }))
  }

  const placeBet = (amount: number) => {
    if (currentPlayer !== socketRef.current.getUserId()) return
    
    const player = players.find(p => p.id === socketRef.current.getUserId())
    if (player && player.chips >= amount) {
      handleBet(socketRef.current.getUserId(), amount)
      socketRef.current.emit('game-action', {
        type: 'bet',
        roomId,
        amount
      })
      
      // Switch turn
      const nextPlayer = getNextPlayer()
      setCurrentPlayer(nextPlayer?.id || null)
      
      // If next player is AI, make AI decision
      if (aiMode && nextPlayer && aiPlayersRef.current.some(ai => ai.id === nextPlayer.id)) {
        setTimeout(() => {
          makeAIDecision(nextPlayer)
        }, 1500)
      }
    }
  }

  const getNextPlayer = (): Player | null => {
    const currentIndex = players.findIndex(p => p.id === currentPlayer)
    for (let i = 1; i < players.length; i++) {
      const nextIndex = (currentIndex + i) % players.length
      const nextPlayer = players[nextIndex]
      if (!nextPlayer.isFolded) {
        return nextPlayer
      }
    }
    return null
  }

  const makeAIDecision = (aiPlayer: Player) => {
    const decision = aiMakeDecision(aiDifficulty)
    
    if (decision === 'fold') {
      handleFold(aiPlayer.id)
      const nextPlayer = getNextPlayer()
      setCurrentPlayer(nextPlayer?.id || null)
      if (nextPlayer && aiPlayersRef.current.some(ai => ai.id === nextPlayer.id)) {
        setTimeout(() => makeAIDecision(nextPlayer), 1500)
      }
    } else {
      const betAmount = calculateAIBet(aiDifficulty, aiPlayer.chips, aiPlayer.bet)
      if (betAmount > 0 && betAmount <= aiPlayer.chips) {
        handleBet(aiPlayer.id, betAmount)
        const nextPlayer = getNextPlayer()
        setCurrentPlayer(nextPlayer?.id || null)
        if (nextPlayer && aiPlayersRef.current.some(ai => ai.id === nextPlayer.id)) {
          setTimeout(() => makeAIDecision(nextPlayer), 1500)
        }
      }
    }
  }

  const fold = () => {
    if (currentPlayer !== socketRef.current.getUserId()) return
    
    handleFold(socketRef.current.getUserId())
    socketRef.current.emit('game-action', {
      type: 'fold',
      roomId
    })
    
    const nextPlayer = players.find(p => p.id !== currentPlayer && !p.isFolded)
    setCurrentPlayer(nextPlayer?.id || null)
  }

  if (phase === 'lobby') {
    return (
      <GameLobby
        roomId={roomId}
        gameMode={gameMode}
        onModeChange={setGameMode}
        onStartGame={startGame}
        playerCount={players.length}
        aiMode={aiMode}
        onAiModeChange={setAiMode}
        aiDifficulty={aiDifficulty}
        onAiDifficultyChange={setAiDifficulty}
      />
    )
  }

  return (
    <div className="card-game">
      <div className="card-game-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Back to Hub
        </button>
        <h1>🃏 {gameMode === 'teen-patti' ? 'Teen Patti' : gameMode === 'poker' ? 'Poker' : 'Rummy'}</h1>
        <div className="game-info">
          <span>Room: {roomId}</span>
          <span>Pot: {pot} chips</span>
          <span>Round: {gameRound}</span>
        </div>
      </div>

      <div className="card-game-content">
        <GameTable
          players={players}
          currentPlayer={currentPlayer}
          pot={pot}
          communityCards={communityCards}
        />
        
        <div className="player-area">
          <PlayerHand cards={yourCards} />
          
          {phase === 'playing' && currentPlayer === socketRef.current.getUserId() && (
            <GameControls
              onBet={placeBet}
              onFold={fold}
              chips={players.find(p => p.id === socketRef.current.getUserId())?.chips || 0}
              currentBet={players.find(p => p.id === socketRef.current.getUserId())?.bet || 0}
            />
          )}
          
          {phase === 'playing' && currentPlayer !== socketRef.current.getUserId() && (
            <div className="waiting-turn">
              <p>Waiting for other players...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CardGame

