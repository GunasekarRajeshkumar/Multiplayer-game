import './PlayerList.css'

interface Player {
  id: string
  name: string
  score: number
  isDrawing: boolean
}

interface PlayerListProps {
  players: Player[]
}

const PlayerList = ({ players }: PlayerListProps) => {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score)

  return (
    <div className="player-list">
      <h3>👥 Players</h3>
      <div className="players">
        {sortedPlayers.map((player, index) => (
          <div
            key={player.id}
            className={`player-item ${player.isDrawing ? 'drawing' : ''} ${index === 0 ? 'leader' : ''}`}
          >
            <div className="player-rank">#{index + 1}</div>
            <div className="player-info">
              <div className="player-name">
                {player.name}
                {player.isDrawing && ' 🎨'}
              </div>
              <div className="player-score">{player.score} pts</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PlayerList

