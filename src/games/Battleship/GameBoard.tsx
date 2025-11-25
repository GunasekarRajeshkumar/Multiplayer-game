import './GameBoard.css'

interface GameBoardProps {
  board: (string | null)[][]
  onCellClick: (row: number, col: number) => void
  showShips: boolean
  disabled?: boolean
}

const GameBoard = ({ board, onCellClick, showShips, disabled = false }: GameBoardProps) => {
  return (
    <div className={`game-board ${disabled ? 'disabled' : ''}`}>
      <div className="board-header">
        <div className="board-label"></div>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="board-label">{String.fromCharCode(65 + i)}</div>
        ))}
      </div>
      {board.map((row, rowIndex) => (
        <div key={rowIndex} className="board-row">
          <div className="board-label">{rowIndex + 1}</div>
          {row.map((cell, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={`board-cell ${cell || ''} ${showShips && cell === 'ship' ? 'ship-visible' : ''}`}
              onClick={() => !disabled && onCellClick(rowIndex, colIndex)}
            >
              {cell === 'hit' && '💥'}
              {cell === 'miss' && '○'}
              {showShips && cell === 'ship' && '🚢'}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export default GameBoard

