import { useState, useEffect, useCallback } from 'react'
import { gameApi } from '@/lib/api/game'
import type { GameWithPlayers, PlayerColor } from '@/lib/types/database'
import { createClient } from '@/lib/supabase/client'

const supabase = createClient()

// Hook for managing game state
export function useGameState(gameId?: string) {
  const [game, setGame] = useState<GameWithPlayers | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchGame = useCallback(async () => {
    if (!gameId) {
      setGame(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      const gameData = await gameApi.getGame(gameId)
      
      // Parse the players JSON
      const players = Array.isArray(gameData.players) 
        ? gameData.players 
        : (gameData.players ? JSON.parse(gameData.players as string) : [])
      
      setGame({
        ...gameData,
        players,
        state: gameData.state // Type assertion handled in cast below
      } as unknown as GameWithPlayers)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch game')
      setGame(null)
    } finally {
      setLoading(false)
    }
  }, [gameId])

  useEffect(() => {
    fetchGame()
  }, [fetchGame])

  // Subscribe to real-time updates
  useEffect(() => {
    if (!gameId) return

    const gameChannel = gameApi.subscribeToGame(gameId, () => {
      fetchGame() // Refetch when game changes
    })

    const playersChannel = gameApi.subscribeToPlayers(gameId, () => {
      fetchGame() // Refetch when players change
    })

    return () => {
      supabase.removeChannel(gameChannel)
      supabase.removeChannel(playersChannel)
    }
  }, [gameId, fetchGame])

  return {
    game,
    loading,
    error,
    refetch: fetchGame
  }
}

// Hook for game actions
export function useGameActions(gameId?: string) {
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  
  const rollDice = useCallback(async () => {
    if (!gameId) return { success: false, error: 'No game ID' }
    
    try {
      setActionLoading('roll')
      const result = await gameApi.rollDice(gameId)
      return { success: true, roll: result.roll }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to roll dice' 
      }
    } finally {
      setActionLoading(null)
    }
  }, [gameId])

  const makeMove = useCallback(async () => {
    if (!gameId) return { success: false, error: 'No game ID' }
    
    try {
      setActionLoading('move')
      const result = await gameApi.makeMove(gameId)
      return { ...result }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to make move' 
      }
    } finally {
      setActionLoading(null)
    }
  }, [gameId])

  const joinGame = useCallback(async (gameCode: string, name: string, color: PlayerColor) => {
    try {
      setActionLoading('join')
      const result = await gameApi.joinGame(gameCode, name, color)
      return { success: true, player: result.player }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to join game' 
      }
    } finally {
      setActionLoading(null)
    }
  }, [])

  const toggleReady = useCallback(async (ready: boolean) => {
    if (!gameId) return { success: false, error: 'No game ID' }
    
    try {
      setActionLoading('ready')
      await gameApi.toggleReady(gameId, ready)
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to update ready status' 
      }
    } finally {
      setActionLoading(null)
    }
  }, [gameId])

  const startGame = useCallback(async () => {
    if (!gameId) return { success: false, error: 'No game ID' }
    
    try {
      setActionLoading('start')
      const result = await gameApi.startGame(gameId)
      return { ...result }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to start game' 
      }
    } finally {
      setActionLoading(null)
    }
  }, [gameId])

  const createGame = useCallback(async () => {
    try {
      setActionLoading('create')
      const result = await gameApi.createGame()
      return { success: true, game: result.game }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to create game' 
      }
    } finally {
      setActionLoading(null)
    }
  }, [])

  return {
    rollDice,
    makeMove,
    joinGame,
    toggleReady,
    startGame,
    createGame,
    actionLoading
  }
}

// Hook for presence (online players)
export function useGamePresence(gameId?: string) {
  const [onlineUsers, setOnlineUsers] = useState<string[]>([])

  useEffect(() => {
    if (!gameId) return

    const channel = supabase.channel(`presence_${gameId}`)
      .on('presence', { event: 'sync' }, () => {
        const newState = channel.presenceState()
        const users = Object.keys(newState)
        setOnlineUsers(users)
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          const user = (await supabase.auth.getUser()).data.user
          if (user) {
            await channel.track({
              user_id: user.id,
              online_at: new Date().toISOString(),
            })
          }
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [gameId])

  return { onlineUsers }
}

// Hook to get current user info
export function useCurrentUser() {
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
      setLoading(false)
    }

    getUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  return { user, loading }
}