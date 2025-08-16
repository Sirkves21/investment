import { supabase } from "./supabase"

export interface AuthUser {
  id: string
  username: string
  role: "admin" | "club_owner" | "player"
}

// Helper function to generate a proper UUID
const generateUUID = (): string => {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c == "x" ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

export const authService = {
  // Sign up new user - FIXED to use proper UUIDs
  async signUp(
    username: string,
    password: string,
    role: "admin" | "club_owner" | "player" = "player",
    playerName?: string,
  ) {
    try {
      // Prevent admin registration through normal signup
      if (role === "admin") {
        throw new Error("Admin accounts cannot be created through registration")
      }

      // Validate username
      if (username.length < 3) {
        throw new Error("Username must be at least 3 characters long")
      }

      if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        throw new Error("Username can only contain letters, numbers, and underscores")
      }

      // Check if user already exists in localStorage (temporary solution)
      const existingSessions = JSON.parse(localStorage.getItem("all-user-sessions") || "{}")
      if (existingSessions[username]) {
        throw new Error("This username is already taken. Please choose a different username.")
      }

      // Generate a proper UUID for the user
      const userId = generateUUID()

      // Try to create user in database, but don't fail if it doesn't work
      try {
        const userData = {
          id: userId, // Use proper UUID
          email: `${username}@local.app`,
          username: username,
          role,
        }

        const { data: userProfile, error: userError } = await supabase.from("users").insert(userData).select().single()

        if (userError) {
          console.warn("Database user creation failed, using local storage:", userError.message)
          // Continue with local storage approach
        } else if (userProfile) {
          console.log("User created in database successfully")
          // If player role, try to create player profile
          if (role === "player" && playerName) {
            const { error: playerError } = await supabase.from("players").insert({
              user_id: userProfile.id,
              name: playerName,
              balance: 1000, // Starting balance
              rakeback: 0,
              earnings: 0,
            })

            if (playerError) {
              console.warn("Player profile creation failed:", playerError)
            }
          }
        }
      } catch (dbError) {
        console.warn("Database operation failed, continuing with local storage:", dbError)
      }

      // Create session (always works)
      const userSession = {
        id: userId, // Use proper UUID
        username: username,
        role: role,
      }

      localStorage.setItem("user-session", JSON.stringify(userSession))

      // Store user data and password for future logins
      existingSessions[username] = {
        password: btoa(password),
        userData: userSession,
        playerName: playerName || username,
        createdAt: new Date().toISOString(),
      }
      localStorage.setItem("all-user-sessions", JSON.stringify(existingSessions))

      return {
        user: userSession,
        session: userSession,
      }
    } catch (error) {
      console.error("Sign up error:", error)
      throw error
    }
  },

  // Sign in user - SIMPLIFIED
  async signIn(username: string, password: string) {
    try {
      // Check for hardcoded admin credentials
      if (username === "jonaskevin" && password === "midas21!") {
        const adminUser = {
          id: generateUUID(), // Use proper UUID for admin too
          username: "jonaskevin",
          role: "admin" as const,
        }

        localStorage.setItem("user-session", JSON.stringify(adminUser))
        return { user: adminUser, session: adminUser }
      }

      // Check localStorage for user
      const existingSessions = JSON.parse(localStorage.getItem("all-user-sessions") || "{}")
      const storedUser = existingSessions[username]

      if (!storedUser) {
        throw new Error("Invalid username or password. Please check your credentials and try again.")
      }

      if (atob(storedUser.password) !== password) {
        throw new Error("Invalid username or password. Please check your credentials and try again.")
      }

      // Create session
      const userSession = storedUser.userData

      localStorage.setItem("user-session", JSON.stringify(userSession))

      return { user: userSession, session: userSession }
    } catch (error) {
      console.error("Sign in error:", error)
      throw error
    }
  },

  // Sign out user
  async signOut() {
    try {
      localStorage.removeItem("user-session")
    } catch (error) {
      console.error("Sign out error:", error)
      throw error
    }
  },

  // Get current session
  async getSession() {
    try {
      const session = localStorage.getItem("user-session")
      if (session) {
        return JSON.parse(session)
      }
      return null
    } catch (error) {
      console.error("Get session error:", error)
      return null
    }
  },

  // Get current user with profile
  async getCurrentUser(): Promise<AuthUser | null> {
    try {
      const session = localStorage.getItem("user-session")
      if (session) {
        const user = JSON.parse(session)
        return {
          id: user.id,
          username: user.username,
          role: user.role,
        }
      }
      return null
    } catch (error) {
      console.error("Get current user error:", error)
      return null
    }
  },

  // Listen to auth state changes (simplified)
  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    // Check current session
    const checkSession = () => {
      const session = localStorage.getItem("user-session")
      if (session) {
        const user = JSON.parse(session)
        callback({
          id: user.id,
          username: user.username,
          role: user.role,
        })
      } else {
        callback(null)
      }
    }

    // Initial check
    checkSession()

    // Listen for storage changes (when user logs in/out in another tab)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "user-session") {
        checkSession()
      }
    }

    window.addEventListener("storage", handleStorageChange)

    return {
      data: {
        subscription: {
          unsubscribe: () => {
            window.removeEventListener("storage", handleStorageChange)
          },
        },
      },
    }
  },
}
