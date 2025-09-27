'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { GameBoard } from './GameBoard'
import { GameControls } from './GameControls'
import { PlayerList } from './PlayerList'
import { Lobby } from './Lobby'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FullPageLoading } from '../ui/loading'
import { ArrowLeft, Copy, Check, Share2 } from 'lucide-react'
import { useGameState, useGameActions, useCurrentUser } from '@/lib/hooks/useGame'
import type { GameState } from '@/lib/types/database'
import { useToast } from '@/components/ui/toast'
import { ErrorBoundary } from '@/components/ui/error-boundary'
import { ConnectionStatus } from '@/components/ui/connection-status'
import { GameStats } from './GameStats'
import { GameHistory } from './GameHistory'

export function GameContainer() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const gameCode = searchParams.get('code')
  
  const [gameId, setGameId] = useState<string | undefined>()
  const [copied, setCopied] = useState(false)
  
  const { user } = useCurrentUser()
  const { game, loading, error } = useGameState(gameId)
  const { toggleReady, startGame } = useGameActions(gameId)
  const { toast } = useToast()

  // Set game ID when we have a code
  useEffect(() => {
    if (gameCode && !gameId) {
      // We need to find the game by code
      // For now, assume the code is the game ID (we'll fix this in the API layer)
      setGameId(gameCode)
    }
  }, [gameCode, gameId])

  const handleGameCreated = (newGameId: string, newGameCode: string) => {
    setGameId(newGameId)
    router.push(`/game?code=${newGameCode}`)
  }

  const handleGameJoined = (joinGameCode: string) => {
    router.push(`/game?code=${joinGameCode}`)
    // The useEffect above will set the gameId
  }

  const handleToggleReady = async () => {
    if (!game || !user) return
    
    const myPlayer = game.players.find(p => p.user_id === user.id)
    if (!myPlayer) return

    const result = await toggleReady(!myPlayer.ready)
    if (!result.success) {
      toast({ type: 'error', title: 'Failed to update ready status', description: result.error })
    }
  }

  const handleStartGame = async () => {
    const result = await startGame()
    if (result.success) {
      toast({ type: 'success', title: 'Game started!' })
    } else {
      toast({ type: 'error', title: 'Failed to start game', description: result.error })
    }
  }

  const copyGameLink = async () => {
    if (gameCode) {
      const url = `${window.location.origin}/game?code=${gameCode}`
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      toast({ type: 'success', title: 'Game link copied!' })
    }
  }

  const backToLobby = () => {
    router.push('/')
  }

  // Show lobby if no game code
  if (!gameCode) {
    return <Lobby onGameCreated={handleGameCreated} onGameJoined={handleGameJoined} />
  }

  // Loading state
  if (loading) {
    return <FullPageLoading text="Loading game..." />
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6 text-center">
            <div className="text-red-600 text-lg font-semibold mb-2">Game Not Found</div>
            <div className="text-gray-600 mb-4">{error}</div>
            <Button onClick={backToLobby}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Lobby
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // No game data
  if (!game) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center text-gray-600">No game data available</div>
      </div>
    )
  }

  const isHost = game.created_by === user?.id
  const gameState = game.state as GameState

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Connection Status */}
      <ConnectionStatus />

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button onClick={backToLobby} variant="outline" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <div>
            <h1 className="text-2xl font-bold">Fia med Knuff</h1>
            <div className="flex items-center gap-2">
              <span className="text-gray-600">Game Code: {game.code}</span>
              <Button onClick={copyGameLink} variant="ghost" size="sm">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={game.status === 'active' ? 'default' : 'outline'}>
            {game.status}
          </Badge>
          {isHost && (
            <Badge variant="secondary">Host</Badge>
          )}
        </div>
      </div>

      {game.status === 'lobby' ? (
        /* Lobby View */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <PlayerList
              gameId={game.id}
              players={game.players}
              gameState={gameState}
              currentUserId={user?.id}
              gameStatus={game.status}
              isHost={isHost}
              onToggleReady={handleToggleReady}
              onStartGame={handleStartGame}
            />
          </div>
          
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="text-gray-600 mb-4">
                <Share2 className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">Invite Players</h3>
                <p className="text-sm">Share the game code or link with friends to join!</p>
              </div>
              
              <Button onClick={copyGameLink} variant="outline">
                <Share2 className="w-4 h-4 mr-2" />
                Share Game Link
              </Button>
            </CardContent>
          </Card>
        </div>
      ) : (
        /* Game View */
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Game Board */}  
          <div className="xl:col-span-2 space-y-6">
            {/* Game Statistics */}
            <GameStats
              gameState={gameState}
              players={game.players}
              currentTurn={game.turn}
              currentPlayerId={game.current_player}
              gameStartTime={game.created_at}
            />
            
            <Card>
              <CardContent className="pt-6">
                <GameBoard
                  gameState={gameState}
                  players={game.players}
                  currentPlayerId={game.current_player || undefined}
                />
              </CardContent>
            </Card>
          </div>

          {/* Controls and Players */}
          <div className="space-y-6">
            <GameControls
              gameId={game.id}
              gameState={gameState}
              players={game.players}
              currentPlayerId={game.current_player || undefined}
              currentUserId={user?.id}
            />
            
            <PlayerList
              gameId={game.id}
              players={game.players}
              gameState={gameState}
              currentPlayerId={game.current_player || undefined}
              currentUserId={user?.id}
              gameStatus={game.status}
            />
            
            <GameHistory
              gameId={game.id}
              players={game.players}
            />
          </div>
        </div>
      )}

      {/* Winner Celebration */}
      {game.status === 'finished' && game.winner && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-md mx-4">
            <CardContent className="pt-6 text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold mb-2">Game Over!</h2>
              <div className="text-lg text-gray-600 mb-4">
                {game.players.find(p => p.user_id === game.winner)?.name} wins!
              </div>
              <Button onClick={backToLobby}>
                Play Again
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}