"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { LoginForm } from "./login-form"
import { RegisterForm } from "./register-form"
import { authService, type AuthUser } from "@/lib/auth"
import { Loader2 } from "lucide-react"

interface AuthWrapperProps {
  children: (user: AuthUser) => React.ReactNode
}

export function AuthWrapper({ children }: AuthWrapperProps) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [authMode, setAuthMode] = useState<"login" | "register">("login")

  useEffect(() => {
    // Check for existing session
    const checkSession = async () => {
      try {
        const currentUser = await authService.getCurrentUser()
        setUser(currentUser)
      } catch (error) {
        console.error("Session check error:", error)
      } finally {
        setLoading(false)
      }
    }

    checkSession()

    // Listen for auth state changes
    const {
      data: { subscription },
    } = authService.onAuthStateChange((user) => {
      setUser(user)
      setLoading(false)
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [])

  const handleAuthSuccess = async () => {
    try {
      // Wait a moment for the session to be established
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const currentUser = await authService.getCurrentUser()
      if (currentUser) {
        setUser(currentUser)
      } else {
        // If no user found, check if we have a session
        const session = await authService.getSession()
        if (session?.user) {
          // Create a basic user object from session
          setUser({
            id: session.user.id,
            email: session.user.email || "",
            role: "player",
          })
        }
      }
    } catch (error) {
      console.error("Auth success error:", error)
      // Don't throw error, just log it
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-pink-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          {authMode === "login" ? (
            <LoginForm onSuccess={handleAuthSuccess} onSwitchToRegister={() => setAuthMode("register")} />
          ) : (
            <RegisterForm onSuccess={handleAuthSuccess} onSwitchToLogin={() => setAuthMode("login")} />
          )}
        </div>
      </div>
    )
  }

  return <>{children(user)}</>
}
