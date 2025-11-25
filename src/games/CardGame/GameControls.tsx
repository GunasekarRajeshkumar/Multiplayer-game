import { useState } from 'react'
import './GameControls.css'

interface GameControlsProps {
  onBet: (amount: number) => void
  onFold: () => void
  chips: number
  currentBet: number
}

const GameControls = ({ onBet, onFold, chips, currentBet }: GameControlsProps) => {
  const [betAmount, setBetAmount] = useState(10)

  const quickBetAmounts = [10, 25, 50, 100]

  const handleBet = () => {
    if (betAmount > 0 && betAmount <= chips) {
      onBet(betAmount)
      setBetAmount(10)
    }
  }

  return (
    <div className="game-controls">
      <div className="controls-section">
        <h4>Place Bet</h4>
        <div className="bet-input-group">
          <input
            type="number"
            min="1"
            max={chips}
            value={betAmount}
            onChange={(e) => setBetAmount(Math.min(Number(e.target.value), chips))}
            className="bet-input"
          />
          <button
            onClick={handleBet}
            className="bet-button"
            disabled={betAmount > chips || betAmount < 1}
          >
            Bet {betAmount}
          </button>
        </div>
        <div className="quick-bets">
          {quickBetAmounts.map(amount => (
            <button
              key={amount}
              className="quick-bet-btn"
              onClick={() => setBetAmount(Math.min(amount, chips))}
              disabled={amount > chips}
            >
              {amount}
            </button>
          ))}
          <button
            className="quick-bet-btn all-in"
            onClick={() => setBetAmount(chips)}
            disabled={chips === 0}
          >
            All In
          </button>
        </div>
      </div>

      <div className="controls-section">
        <button className="fold-button" onClick={onFold}>
          Fold
        </button>
      </div>

      <div className="player-stats">
        <div className="stat-item">
          <span>Your Chips:</span>
          <strong>{chips}</strong>
        </div>
        <div className="stat-item">
          <span>Current Bet:</span>
          <strong>{currentBet}</strong>
        </div>
      </div>
    </div>
  )
}

export default GameControls

