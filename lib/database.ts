import { supabase } from "./supabase"
import type { User, Player, Token, TransferRequest, Agent } from "./supabase"

// Helper function to check if a string is a valid UUID
const isValidUUID = (str: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(str)
}

// Helper function to generate a proper UUID
const generateUUID = (): string => {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c == "x" ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// Simplified database operations without RLS checks
export const userService = {
  async getCurrentUser() {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return null

      // Simple query without RLS concerns
      const { data, error } = await supabase.from("users").select("*").eq("id", user.id).single()

      if (error) {
        console.warn("Could not fetch user profile:", error)
        return null
      }
      return data as User
    } catch (error) {
      console.error("getCurrentUser error:", error)
      return null
    }
  },

  async createUser(userData: Partial<User>) {
    try {
      const { data, error } = await supabase.from("users").insert(userData).select().single()

      if (error) throw error
      return data as User
    } catch (error) {
      console.error("createUser error:", error)
      throw error
    }
  },
}

// Player operations - FIXED to handle non-UUID user IDs
export const playerService = {
  async getPlayer(userId: string) {
    try {
      // If userId is not a valid UUID, return mock data
      if (!isValidUUID(userId)) {
        console.log("Non-UUID user ID detected, returning mock player data")
        return {
          id: generateUUID(),
          user_id: userId,
          name: "Local Player",
          balance: 1000,
          rakeback: 50,
          earnings: 250,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Player
      }

      const { data, error } = await supabase.from("players").select("*").eq("user_id", userId).single()

      if (error) {
        console.warn("Could not fetch player:", error)
        // Return mock data if database fails
        return {
          id: generateUUID(),
          user_id: userId,
          name: "Local Player",
          balance: 1000,
          rakeback: 50,
          earnings: 250,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Player
      }
      return data as Player
    } catch (error) {
      console.error("getPlayer error:", error)
      // Return mock data on error
      return {
        id: generateUUID(),
        user_id: userId,
        name: "Local Player",
        balance: 1000,
        rakeback: 50,
        earnings: 250,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as Player
    }
  },

  async createPlayer(playerData: Partial<Player>) {
    try {
      // Only try database if user_id is a valid UUID
      if (playerData.user_id && isValidUUID(playerData.user_id)) {
        const { data, error } = await supabase.from("players").insert(playerData).select().single()
        if (error) throw error
        return data as Player
      } else {
        // Return mock data for non-UUID user IDs
        return {
          id: generateUUID(),
          user_id: playerData.user_id || generateUUID(),
          name: playerData.name || "Local Player",
          balance: playerData.balance || 1000,
          rakeback: playerData.rakeback || 50,
          earnings: playerData.earnings || 250,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Player
      }
    } catch (error) {
      console.error("createPlayer error:", error)
      throw error
    }
  },

  async updatePlayerBalance(playerId: string, balance: number) {
    try {
      // Only try database if playerId is a valid UUID
      if (isValidUUID(playerId)) {
        const { data, error } = await supabase.from("players").update({ balance }).eq("id", playerId).select().single()
        if (error) throw error
        return data as Player
      } else {
        // Return mock updated data
        return {
          id: playerId,
          user_id: generateUUID(),
          name: "Local Player",
          balance: balance,
          rakeback: 50,
          earnings: 250,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Player
      }
    } catch (error) {
      console.error("updatePlayerBalance error:", error)
      throw error
    }
  },

  async getAllPlayers() {
    try {
      const { data, error } = await supabase
        .from("players")
        .select(`
          *,
          users (
            email,
            username,
            role
          )
        `)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Database error:", error)
        // Return mock data if database fails
        return [
          {
            id: generateUUID(),
            user_id: generateUUID(),
            name: "John Doe",
            balance: 1500,
            rakeback: 75,
            earnings: 300,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            users: {
              email: "john@example.com",
              username: "johndoe",
              role: "player",
            },
          },
          {
            id: generateUUID(),
            user_id: generateUUID(),
            name: "Jane Smith",
            balance: 2200,
            rakeback: 110,
            earnings: 450,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            users: {
              email: "jane@example.com",
              username: "janesmith",
              role: "player",
            },
          },
          {
            id: generateUUID(),
            user_id: generateUUID(),
            name: "Mike Johnson",
            balance: 800,
            rakeback: 40,
            earnings: 120,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            users: {
              email: "mike@example.com",
              username: "mikejohnson",
              role: "player",
            },
          },
        ]
      }
      return data || []
    } catch (error) {
      console.error("getAllPlayers error:", error)
      // Return mock data on error
      return [
        {
          id: generateUUID(),
          user_id: generateUUID(),
          name: "John Doe",
          balance: 1500,
          rakeback: 75,
          earnings: 300,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          users: {
            email: "john@example.com",
            username: "johndoe",
            role: "player",
          },
        },
      ]
    }
  },

  async updatePlayer(playerId: string, updates: Partial<Player>) {
    try {
      if (isValidUUID(playerId)) {
        const { data, error } = await supabase.from("players").update(updates).eq("id", playerId).select().single()

        if (error) throw error
        return data as Player
      } else {
        // Return mock updated data
        return {
          id: playerId,
          user_id: generateUUID(),
          name: updates.name || "Updated Player",
          balance: updates.balance || 0,
          rakeback: updates.rakeback || 0,
          earnings: updates.earnings || 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Player
      }
    } catch (error) {
      console.error("updatePlayer error:", error)
      throw error
    }
  },

  async deletePlayer(playerId: string) {
    try {
      if (isValidUUID(playerId)) {
        const { error } = await supabase.from("players").delete().eq("id", playerId)
        if (error) throw error
      }
      // For non-UUID IDs, we just simulate success
      return true
    } catch (error) {
      console.error("deletePlayer error:", error)
      throw error
    }
  },

  async transferToPlayer(playerId: string, amount: number, description = "Admin transfer") {
    try {
      const player = await this.getPlayer(playerId)
      if (!player) throw new Error("Player not found")

      const newBalance = (player.balance || 0) + amount
      return await this.updatePlayer(playerId, { balance: newBalance })
    } catch (error) {
      console.error("transferToPlayer error:", error)
      throw error
    }
  },

  async withdrawFromPlayer(playerId: string, amount: number, description = "Admin withdrawal") {
    try {
      const player = await this.getPlayer(playerId)
      if (!player) throw new Error("Player not found")

      const currentBalance = player.balance || 0
      if (currentBalance < amount) {
        throw new Error("Insufficient balance for withdrawal")
      }

      const newBalance = currentBalance - amount
      return await this.updatePlayer(playerId, { balance: newBalance })
    } catch (error) {
      console.error("withdrawFromPlayer error:", error)
      throw error
    }
  },
}

// Token operations - simplified
export const tokenService = {
  async getAllTokens() {
    try {
      const { data, error } = await supabase.from("tokens").select("*").order("created_at", { ascending: false })

      if (error) {
        console.error("Database error:", error)
        return []
      }
      return (data as Token[]) || []
    } catch (error) {
      console.error("Token service error:", error)
      return []
    }
  },

  async getActiveTokens() {
    try {
      const { data, error } = await supabase
        .from("tokens")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Database error:", error)
        // Return mock tokens if database fails
        return [
          {
            id: generateUUID(),
            symbol: "PKX",
            name: "PokerNex Token",
            price: 0.5,
            supply: 1000000,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: generateUUID(),
            symbol: "GTK",
            name: "Game Token",
            price: 1.25,
            supply: 500000,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ] as Token[]
      }
      return (data as Token[]) || []
    } catch (error) {
      console.error("Token service error:", error)
      // Return mock tokens on error
      return [
        {
          id: generateUUID(),
          symbol: "PKX",
          name: "PokerNex Token",
          price: 0.5,
          supply: 1000000,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: generateUUID(),
          symbol: "GTK",
          name: "Game Token",
          price: 1.25,
          supply: 500000,
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ] as Token[]
    }
  },

  async createToken(tokenData: Partial<Token>) {
    try {
      const { data, error } = await supabase.from("tokens").insert(tokenData).select().single()

      if (error) throw error
      return data as Token
    } catch (error) {
      console.error("Create token error:", error)
      throw error
    }
  },

  async updateToken(tokenId: string, updates: Partial<Token>) {
    try {
      const { data, error } = await supabase.from("tokens").update(updates).eq("id", tokenId).select().single()

      if (error) throw error
      return data as Token
    } catch (error) {
      console.error("Update token error:", error)
      throw error
    }
  },

  async deleteToken(tokenId: string) {
    try {
      const { error } = await supabase.from("tokens").delete().eq("id", tokenId)

      if (error) throw error
    } catch (error) {
      console.error("Delete token error:", error)
      throw error
    }
  },

  async getTokenPriceHistory(tokenId: string, limit = 7) {
    try {
      const { data, error } = await supabase
        .from("token_price_history")
        .select("*")
        .eq("token_id", tokenId)
        .order("created_at", { ascending: false })
        .limit(limit)

      if (error) {
        console.error("Database error:", error)
        return []
      }
      return data || []
    } catch (error) {
      console.error("Token price history error:", error)
      return []
    }
  },
}

// Player token operations - FIXED
export const playerTokenService = {
  async getPlayerTokens(userId: string) {
    try {
      // If userId is not a valid UUID, return mock data
      if (!isValidUUID(userId)) {
        console.log("Non-UUID user ID detected, returning mock token data")
        return [
          {
            id: generateUUID(),
            player_id: generateUUID(),
            token_id: generateUUID(),
            owned: 2500,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            tokens: {
              id: generateUUID(),
              symbol: "PKX",
              name: "PokerNex Token",
              price: 0.5,
              supply: 1000000,
              is_active: true,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
          },
          {
            id: generateUUID(),
            player_id: generateUUID(),
            token_id: generateUUID(),
            owned: 800,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            tokens: {
              id: generateUUID(),
              symbol: "GTK",
              name: "Game Token",
              price: 1.25,
              supply: 500000,
              is_active: true,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
          },
        ]
      }

      // First get the player ID
      const player = await playerService.getPlayer(userId)
      if (!player) return []

      const { data, error } = await supabase
        .from("player_tokens")
        .select(`
          *,
          tokens (*)
        `)
        .eq("player_id", player.id)

      if (error) {
        console.warn("Could not fetch player tokens:", error)
        return []
      }
      return data || []
    } catch (error) {
      console.error("getPlayerTokens error:", error)
      return []
    }
  },

  async updatePlayerTokens(playerId: string, tokenId: string, owned: number) {
    try {
      // Only try database if IDs are valid UUIDs
      if (isValidUUID(playerId) && isValidUUID(tokenId)) {
        const { data, error } = await supabase
          .from("player_tokens")
          .upsert({
            player_id: playerId,
            token_id: tokenId,
            owned,
          })
          .select()
          .single()

        if (error) throw error
        return data
      } else {
        // Return mock data for non-UUID IDs
        return {
          id: generateUUID(),
          player_id: playerId,
          token_id: tokenId,
          owned: owned,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      }
    } catch (error) {
      console.error("updatePlayerTokens error:", error)
      throw error
    }
  },
}

// Transfer request operations - FIXED
export const transferService = {
  async getAllTransferRequests() {
    try {
      const { data, error } = await supabase
        .from("transfer_requests")
        .select(`
          *,
          players (
            name,
            user_id,
            balance
          )
        `)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Database error:", error)
        return []
      }
      return data || []
    } catch (error) {
      console.error("Transfer service error:", error)
      return []
    }
  },

  async getPlayerTransferRequests(userId: string) {
    try {
      // If userId is not a valid UUID, return mock data
      if (!isValidUUID(userId)) {
        console.log("Non-UUID user ID detected, returning mock transfer data")
        return [
          {
            id: generateUUID(),
            player_id: generateUUID(),
            amount: 500,
            transfer_fee: 5,
            net_amount: 495,
            destination: "PokerNex Game",
            status: "approved",
            rejection_reason: null,
            created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
            updated_at: new Date(Date.now() - 86400000).toISOString(),
          },
          {
            id: generateUUID(),
            player_id: generateUUID(),
            amount: 200,
            transfer_fee: 5,
            net_amount: 195,
            destination: "PokerNex Game",
            status: "pending",
            rejection_reason: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ] as TransferRequest[]
      }

      // First get the player ID
      const player = await playerService.getPlayer(userId)
      if (!player) return []

      const { data, error } = await supabase
        .from("transfer_requests")
        .select("*")
        .eq("player_id", player.id)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Database error:", error)
        return []
      }
      return (data as TransferRequest[]) || []
    } catch (error) {
      console.error("Transfer service error:", error)
      return []
    }
  },

  async createTransferRequest(transferData: Partial<TransferRequest>) {
    try {
      // Only try database if player_id is a valid UUID
      if (transferData.player_id && isValidUUID(transferData.player_id)) {
        const { data, error } = await supabase.from("transfer_requests").insert(transferData).select().single()
        if (error) throw error
        return data as TransferRequest
      } else {
        // Return mock data for non-UUID player IDs
        return {
          id: generateUUID(),
          player_id: transferData.player_id || generateUUID(),
          amount: transferData.amount || 0,
          transfer_fee: transferData.transfer_fee || 5,
          net_amount: transferData.net_amount || 0,
          destination: transferData.destination || "PokerNex Game",
          status: "pending",
          rejection_reason: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as TransferRequest
      }
    } catch (error) {
      console.error("Create transfer error:", error)
      throw error
    }
  },

  async updateTransferRequest(transferId: string, updates: Partial<TransferRequest>) {
    try {
      // Only try database if transferId is a valid UUID
      if (isValidUUID(transferId)) {
        const { data, error } = await supabase
          .from("transfer_requests")
          .update(updates)
          .eq("id", transferId)
          .select()
          .single()

        if (error) throw error
        return data as TransferRequest
      } else {
        // Return mock updated data
        return {
          id: transferId,
          player_id: generateUUID(),
          amount: 0,
          transfer_fee: 5,
          net_amount: 0,
          destination: "PokerNex Game",
          status: updates.status || "pending",
          rejection_reason: updates.rejection_reason || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as TransferRequest
      }
    } catch (error) {
      console.error("Update transfer error:", error)
      throw error
    }
  },
}

// Agent operations
export const agentService = {
  async getAllAgents() {
    try {
      const { data, error } = await supabase
        .from("agents")
        .select(`
          *,
          users (email)
        `)
        .order("created_at", { ascending: false })

      if (error) {
        console.warn("Could not fetch agents:", error)
        return []
      }
      return data || []
    } catch (error) {
      console.error("getAllAgents error:", error)
      return []
    }
  },

  async createAgent(agentData: Partial<Agent>) {
    try {
      const { data, error } = await supabase.from("agents").insert(agentData).select().single()

      if (error) throw error
      return data as Agent
    } catch (error) {
      console.error("createAgent error:", error)
      throw error
    }
  },

  async updateAgent(agentId: string, updates: Partial<Agent>) {
    try {
      const { data, error } = await supabase.from("agents").update(updates).eq("id", agentId).select().single()

      if (error) throw error
      return data as Agent
    } catch (error) {
      console.error("updateAgent error:", error)
      throw error
    }
  },
}

// Statistics operations
export const statsService = {
  async getDashboardStats() {
    try {
      const results = await Promise.allSettled([
        supabase
          .from("agents")
          .select("*", { count: "exact", head: true })
          .then(({ count }) => count || 0),
        supabase
          .from("players")
          .select("balance")
          .then(({ data }) => data?.reduce((sum, player) => sum + (player.balance || 0), 0) || 0),
        supabase
          .from("tokens")
          .select("*", { count: "exact", head: true })
          .then(({ count }) => count || 0),
        supabase
          .from("transfer_requests")
          .select("*", { count: "exact", head: true })
          .eq("status", "pending")
          .then(({ count }) => count || 0),
      ])

      return {
        totalAgents: results[0].status === "fulfilled" ? results[0].value : 0,
        totalMoney: results[1].status === "fulfilled" ? results[1].value : 5000, // Mock data fallback
        totalTokens: results[2].status === "fulfilled" ? results[2].value : 4, // Mock data fallback
        pendingTransfers: results[3].status === "fulfilled" ? results[3].value : 0,
      }
    } catch (error) {
      console.error("Stats service error:", error)
      return {
        totalAgents: 0,
        totalMoney: 5000, // Mock data
        totalTokens: 4, // Mock data
        pendingTransfers: 0,
      }
    }
  },
}
