'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

import { History, Dice1, Users, Play, Crown, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import type { Move, Player } from '@/lib/types/database'

interface GameHistoryProps {
  gameId: string
  players: Player[]
  className?: string
}

interface MoveDisplay {
  id: string
  playerName: string
  playerColor: string
  action: string
  details: string
  timestamp: string
  icon: any
}

export function GameHistory({ gameId, players, className }: GameHistoryProps) {
  const [moves, setMoves] = useState<Move[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const supabase = createClient()

    const fetchMoves = async () => {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from('moves')
          .select('*')
          .eq('game_id', gameId)
          .order('created_at', { ascending: false })
          .limit(20)

        if (error) throw error
        setMoves((data || []) as Move[])
      } catch (error) {
        console.error('Error fetching moves:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchMoves()

    // Subscribe to new moves
    const subscription = supabase
      .channel(`game-moves-${gameId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'moves',
          filter: `game_id=eq.${gameId}`
        },
        (payload) => {
          const newMove = payload.new as Move
          setMoves(prev => [newMove, ...prev.slice(0, 19)])
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [gameId])

  const formatMove = (move: Move): MoveDisplay => {
    const player = players.find(p => p.user_id === move.player_id)
    const playerName = player?.name || 'Unknown Player'
    const playerColor = player?.color || 'gray'

    const timestamp = new Date(move.created_at || '').toLocaleTimeString('sv-SE', {
      hour: '2-digit',
      minute: '2-digit'
    })

    switch (move.kind) {
      case 'roll':
        const roll = (move.payload as any)?.roll || 'Unknown'
        return {
          id: move.id,
          playerName,
          playerColor,
          action: 'Rolled Dice',
          details: `Rolled ${roll}${roll === 6 ? ' (Bonus turn!)' : ''}`,
          timestamp,
          icon: Dice1
        }

      case 'move':
        const movePayload = move.payload as any
        const from = movePayload?.from ?? 'Unknown'
        const to = movePayload?.to ?? 'Unknown'
        const knockedOut = movePayload?.knocked_out || []
        
        let details = `Moved from ${from === -1 ? 'Start' : from} to ${to}`
        if (knockedOut.length > 0) {
          const knockedPlayers = knockedOut.map((uid: string) => 
            players.find(p => p.user_id === uid)?.name || 'Unknown'
          ).join(', ')
          details += ` (Knocked out: ${knockedPlayers})`
        }

        return {
          id: move.id,
          playerName,
          playerColor,
          action: 'Made Move',
          details,
          timestamp,
          icon: Play
        }

      case 'join':
        return {
          id: move.id,
          playerName,
          playerColor,
          action: 'Joined Game',
          details: `Joined as ${playerColor}`,
          timestamp,
          icon: Users
        }

      case 'start':
        return {
          id: move.id,
          playerName,
          playerColor,
          action: 'Started Game',
          details: 'Game is now active',
          timestamp,
          icon: Play
        }

      case 'finish':
        return {
          id: move.id,
          playerName,
          playerColor,
          action: 'Won Game!',
          details: '🎉 Victory!',
          timestamp,
          icon: Crown
        }

      default:
        return {
          id: move.id,
          playerName,
          playerColor,
          action: move.kind,
          details: 'Game action',
          timestamp,
          icon: History
        }
    }
  }

  const displayMoves = moves.map(formatMove)
  const visibleMoves = expanded ? displayMoves : displayMoves.slice(0, 5)

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Game History
            {moves.length > 0 && (
              <Badge variant="outline">{moves.length}</Badge>
            )}
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            disabled={moves.length <= 5}
          >
            {expanded ? 'Show Less' : 'Show All'}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-5 h-5 animate-spin mr-2" />
            Loading history...
          </div>
        ) : moves.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <History className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <div>No moves yet</div>
            <div className="text-sm">Game history will appear here</div>
          </div>
        ) : (
          <div className={cn("space-y-3", expanded && "max-h-80 overflow-y-auto")}>
            {visibleMoves.map((move) => {
              const Icon = move.icon
              return (
                <div
                  key={move.id}
                  className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center",
                          `bg-${move.playerColor}-500`
                        )}
                      >
                        <Icon className="w-3 h-3 text-white" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">
                        {move.playerName}
                      </span>
                      <span className="text-xs text-gray-500">
                        {move.action}
                      </span>
                      <span className="text-xs text-gray-400 ml-auto">
                        {move.timestamp}
                      </span>
                    </div>
                    
                    <div className="text-sm text-gray-700">
                      {move.details}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}