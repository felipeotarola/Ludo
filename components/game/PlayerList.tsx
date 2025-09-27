'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Users, Crown, MapPin, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { GameState, Player } from '@/lib/types/database'
import { useGamePresence } from '@/lib/hooks/useGame'
import { LoadingSpinner } from '@/components/ui/loading'
import { ConnectionIndicator } from '@/components/ui/connection-status'

interface PlayerListProps {
  gameId: string
  players: Player[]
  gameState: GameState
  currentPlayerId?: string
  currentUserId?: string
  gameStatus: 'lobby' | 'active' | 'finished'
  isHost?: boolean
  onToggleReady?: () => Promise<void>
  onStartGame?: () => Promise<void>
}

export function PlayerList({
  gameId,
  players,
  gameState,
  currentPlayerId,
  currentUserId,
  gameStatus,
  isHost,
  onToggleReady,
  onStartGame
}: PlayerListProps) {
  const { onlineUsers } = useGamePresence(gameId)
  
  // Sort players by order index
  const sortedPlayers = [...players].sort((a, b) => a.order_index - b.order_index)

  const getPlayerPosition = (player: Player) => {
    const pos = gameState?.positions?.[player.user_id]
    if (pos === -1) return 'Start'
    if (gameState?.goal?.[player.user_id]) return 'Finished'
    return pos?.toString() || 'Start'
  }

  const isOnline = (player: Player) => {
    return onlineUsers.includes(player.user_id)
  }

  const canStartGame = gameStatus === 'lobby' && 
    players.length >= 2 && 
    players.every(p => p.ready) && 
    isHost

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Players ({players.length}/4)
            {gameStatus === 'lobby' && (
              <Badge variant="outline">Lobby</Badge>
            )}
            {gameStatus === 'active' && (
              <Badge variant="default">Playing</Badge>
            )}
            {gameStatus === 'finished' && (
              <Badge variant="secondary">Finished</Badge>
            )}
          </div>
          <ConnectionIndicator />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {sortedPlayers.map((player) => {
          const isCurrentPlayer = player.user_id === currentPlayerId
          const isMe = player.user_id === currentUserId
          const isWinner = gameState?.goal?.[player.user_id] === true
          const playerOnline = isOnline(player)

          return (
            <div
              key={player.id}
              className={cn(
                "flex items-center justify-between p-3 rounded-lg border-2 transition-all",
                isCurrentPlayer && gameStatus === 'active' 
                  ? "border-yellow-400 bg-yellow-50 ring-1 ring-yellow-300" 
                  : "border-gray-200 bg-gray-50",
                isWinner && "border-green-400 bg-green-50"
              )}
            >
              {/* Player Info */}
              <div className="flex items-center gap-3">
                {/* Color Avatar */}
                <div className="relative">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full border-2 flex items-center justify-center",
                      `bg-${player.color}-500 border-${player.color}-700`
                    )}
                  >
                    {isWinner && <Crown className="w-4 h-4 text-white" />}
                  </div>
                  {/* Online indicator */}
                  <div
                    className={cn(
                      "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white",
                      playerOnline ? "bg-green-500" : "bg-gray-400"
                    )}
                  />
                </div>

                {/* Player Details */}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {player.name}
                      {isMe && (
                        <span className="text-sm text-gray-500 ml-1">(You)</span>
                      )}
                    </span>
                    {isCurrentPlayer && gameStatus === 'active' && (
                      <Zap className="w-4 h-4 text-yellow-600" />
                    )}
                  </div>
                  
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      Position: {getPlayerPosition(player)}
                    </div>
                    
                    {gameStatus === 'lobby' && (
                      <Badge 
                        variant={player.ready ? "default" : "outline"}
                        className="text-xs"
                      >
                        {player.ready ? "Ready" : "Not Ready"}
                      </Badge>
                    )}

                    {isWinner && (
                      <Badge variant="default" className="text-xs bg-green-600">
                        <Crown className="w-3 h-3 mr-1" />
                        Winner
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Order Number */}
              <div className="text-right">
                <div className="text-xs text-gray-500">Turn Order</div>
                <div className="text-lg font-bold text-gray-700">
                  #{player.order_index + 1}
                </div>
              </div>
            </div>
          )
        })}

        {/* Empty slots */}
        {players.length < 4 && gameStatus === 'lobby' && (
          <>
            {Array.from({ length: 4 - players.length }).map((_, index) => (
              <div
                key={`empty-${index}`}
                className="flex items-center justify-center p-3 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50"
              >
                <div className="text-gray-500 text-sm">
                  Waiting for player...
                </div>
              </div>
            ))}
          </>
        )}

        {/* Lobby Controls */}
        {gameStatus === 'lobby' && (
          <div className="pt-3 border-t space-y-2">
            {/* Ready Button */}
            {!isHost && currentUserId && players.find(p => p.user_id === currentUserId) && (
              <Button
                onClick={onToggleReady}
                variant={players.find(p => p.user_id === currentUserId)?.ready ? "outline" : "default"}
                className="w-full"
              >
                {players.find(p => p.user_id === currentUserId)?.ready ? "Not Ready" : "Ready Up"}
              </Button>
            )}

            {/* Start Game Button (Host Only) */}
            {isHost && (
              <Button
                onClick={onStartGame}
                disabled={!canStartGame}
                className="w-full"
                size="lg"
              >
                {!canStartGame ? (
                  players.length < 2 ? "Need at least 2 players" :
                  !players.every(p => p.ready) ? "All players must be ready" :
                  "Start Game"
                ) : (
                  "Start Game"
                )}
              </Button>
            )}

            {/* Game Info */}
            <div className="text-xs text-gray-500 text-center pt-2">
              {players.length >= 2 && players.every(p => p.ready) 
                ? "All players ready! Host can start the game." 
                : `${players.filter(p => p.ready).length}/${players.length} players ready`
              }
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}