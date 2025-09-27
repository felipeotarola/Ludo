'use client'

import { cn } from '@/lib/utils'
import type { GameState, Player } from '@/lib/types/database'

interface GameBoardProps {
  gameState: GameState
  players: Player[]
  currentPlayerId?: string
}

// Calculate position for each square on the circle
function getSquarePosition(index: number, total: number = 28) {
  const angle = (index / total) * 2 * Math.PI - Math.PI / 2 // Start at top
  const radius = 200 // Radius in pixels
  const centerX = 250 // Center X of the board
  const centerY = 250 // Center Y of the board
  
  return {
    x: centerX + radius * Math.cos(angle),
    y: centerY + radius * Math.sin(angle),
  }
}

export function GameBoard({ gameState, players, currentPlayerId }: GameBoardProps) {
  const boardSize = gameState?.boardSize || 28
  
  // Create array of squares
  const squares = Array.from({ length: boardSize }, (_, index) => {
    const position = getSquarePosition(index, boardSize)
    
    // Find all players on this square
    const playersOnSquare = players.filter(player => {
      const playerPos = gameState?.positions?.[player.user_id]
      return playerPos === index
    })
    
    // Find players at start (position -1)
    const playersAtStart = players.filter(player => {
      const playerPos = gameState?.positions?.[player.user_id]
      return playerPos === -1
    })
    
    return {
      index,
      position,
      players: playersOnSquare
    }
  })

  return (
    <div className="relative w-[500px] h-[500px] mx-auto">
      {/* Board background circle */}
      <div className="absolute inset-0 rounded-full border-4 border-gray-300 bg-gradient-to-br from-green-100 to-green-200">
        {/* Center area */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div className="w-32 h-32 rounded-full bg-white border-2 border-gray-400 flex items-center justify-center">
            <div className="text-center">
              <div className="text-lg font-bold text-gray-700">FIA</div>
              <div className="text-sm text-gray-500">MED KNUFF</div>
            </div>
          </div>
        </div>
      </div>

      {/* Game squares */}
      {squares.map((square) => (
        <div
          key={square.index}
          className={cn(
            "absolute w-8 h-8 rounded-full border-2 border-gray-600 bg-white flex items-center justify-center transform -translate-x-1/2 -translate-y-1/2 text-xs font-bold",
            square.index === 0 && "bg-yellow-200 border-yellow-600", // Start square
            square.index === Math.floor(boardSize * 0.25) && "bg-blue-200 border-blue-600",
            square.index === Math.floor(boardSize * 0.5) && "bg-red-200 border-red-600", 
            square.index === Math.floor(boardSize * 0.75) && "bg-green-200 border-green-600"
          )}
          style={{
            left: `${square.position.x}px`,
            top: `${square.position.y}px`,
          }}
        >
          <span className="text-gray-600">{square.index}</span>
          
          {/* Players on this square */}
          {square.players.map((player, playerIndex) => (
            <div
              key={player.id}
              className={cn(
                "absolute w-6 h-6 rounded-full border-2 transform -translate-x-1/2 -translate-y-1/2",
                `bg-${player.color}-500 border-${player.color}-700`,
                currentPlayerId === player.user_id && "ring-2 ring-yellow-400 ring-offset-1"
              )}
              style={{
                left: `${12 + (playerIndex * 8)}px`, // Offset multiple players
                top: `${12 + (playerIndex * 8)}px`,
                zIndex: 10 + playerIndex
              }}
              title={`${player.name} (${player.color})`}
            >
              <div className="w-full h-full rounded-full bg-white bg-opacity-30" />
            </div>
          ))}
        </div>
      ))}

      {/* Start area for players not yet on board */}
      <div className="absolute top-4 left-4 space-y-2">
        <div className="text-sm font-semibold text-gray-700 mb-2">Start</div>
        {players.filter(player => {
          const playerPos = gameState?.positions?.[player.user_id]
          return playerPos === -1
        }).map((player, index) => (
          <div
            key={player.id}
            className={cn(
              "w-8 h-8 rounded-full border-2 flex items-center justify-center",
              `bg-${player.color}-500 border-${player.color}-700`,
              currentPlayerId === player.user_id && "ring-2 ring-yellow-400 ring-offset-1"
            )}
            title={`${player.name} (${player.color}) - At Start`}
          >
            <div className="w-full h-full rounded-full bg-white bg-opacity-30" />
          </div>
        ))}
      </div>

      {/* Winner area */}
      <div className="absolute top-4 right-4 space-y-2">
        <div className="text-sm font-semibold text-gray-700 mb-2">Finish</div>
        {players.filter(player => {
          return gameState?.goal?.[player.user_id] === true
        }).map((player) => (
          <div
            key={player.id}
            className={cn(
              "w-8 h-8 rounded-full border-2 flex items-center justify-center",
              `bg-${player.color}-500 border-${player.color}-700`,
              "ring-2 ring-yellow-400"
            )}
            title={`${player.name} (${player.color}) - Winner!`}
          >
            <div className="text-xs">👑</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Custom CSS for player colors (add to globals.css)
export const playerColorStyles = `
.bg-red-500 { background-color: #ef4444; }
.bg-blue-500 { background-color: #3b82f6; }
.bg-green-500 { background-color: #22c55e; }
.bg-yellow-500 { background-color: #eab308; }
.border-red-700 { border-color: #b91c1c; }
.border-blue-700 { border-color: #1d4ed8; }
.border-green-700 { border-color: #15803d; }
.border-yellow-700 { border-color: #a16207; }
`