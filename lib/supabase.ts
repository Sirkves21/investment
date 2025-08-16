import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface User {
  id: string
  email: string
  role: "admin" | "club_owner" | "player"
  created_at: string
  updated_at: string
}

export interface Player {
  id: string
  user_id: string
  name: string
  balance: number
  rakeback: number
  earnings: number
  created_at: string
  updated_at: string
}

export interface Token {
  id: string
  symbol: string
  name: string
  price: number
  supply: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface PlayerToken {
  id: string
  player_id: string
  token_id: string
  owned: number
  created_at: string
  updated_at: string
}

export interface TransferRequest {
  id: string
  player_id: string
  amount: number
  transfer_fee: number
  net_amount: number
  destination: string
  status: "pending" | "approved" | "rejected"
  rejection_reason?: string
  created_at: string
  updated_at: string
}

export interface Agent {
  id: string
  user_id: string
  name: string
  total_players: number
  total_revenue: number
  commission_rate: number
  is_active: boolean
  created_at: string
  updated_at: string
}
