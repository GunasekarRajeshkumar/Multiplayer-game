import './PlayerHand.css'

interface Card {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades'
  rank: string
  value: number
}

interface PlayerHandProps {
  cards: Card[]
}

const PlayerHand = ({ cards }: PlayerHandProps) => {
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

  if (cards.length === 0) {
    return (
      <div className="player-hand">
        <p>Waiting for cards...</p>
      </div>
    )
  }

  return (
    <div className="player-hand">
      <h3>Your Cards</h3>
      <div className="hand-cards">
        {cards.map((card, index) => (
          <div
            key={index}
            className={`hand-card ${getSuitColor(card.suit)}`}
            style={{ '--index': index } as React.CSSProperties}
          >
            <div className="card-rank">{card.rank}</div>
            <div className="card-suit">{getSuitSymbol(card.suit)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PlayerHand

