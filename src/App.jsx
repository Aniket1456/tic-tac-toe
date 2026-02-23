import { useEffect, useMemo, useState } from 'react'
import './App.css'

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function winnerOf(board) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a]
  }
  return null
}

function isFull(board) {
  return board.every(Boolean)
}

function bestMove(board, ai, human) {
  function minimax(state, player, depth) {
    const w = winnerOf(state)
    if (w === ai) return 10 - depth
    if (w === human) return depth - 10
    if (isFull(state)) return 0
    const nextPlayer = player === 'X' ? 'O' : 'X'
    let best = player === ai ? -Infinity : Infinity
    for (let i = 0; i < 9; i++) {
      if (state[i]) continue
      state[i] = player
      const score = minimax(state, nextPlayer, depth + 1)
      state[i] = null
      if (player === ai) {
        if (score > best) best = score
      } else {
        if (score < best) best = score
      }
    }
    return best
  }
  let move = null
  let bestScore = -Infinity
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue
    board[i] = ai
    const score = minimax(board, ai === 'X' ? 'O' : 'X', 0)
    board[i] = null
    if (score > bestScore) {
      bestScore = score
      move = i
    }
  }
  return move
}

function App() {
  const [player, setPlayer] = useState(null)
  const ai = useMemo(() => (player ? (player === 'X' ? 'O' : 'X') : null), [player])
  const [board, setBoard] = useState(Array(9).fill(null))
  const [turn, setTurn] = useState('X')

  const winner = winnerOf(board)
  const tie = !winner && isFull(board)
  const over = !!winner || tie
 
  useEffect(() => {
    if (!player || !ai) return
    if (over) return
    if (turn !== ai) return
    const i = bestMove([...board], ai, player)
    if (i !== null && i !== undefined) {
      const t = setTimeout(() => {
        setBoard(prev => {
          if (prev[i]) return prev
          const next = [...prev]
          next[i] = ai
          return next
        })
        setTurn(ai === 'X' ? 'O' : 'X')
      }, 0)
      return () => clearTimeout(t)
    }
  }, [player, ai, board, turn, over])

  function choose(p) {
    setPlayer(p)
    setBoard(Array(9).fill(null))
    setTurn('X')
  }

  function play(i) {
    if (!player) return
    if (over) return
    if (turn !== player) return
    setBoard(prev => {
      if (prev[i]) return prev
      const next = [...prev]
      next[i] = player
      return next
    })
    setTurn(player === 'X' ? 'O' : 'X')
  }

  function reset() {
    setBoard(Array(9).fill(null))
    setTurn('X')
  }

  function changeSide() {
    setPlayer(null)
    setBoard(Array(9).fill(null))
    setTurn('X')
  }

  return (
    <div className="app">
      <h1>Tic Tac Toe</h1>
      {!player ? (
        <div className="chooser">
          <p>X goes first. Choose your side:</p>
          <div className="actions">
            <button onClick={() => choose('X')}>Play as X</button>
            <button onClick={() => choose('O')}>Play as O</button>
          </div>
        </div>
      ) : (
        <>
          <div className="status">
            <div>You: {player} | Computer: {ai}</div>
            {!over ? <div>Turn: {turn}</div> : null}
            {winner ? (
              <div className="result">{winner === player ? 'You win' : 'Computer wins'}</div>
            ) : tie ? (
              <div className="result">Draw</div>
            ) : null}
          </div>
          <div className="board">
            {board.map((cell, i) => (
              <button
                key={i}
                className={`cell ${cell ? 'filled' : ''}`}
                onClick={() => play(i)}
                disabled={!!cell || over || turn !== player}
              >
                {cell || ''}
              </button>
            ))}
          </div>
          <div className="actions">
            <button onClick={reset}>Reset</button>
            <button onClick={changeSide}>Change side</button>
          </div>
        </>
      )}
    </div>
  )
}

export default App
