// Auto-generated Supabase types
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      games: {
        Row: {
          code: string
          created_at: string | null
          created_by: string | null
          current_player: string | null
          id: string
          state: Json
          status: string
          turn: number
          updated_at: string | null
          version: number
          winner: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          created_by?: string | null
          current_player?: string | null
          id?: string
          state?: Json
          status?: string
          turn?: number
          updated_at?: string | null
          version?: number
          winner?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          created_by?: string | null
          current_player?: string | null
          id?: string
          state?: Json
          status?: string
          turn?: number
          updated_at?: string | null
          version?: number
          winner?: string | null
        }
        Relationships: []
      }
      moves: {
        Row: {
          created_at: string | null
          game_id: string | null
          id: string
          kind: string
          payload: Json | null
          player_id: string | null
        }
        Insert: {
          created_at?: string | null
          game_id?: string | null
          id?: string
          kind: string
          payload?: Json | null
          player_id?: string | null
        }
        Update: {
          created_at?: string | null
          game_id?: string | null
          id?: string
          kind?: string
          payload?: Json | null
          player_id?: string | null
        }
        Relationships: []
      }
      players: {
        Row: {
          color: string
          created_at: string | null
          game_id: string | null
          id: string
          name: string
          order_index: number
          ready: boolean | null
          user_id: string | null
        }
        Insert: {
          color: string
          created_at?: string | null
          game_id?: string | null
          id?: string
          name: string
          order_index: number
          ready?: boolean | null
          user_id?: string | null
        }
        Update: {
          color?: string
          created_at?: string | null
          game_id?: string | null
          id?: string
          name?: string
          order_index?: number
          ready?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      game_details: {
        Row: {
          code: string | null
          created_at: string | null
          created_by: string | null
          current_player: string | null
          id: string | null
          players: Json | null
          state: Json | null
          status: string | null
          turn: number | null
          updated_at: string | null
          version: number | null
          winner: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      generate_game_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_available_colors: {
        Args: { game_uuid: string }
        Returns: string[]
      }
      get_next_order_index: {
        Args: { game_uuid: string }
        Returns: number
      }
      initialize_game_state: {
        Args: { game_uuid: string }
        Returns: Json
      }
      validate_move: {
        Args: {
          game_uuid: string
          move_kind: string
          move_payload?: Json
          player_uuid: string
        }
        Returns: Json
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

// Game-specific types built on top of database schema
export type PlayerColor = 'red' | 'blue' | 'green' | 'yellow'
export type MoveKind = 'roll' | 'move' | 'join' | 'leave' | 'start' | 'finish'
export type GameStatus = 'lobby' | 'active' | 'finished'

export interface GameState {
  boardSize: number // 28 for MVP
  order: string[] // Array of user IDs in turn order
  positions: Record<string, number> // userId -> position (-1 = start)
  lastRoll: number | null
  goal: Record<string, boolean> // userId -> has won
  maxBonusRolls: number
  bonusRollsUsed: number
}

export interface Player {
  id: string
  user_id: string
  name: string
  color: PlayerColor
  order_index: number
  ready: boolean
}

export interface Game {
  id: string
  code: string
  status: GameStatus
  created_by: string | null
  current_player: string | null
  turn: number
  version: number
  winner: string | null
  state: GameState
  created_at: string
  updated_at: string | null
}

export interface GameWithPlayers extends Game {
  players: Player[]
}

export interface Move {
  id: string
  game_id: string | null
  player_id: string | null
  kind: MoveKind
  payload: Record<string, Json> | null
  created_at: string | null
}

// Move payloads
export interface RollMovePayload {
  roll: number
}

export interface MovePiecePayload {
  from: number
  to: number
  roll: number
  knocked_out?: string[] // user IDs of knocked out players
}

export interface JoinGamePayload {
  name: string
  color: PlayerColor
}

// API Response types
export interface MoveValidationResult {
  valid: boolean
  error?: string
  newPosition?: number
  oldPosition?: number
  roll?: number
}

// Client-side game hooks return types
export interface UseGameStateReturn {
  game: GameWithPlayers | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export interface UseGameActionsReturn {
  rollDice: () => Promise<{ success: boolean; roll?: number; error?: string }>
  makeMove: () => Promise<{ success: boolean; error?: string }>
  joinGame: (name: string, color: PlayerColor) => Promise<{ success: boolean; error?: string }>
  toggleReady: () => Promise<{ success: boolean; error?: string }>
  startGame: () => Promise<{ success: boolean; error?: string }>
}