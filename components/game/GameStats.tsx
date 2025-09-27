'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Clock, Zap, Target, Trophy, Dice1 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { GameState, Player } from '@/lib/types/database'

interface GameStatsProps {
  gameState: GameState
  players: Player[]
  currentTurn: number
  currentPlayerId?: string | null
  gameStartTime?: string
  className?: string
}

export function GameStats({ 
  gameState, 
  players, 
  currentTurn,
  currentPlayerId,
  gameStartTime,
  className 
}: GameStatsProps) {
  // Calculate game duration
  const getGameDuration = () => {
    if (!gameStartTime) return '0:00'
    
    const start = new Date(gameStartTime)
    const now = new Date()
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000)
    
    const minutes = Math.floor(diff / 60)
    const seconds = diff % 60
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  // Get winner if game is finished
  const winner = players.find(p => gameState?.goal?.[p.user_id])

  // Calculate statistics
  const stats = {
    turnsPlayed: currentTurn,
    duration: getGameDuration(),
    lastRoll: gameState.lastRoll,
    playersFinished: players.filter(p => gameState?.goal?.[p.user_id]).length,
    totalPlayers: players.length
  }

  return (
    <Card className={cn("", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5" />
          Game Stats
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Game Duration */}
          <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
            <Clock className="w-5 h-5 text-blue-600" />
            <div>
              <div className="text-sm text-gray-600">Duration</div>
              <div className="font-semibold text-blue-700">{stats.duration}</div>
            </div>
          </div>

          {/* Turns Played */}
          <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
            <Zap className="w-5 h-5 text-green-600" />
            <div>
              <div className="text-sm text-gray-600">Turns</div>
              <div className="font-semibold text-green-700">{stats.turnsPlayed}</div>
            </div>
          </div>

          {/* Last Roll */}
          {stats.lastRoll && (
            <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg">
              <Dice1 className="w-5 h-5 text-yellow-600" />
              <div>
                <div className="text-sm text-gray-600">Last Roll</div>
                <div className="font-semibold text-yellow-700">{stats.lastRoll}</div>
              </div>
            </div>
          )}

          {/* Progress */}
          <div className="flex items-center gap-2 p-3 bg-purple-50 rounded-lg">
            <Target className="w-5 h-5 text-purple-600" />
            <div>
              <div className="text-sm text-gray-600">Finished</div>
              <div className="font-semibold text-purple-700">{stats.playersFinished}/{stats.totalPlayers}</div>
            </div>
          </div>
        </div>

        {/* Winner Banner */}
        {winner && (
          <div className="mt-4 p-4 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg text-white">
            <div className="flex items-center gap-3">
              <Trophy className="w-6 h-6" />
              <div>
                <div className="text-sm opacity-90">🎉 Winner!</div>
                <div className="font-bold text-lg">{winner.name}</div>
              </div>
              <div className="ml-auto">
                <div 
                  className={cn(
                    "w-8 h-8 rounded-full border-2 border-white",
                    `bg-${winner.color}-500`
                  )}
                />
              </div>
            </div>
          </div>
        )}

        {/* Turn Order Preview */}
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <div className="text-sm text-gray-600 mb-2">Turn Order</div>
          <div className="flex gap-2 flex-wrap">
            {gameState.order?.map((userId, index) => {
              const player = players.find(p => p.user_id === userId)
              if (!player) return null
              
              const isCurrent = currentPlayerId === player.user_id
              
              return (
                <div 
                  key={player.id}
                  className={cn(
                    "flex items-center gap-2 px-2 py-1 rounded text-xs",
                    isCurrent 
                      ? "bg-yellow-200 text-yellow-800 ring-1 ring-yellow-400" 
                      : "bg-white text-gray-700"
                  )}
                >
                  <div 
                    className={cn(
                      "w-3 h-3 rounded-full",
                      `bg-${player.color}-500`
                    )}
                  />
                  <span>{index + 1}. {player.name}</span>
                  {isCurrent && <Zap className="w-3 h-3" />}
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Compact version for mobile/smaller screens
export function GameStatsCompact({ 
  gameState, 
  players, 
  currentTurn,
  currentPlayerId,
  gameStartTime,
  className 
}: GameStatsProps) {
  const getGameDuration = () => {
    if (!gameStartTime) return '0:00'
    
    const start = new Date(gameStartTime)
    const now = new Date()
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000)
    
    const minutes = Math.floor(diff / 60)
    const seconds = diff % 60
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }

  const winner = players.find(p => gameState?.goal?.[p.user_id])

  return (
    <div className={cn("flex items-center gap-4 p-3 bg-gray-50 rounded-lg", className)}>
      <div className="flex items-center gap-1 text-sm text-gray-600">
        <Clock className="w-4 h-4" />
        {getGameDuration()}
      </div>
      
      <div className="flex items-center gap-1 text-sm text-gray-600">
        <Zap className="w-4 h-4" />
        Turn {currentTurn}
      </div>
      
      {gameState.lastRoll && (
        <div className="flex items-center gap-1 text-sm text-gray-600">
          <Dice1 className="w-4 h-4" />
          {gameState.lastRoll}
        </div>
      )}

      {winner && (
        <Badge variant="default" className="bg-yellow-500 text-white">
          <Trophy className="w-3 h-3 mr-1" />
          {winner.name} Won!
        </Badge>
      )}
    </div>
  )
}