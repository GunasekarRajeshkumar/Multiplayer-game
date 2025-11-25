import './WordDisplay.css'

interface WordDisplayProps {
  word: string
  isDrawing: boolean
}

const WordDisplay = ({ word, isDrawing }: WordDisplayProps) => {
  return (
    <div className="word-display">
      {isDrawing ? (
        <>
          <h3>Draw this word:</h3>
          <div className="word">{word || 'Waiting...'}</div>
        </>
      ) : (
        <>
          <h3>Guess the word!</h3>
          <div className="word-placeholder">
            {word ? '?' : 'Waiting for word...'}
          </div>
        </>
      )}
    </div>
  )
}

export default WordDisplay

