'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, Play, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { GameState, Player } from '@/lib/types/database'
import { useGameActions } from '@/lib/hooks/useGame'
import { useToast } from '@/components/ui/toast'
import { LoadingSpinner } from '@/components/ui/loading'

interface GameControlsProps {
  gameId: string
  gameState: GameState
  players: Player[]
  currentPlayerId?: string
  currentUserId?: string
}

const DiceIcons = {
  1: Dice1,
  2: Dice2, 
  3: Dice3,
  4: Dice4,
  5: Dice5,
  6: Dice6,
}

export function GameControls({ 
  gameId, 
  gameState, 
  players, 
  currentPlayerId, 
  currentUserId 
}: GameControlsProps) {
  const [message, setMessage] = useState('')
  const { rollDice, makeMove, actionLoading } = useGameActions(gameId)
  const { toast } = useToast()

  const isMyTurn = currentPlayerId === currentUserId
  const lastRoll = gameState?.lastRoll
  const currentPlayer = players.find(p => p.user_id === currentPlayerId)
  const myPlayer = players.find(p => p.user_id === currentUserId)

  const handleRollDice = async () => {
    const result = await rollDice()
    if (result.success && result.roll) {
      const message = `You rolled ${result.roll}!${result.roll === 6 ? ' You get another turn!' : ''}`
      toast({ 
        type: 'success', 
        title: `🎲 Rolled ${result.roll}!`, 
        description: result.roll === 6 ? 'You get another turn!' : undefined 
      })
      setMessage(message)
    } else {
      toast({ type: 'error', title: 'Failed to roll dice', description: result.error })
      setMessage(result.error || 'Failed to roll dice')
    }
    // Clear message after 3 seconds
    setTimeout(() => setMessage(''), 3000)
  }

  const handleMakeMove = async () => {
    const result = await makeMove()
    if (result.success) {
      let msg = 'message' in result ? result.message : 'Move completed'
      
      if ('game_finished' in result && result.game_finished) {
        toast({ 
          type: 'success', 
          title: '🎉 Congratulations!', 
          description: 'You won the game!',
          duration: 10000 
        })
        msg = '🎉 Congratulations! You won! 🎉'
      } else if ('next_turn' in result && result.next_turn) {
        toast({ 
          type: 'info', 
          title: '🎲 Bonus Turn!', 
          description: 'You rolled a 6 - roll again!' 
        })
        msg += ' Roll again!'
      } else {
        toast({ 
          type: 'success', 
          title: '✅ Move completed', 
          description: msg 
        })
      }
      setMessage(msg)
    } else {
      toast({ type: 'error', title: 'Failed to make move', description: result.error })
      setMessage(result.error || 'Failed to make move')
    }
    // Clear message after 3 seconds
    setTimeout(() => setMessage(''), 3000)
  }

  // Get turn order display
  const turnOrder = gameState?.order?.map(userId => {
    const player = players.find(p => p.user_id === userId)
    return player ? { ...player, isCurrent: userId === currentPlayerId } : null
  }).filter(Boolean) || []

  return (
    <div className="space-y-4">
      {/* Turn Indicator */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Turn Order
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {turnOrder.map((player) => (
              <div
                key={player!.id}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all",
                  player!.isCurrent 
                    ? "border-yellow-400 bg-yellow-50 ring-2 ring-yellow-300" 
                    : "border-gray-200 bg-gray-50",
                  `border-l-4 border-l-${player!.color}-500`
                )}
              >
                <div 
                  className={cn(
                    "w-4 h-4 rounded-full",
                    `bg-${player!.color}-500`
                  )}
                />
                <span className={cn(
                  "font-medium",
                  player!.isCurrent && "text-yellow-800"
                )}>
                  {player!.name}
                  {player!.user_id === currentUserId && " (You)"}
                </span>
                {player!.isCurrent && (
                  <div className="text-xs bg-yellow-200 text-yellow-800 px-2 py-1 rounded">
                    Current Turn
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Game Controls */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Game Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          
          {/* Last Roll Display */}
          {lastRoll && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium text-gray-700">Last Roll:</div>
              <div className="flex items-center gap-2">
                {React.createElement(DiceIcons[lastRoll as keyof typeof DiceIcons], {
                  className: "w-6 h-6 text-gray-700"
                })}
                <span className="text-lg font-bold text-gray-900">{lastRoll}</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-2">
            {isMyTurn ? (
              <>
                {/* Roll Dice Button */}
                <Button
                  onClick={handleRollDice}
                  disabled={!!lastRoll || actionLoading === 'roll'}
                  className="w-full"
                  size="lg"
                >
                  {actionLoading === 'roll' ? (
                    <div className="flex items-center gap-2">
                      <LoadingSpinner size="sm" className="text-white" />
                      Rolling...
                    </div>
                  ) : lastRoll ? (
                    "Already Rolled"
                  ) : (
                    <>
                      <Dice1 className="w-5 h-5 mr-2" />
                      Roll Dice
                    </>
                  )}
                </Button>

                {/* Make Move Button */}
                <Button
                  onClick={handleMakeMove}
                  disabled={!lastRoll || actionLoading === 'move'}
                  variant={lastRoll ? "default" : "secondary"}
                  className="w-full"
                  size="lg"
                >
                  {actionLoading === 'move' ? (
                    <div className="flex items-center gap-2">
                      <LoadingSpinner size="sm" className="text-white" />
                      Moving...
                    </div>
                  ) : !lastRoll ? (
                    "Roll Dice First"
                  ) : (
                    <>
                      <Play className="w-5 h-5 mr-2" />
                      Make Move
                    </>
                  )}
                </Button>
              </>
            ) : (
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-gray-600">
                  {currentPlayer ? (
                    <>
                      Waiting for <span className="font-semibold">{currentPlayer.name}</span> to play
                    </>
                  ) : (
                    "Waiting for other players..."
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Current Player Status */}
          {myPlayer && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className={cn("w-4 h-4 rounded-full", `bg-${myPlayer.color}-500`)} />
                <span className="font-medium">Your Status</span>
              </div>
              <div className="text-sm text-gray-600">
                Position: {gameState?.positions?.[myPlayer.user_id] === -1 ? 'At Start' : gameState?.positions?.[myPlayer.user_id]}
                {gameState?.goal?.[myPlayer.user_id] && (
                  <span className="ml-2 text-green-600 font-semibold">🎉 Winner!</span>
                )}
              </div>
            </div>
          )}

          {/* Message Display */}
          {message && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="text-yellow-800 text-sm font-medium">
                {message}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Add React import at the top since we use React.createElement
import React from 'react'