'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// Badge component not used in this component
import { Plus, Users, Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { PlayerColor } from '@/lib/types/database'
import { useGameActions } from '@/lib/hooks/useGame'

interface LobbyProps {
  onGameCreated?: (gameId: string, gameCode: string) => void
  onGameJoined?: (gameId: string) => void
}

const COLORS: { value: PlayerColor; label: string; bgClass: string; borderClass: string }[] = [
  { value: 'red', label: 'Red', bgClass: 'bg-red-500', borderClass: 'border-red-600' },
  { value: 'blue', label: 'Blue', bgClass: 'bg-blue-500', borderClass: 'border-blue-600' },
  { value: 'green', label: 'Green', bgClass: 'bg-green-500', borderClass: 'border-green-600' },
  { value: 'yellow', label: 'Yellow', bgClass: 'bg-yellow-500', borderClass: 'border-yellow-600' },
]

export function Lobby({ onGameCreated, onGameJoined }: LobbyProps) {
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu')
  const [gameCode, setGameCode] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [selectedColor, setSelectedColor] = useState<PlayerColor>('red')
  const [createdGameCode, setCreatedGameCode] = useState('')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const { createGame, joinGame, actionLoading } = useGameActions()

  const handleCreateGame = async () => {
    setError('')
    const result = await createGame()
    
    if (result.success && result.game) {
      setCreatedGameCode(result.game.code)
      onGameCreated?.(result.game.id, result.game.code)
    } else {
      setError(result.error || 'Failed to create game')
    }
  }

  const handleJoinGame = async () => {
    if (!gameCode.trim() || !playerName.trim()) {
      setError('Please enter both game code and your name')
      return
    }

    setError('')
    const result = await joinGame(gameCode.trim(), playerName.trim(), selectedColor)
    
    if (result.success) {
      onGameJoined?.(gameCode)
    } else {
      setError(result.error || 'Failed to join game')
    }
  }

  const copyGameCode = async () => {
    if (createdGameCode) {
      await navigator.clipboard.writeText(createdGameCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const resetToMenu = () => {
    setMode('menu')
    setError('')
    setGameCode('')
    setPlayerName('')
    setSelectedColor('red')
    setCreatedGameCode('')
  }

  if (mode === 'menu') {
    return (
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">🎲 Fia med Knuff</h1>
          <p className="text-gray-600">Multiplayer Ludo Game</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Welcome!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={() => setMode('create')}
              className="w-full" 
              size="lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create New Game
            </Button>
            
            <Button 
              onClick={() => setMode('join')}
              variant="outline" 
              className="w-full" 
              size="lg"
            >
              <Users className="w-5 h-5 mr-2" />
              Join Existing Game
            </Button>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-gray-500">
          <p>• 2-4 players per game</p>
          <p>• Real-time multiplayer</p>
          <p>• No registration required</p>
        </div>
      </div>
    )
  }

  if (mode === 'create') {
    return (
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Create Game</h2>
          <p className="text-gray-600">Start a new multiplayer game</p>
        </div>

        {!createdGameCode ? (
          <Card>
            <CardContent className="pt-6">
              <Button 
                onClick={handleCreateGame}
                disabled={actionLoading === 'create'}
                className="w-full" 
                size="lg"
              >
                {actionLoading === 'create' ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Creating Game...
                  </div>
                ) : (
                  <>
                    <Plus className="w-5 h-5 mr-2" />
                    Create Game Room
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="text-center text-green-600">Game Created! 🎉</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="text-sm text-gray-600 mb-2">Share this code with friends:</p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 p-3 bg-gray-100 rounded-lg text-center">
                    <div className="text-2xl font-bold text-gray-900">{createdGameCode}</div>
                  </div>
                  <Button
                    onClick={copyGameCode}
                    variant="outline"
                    size="sm"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              
              <div className="text-xs text-gray-500 text-center">
                You are the host. You can start the game when everyone is ready.
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="text-red-800 text-sm">{error}</div>
          </div>
        )}

        <Button 
          onClick={resetToMenu}
          variant="outline" 
          className="w-full"
        >
          Back to Menu
        </Button>
      </div>
    )
  }

  if (mode === 'join') {
    return (
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">Join Game</h2>
          <p className="text-gray-600">Enter game code and choose your color</p>
        </div>

        <Card>
          <CardContent className="pt-6 space-y-4">
            {/* Game Code Input */}
            <div className="space-y-2">
              <Label htmlFor="gameCode">Game Code</Label>
              <Input
                id="gameCode"
                placeholder="Enter 4-digit code"
                value={gameCode}
                onChange={(e) => setGameCode(e.target.value)}
                maxLength={4}
                className="text-center text-lg font-mono"
              />
            </div>

            {/* Player Name Input */}
            <div className="space-y-2">
              <Label htmlFor="playerName">Your Name</Label>
              <Input
                id="playerName"
                placeholder="Enter your name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={20}
              />
            </div>

            {/* Color Selection */}
            <div className="space-y-2">
              <Label>Choose Your Color</Label>
              <div className="grid grid-cols-2 gap-2">
                {COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setSelectedColor(color.value)}
                    className={cn(
                      "flex items-center gap-2 p-3 rounded-lg border-2 transition-all",
                      selectedColor === color.value 
                        ? `${color.borderClass} ring-2 ring-offset-2 ring-gray-300` 
                        : "border-gray-200 hover:border-gray-300"
                    )}
                  >
                    <div className={cn("w-4 h-4 rounded-full", color.bgClass)} />
                    <span className="font-medium">{color.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Join Button */}
            <Button 
              onClick={handleJoinGame}
              disabled={actionLoading === 'join' || !gameCode.trim() || !playerName.trim()}
              className="w-full" 
              size="lg"
            >
              {actionLoading === 'join' ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Joining Game...
                </div>
              ) : (
                <>
                  <Users className="w-5 h-5 mr-2" />
                  Join Game
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="text-red-800 text-sm">{error}</div>
          </div>
        )}

        <Button 
          onClick={resetToMenu}
          variant="outline" 
          className="w-full"
        >
          Back to Menu
        </Button>
      </div>
    )
  }

  return null
}