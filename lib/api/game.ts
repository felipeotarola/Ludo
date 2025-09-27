import { createClient } from '@/lib/supabase/client'
import type { PlayerColor } from '@/lib/types/database'

const supabase = createClient()

// Get the Supabase project URL for Edge Functions
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!

// Helper to make authenticated requests to Edge Functions
async function callEdgeFunction(functionName: string, payload?: Record<string, unknown>) {
  const session = (await supabase.auth.getSession()).data.session
  
  if (!session) {
    throw new Error('Not authenticated')
  }

  const response = await fetch(`${SUPABASE_URL}/functions/v1/${functionName}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
    },
    body: payload ? JSON.stringify(payload) : undefined,
  })

  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.error || `HTTP ${response.status}`)
  }

  return data
}

// Game API functions
export const gameApi = {
  // Create a new game
  async createGame(): Promise<{ success: boolean; game: { id: string; code: string; status: string }; message: string }> {
    return callEdgeFunction('create-game')
  },

  // Join an existing game
  async joinGame(gameCode: string, playerName: string, color: PlayerColor): Promise<{
    success: boolean
    player: {
      id: string
      name: string
      color: PlayerColor
      order_index: number
      ready: boolean
    }
    message: string
  }> {
    return callEdgeFunction('join-game', {
      game_code: gameCode,
      player_name: playerName,
      color: color
    })
  },

  // Start a game (host only)
  async startGame(gameId: string): Promise<{
    success: boolean
    message: string
    game: {
      id: string
      status: string
      current_player: string
      turn: number
    }
    first_player: string
  }> {
    return callEdgeFunction('start-game', { game_id: gameId })
  },

  // Roll dice (on your turn)
  async rollDice(gameId: string): Promise<{
    success: boolean
    roll: number
    message: string
  }> {
    return callEdgeFunction('roll-dice', { game_id: gameId })
  },

  // Make a move (after rolling)
  async makeMove(gameId: string): Promise<{
    success: boolean
    message: string
    move: {
      from: number
      to: number
      roll: number
      knocked_out: string[]
    }
    game_finished: boolean
    next_turn: boolean
  }> {
    return callEdgeFunction('make-move', { game_id: gameId })
  },

  // Toggle player ready status
  async toggleReady(gameId: string, ready: boolean): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    
    const { error } = await supabase
      .from('players')
      .update({ ready })
      .eq('game_id', gameId)
      .eq('user_id', user.id)

    if (error) {
      throw new Error(error.message)
    }
  },

  // Get game by code
  async getGameByCode(code: string) {
    const { data, error } = await supabase
      .from('game_details')
      .select('*')
      .eq('code', code)
      .single()

    if (error) {
      throw new Error(error.message)
    }

    return data
  },

  // Get game by ID with players
  async getGame(gameId: string) {
    const { data, error } = await supabase
      .from('game_details')
      .select('*')
      .eq('id', gameId)
      .single()

    if (error) {
      throw new Error(error.message)
    }

    return data
  },

  // Subscribe to game changes
  subscribeToGame(gameId: string, callback: (payload: unknown) => void) {
    return supabase
      .channel(`game_${gameId}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'games',
        filter: `id=eq.${gameId}`
      }, callback)
      .subscribe()
  },

  // Subscribe to players changes in a game
  subscribeToPlayers(gameId: string, callback: (payload: unknown) => void) {
    return supabase
      .channel(`players_${gameId}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'players',
        filter: `game_id=eq.${gameId}`
      }, callback)
      .subscribe()
  },

  // Get available colors for a game
  async getAvailableColors(gameId: string): Promise<PlayerColor[]> {
    const { data, error } = await supabase
      .rpc('get_available_colors', { game_uuid: gameId })

    if (error) {
      throw new Error(error.message)
    }

    return (data as PlayerColor[]) || []
  }
}