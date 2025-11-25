import './GameTable.css'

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

interface GameTableProps {
  players: Player[]
  currentPlayer: string | null
  pot: number
  communityCards: Card[]
}

const GameTable = ({ players, currentPlayer, pot, communityCards }: GameTableProps) => {
  const getSuitSymbol = (suit: string) => {
    switch (suit) {
      case 'hearts': return '♥'
      case 'diamonds': return '♦'
      case 'clubs': return '♣'
      case 'spades': return '♠'
      default: return ''
    }
  }

  const getSuitColor = (suit: string) => {
    return suit === 'hearts' || suit === 'diamonds' ? 'red' : 'black'
  }

  return (
    <div className="game-table">
      <div className="table-center">
        <div className="pot-display">
          <div className="pot-label">Pot</div>
          <div className="pot-amount">{pot} chips</div>
        </div>
        
        {communityCards.length > 0 && (
          <div className="community-cards">
            {communityCards.map((card, index) => (
              <div
                key={index}
                className={`card ${getSuitColor(card.suit)}`}
              >
                <div className="card-rank">{card.rank}</div>
                <div className="card-suit">{getSuitSymbol(card.suit)}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="players-around-table">
        {players.map((player, index) => (
          <div
            key={player.id}
            className={`table-player ${currentPlayer === player.id ? 'active' : ''} ${player.isFolded ? 'folded' : ''}`}
            style={{
              '--player-index': index,
              '--total-players': players.length
            } as React.CSSProperties}
          >
            <div className="player-info">
              <div className="player-name">{player.name}</div>
              <div className="player-chips">{player.chips} chips</div>
              {player.bet > 0 && (
                <div className="player-bet">Bet: {player.bet}</div>
              )}
              {player.isFolded && (
                <div className="folded-badge">Folded</div>
              )}
            </div>
            <div className="player-cards">
              {player.cards.map((card, cardIndex) => (
                <div
                  key={cardIndex}
                  className={`card ${getSuitColor(card.suit)} ${player.name === 'You' ? 'face-up' : 'face-down'}`}
                >
                  {player.name === 'You' ? (
                    <>
                      <div className="card-rank">{card.rank}</div>
                      <div className="card-suit">{getSuitSymbol(card.suit)}</div>
                    </>
                  ) : (
                    <div className="card-back">🂠</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default GameTable

