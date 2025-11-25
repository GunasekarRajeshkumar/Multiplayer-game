// AI Player utilities for single-player mode

export interface AIPlayer {
  id: string
  name: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export const createAIPlayer = (name: string, difficulty: 'easy' | 'medium' | 'hard' = 'medium'): AIPlayer => {
  return {
    id: `ai_${Math.random().toString(36).substr(2, 9)}`,
    name,
    difficulty
  }
}

// AI decision making for card games
export const aiMakeDecision = (
  difficulty: 'easy' | 'medium' | 'hard'
): 'bet' | 'fold' | 'call' => {
  const random = Math.random()
  
  switch (difficulty) {
    case 'easy':
      // Easy AI folds more often
      if (random < 0.4) return 'fold'
      if (random < 0.7) return 'call'
      return 'bet'
    
    case 'medium':
      // Medium AI is more balanced
      if (random < 0.25) return 'fold'
      if (random < 0.6) return 'call'
      return 'bet'
    
    case 'hard':
      // Hard AI is more aggressive
      if (random < 0.15) return 'fold'
      if (random < 0.5) return 'call'
      return 'bet'
    
    default:
      return 'call'
  }
}

// AI bet amount calculation
export const calculateAIBet = (
  difficulty: 'easy' | 'medium' | 'hard',
  chips: number,
  currentBet: number
): number => {
  const baseBet = Math.max(currentBet, 10)
  const random = Math.random()
  
  switch (difficulty) {
    case 'easy':
      return Math.min(baseBet, Math.floor(chips * 0.1))
    
    case 'medium':
      return Math.min(baseBet * (1 + random), Math.floor(chips * 0.3))
    
    case 'hard':
      return Math.min(baseBet * (1.5 + random), Math.floor(chips * 0.5))
    
    default:
      return baseBet
  }
}

// AI guess for Pictionary
export const aiGuessWord = (
  difficulty: 'easy' | 'medium' | 'hard',
  wordList: string[],
  currentWord: string
): string | null => {
  const random = Math.random()
  
  // Hard AI has higher chance of guessing correctly
  if (difficulty === 'hard' && random < 0.3) {
    return currentWord
  } else if (difficulty === 'medium' && random < 0.15) {
    return currentWord
  } else if (difficulty === 'easy' && random < 0.05) {
    return currentWord
  }
  
  // Otherwise return a random word from the list
  return wordList[Math.floor(Math.random() * wordList.length)]
}

// AI shot for Battleship
export const aiMakeShot = (
  difficulty: 'easy' | 'medium' | 'hard',
  board: (string | null)[][],
  previousShots: { row: number; col: number }[]
): { row: number; col: number } => {
  // Filter out already shot positions
  const availablePositions: { row: number; col: number }[] = []
  
  for (let row = 0; row < board.length; row++) {
    for (let col = 0; col < board[row].length; col++) {
      const alreadyShot = previousShots.some(s => s.row === row && s.col === col)
      if (!alreadyShot) {
        availablePositions.push({ row, col })
      }
    }
  }
  
  if (availablePositions.length === 0) {
    return { row: 0, col: 0 }
  }
  
  // Easy: completely random
  if (difficulty === 'easy') {
    return availablePositions[Math.floor(Math.random() * availablePositions.length)]
  }
  
  // Medium: slightly smarter (target areas around hits)
  if (difficulty === 'medium') {
    const hits = previousShots.filter((shot) => {
      const cell = board[shot.row]?.[shot.col]
      return cell === 'hit'
    })
    
    if (hits.length > 0 && Math.random() < 0.6) {
      const lastHit = hits[hits.length - 1]
      const adjacent = [
        { row: lastHit.row - 1, col: lastHit.col },
        { row: lastHit.row + 1, col: lastHit.col },
        { row: lastHit.row, col: lastHit.col - 1 },
        { row: lastHit.row, col: lastHit.col + 1 }
      ].filter(pos => 
        pos.row >= 0 && pos.row < 10 && 
        pos.col >= 0 && pos.col < 10 &&
        !previousShots.some(s => s.row === pos.row && s.col === pos.col)
      )
      
      if (adjacent.length > 0) {
        return adjacent[Math.floor(Math.random() * adjacent.length)]
      }
    }
  }
  
  // Hard: strategic targeting
  if (difficulty === 'hard') {
    const hits = previousShots.filter((shot) => {
      const cell = board[shot.row]?.[shot.col]
      return cell === 'hit'
    })
    
    if (hits.length > 0 && Math.random() < 0.8) {
      const lastHit = hits[hits.length - 1]
      const adjacent = [
        { row: lastHit.row - 1, col: lastHit.col },
        { row: lastHit.row + 1, col: lastHit.col },
        { row: lastHit.row, col: lastHit.col - 1 },
        { row: lastHit.row, col: lastHit.col + 1 }
      ].filter(pos => 
        pos.row >= 0 && pos.row < 10 && 
        pos.col >= 0 && pos.col < 10 &&
        !previousShots.some(s => s.row === pos.row && s.col === pos.col)
      )
      
      if (adjacent.length > 0) {
        return adjacent[Math.floor(Math.random() * adjacent.length)]
      }
    }
    
    // Target center areas more
    const centerPositions = availablePositions.filter(pos => {
      const distFromCenter = Math.abs(pos.row - 5) + Math.abs(pos.col - 5)
      return distFromCenter < 4
    })
    
    if (centerPositions.length > 0 && Math.random() < 0.7) {
      return centerPositions[Math.floor(Math.random() * centerPositions.length)]
    }
  }
  
  return availablePositions[Math.floor(Math.random() * availablePositions.length)]
}

