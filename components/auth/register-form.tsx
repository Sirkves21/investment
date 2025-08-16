"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authService } from "@/lib/auth"
import { Eye, EyeOff, UserPlus, Loader2, Target, Gamepad2, AlertTriangle, CheckCircle, User } from "lucide-react"

interface RegisterFormProps {
  onSuccess: () => void
  onSwitchToLogin: () => void
}

export function RegisterForm({ onSuccess, onSwitchToLogin }: RegisterFormProps) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [playerName, setPlayerName] = useState("")
  const [role, setRole] = useState<"admin" | "club_owner" | "player">("player")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!username || !password || !confirmPassword) {
      setError("Please fill in all fields")
      return
    }

    if (role === "player" && !playerName) {
      setError("Player name is required for player accounts")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long")
      return
    }

    if (username.length < 3) {
      setError("Username must be at least 3 characters long")
      return
    }

    // Check for valid username format (alphanumeric and underscores only)
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError("Username can only contain letters, numbers, and underscores")
      return
    }

    try {
      setLoading(true)
      setError("")
      setSuccess("")

      const result = await authService.signUp(username, password, role, playerName || username)

      if (result.session || result.user) {
        setSuccess("Account created successfully! Redirecting to dashboard...")

        setTimeout(() => {
          onSuccess()
        }, 1500)
      }
    } catch (error: any) {
      console.error("Registration error:", error)

      let errorMessage = "Failed to create account. Please try again."

      if (error.message?.includes("already taken")) {
        errorMessage = "This username is already taken. Please choose a different username."
      } else if (error.message?.includes("characters long")) {
        errorMessage = error.message
      } else if (error.message?.includes("contain")) {
        errorMessage = error.message
      } else if (error.message) {
        errorMessage = error.message
      }

      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const roleOptions = [
    { value: "player", label: "Player", icon: Gamepad2, description: "Play games and manage tokens" },
    { value: "club_owner", label: "Club Owner", icon: Target, description: "Manage club and players" },
  ]

  return (
    <Card className="w-full max-w-md mx-auto bg-gray-800 border-gray-700">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold text-white">Create Account</CardTitle>
        <p className="text-gray-400">Join the PokerNex platform</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="font-medium">Registration Failed</p>
                <p className="text-xs mt-1">{error}</p>
              </div>
            </div>
          )}

          {success && (
            <div className="bg-green-500/20 border border-green-500/30 text-green-400 px-4 py-3 rounded-lg text-sm flex items-start gap-2">
              <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Success!</p>
                <p className="text-xs mt-1">{success}</p>
              </div>
            </div>
          )}

          {/* Role Selection */}
          <div>
            <Label className="text-gray-400 text-sm mb-3 block">Account Type</Label>
            <div className="grid grid-cols-1 gap-2">
              {roleOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setRole(option.value as any)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    role === option.value
                      ? "border-pink-500 bg-pink-500/10 text-white"
                      : "border-gray-600 hover:border-gray-500 text-gray-300"
                  }`}
                  disabled={loading}
                >
                  <div className="flex items-center gap-3">
                    <option.icon className="w-5 h-5" />
                    <div>
                      <p className="font-medium">{option.label}</p>
                      <p className="text-xs text-gray-400">{option.description}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="username" className="text-gray-400 text-sm">
              Username
            </Label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => {
                  // Only allow alphanumeric and underscores, convert to lowercase
                  const cleaned = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
                  setUsername(cleaned)
                }}
                className="mt-1 bg-gray-700 border-gray-600 text-white pl-10"
                placeholder="Enter your username"
                disabled={loading}
                maxLength={20}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">3-20 characters, letters, numbers, and underscores only</p>
          </div>

          {role === "player" && (
            <div>
              <Label htmlFor="playerName" className="text-gray-400 text-sm">
                Display Name
              </Label>
              <Input
                id="playerName"
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="mt-1 bg-gray-700 border-gray-600 text-white"
                placeholder="Enter your display name"
                disabled={loading}
                maxLength={30}
              />
              <p className="text-xs text-gray-500 mt-1">This is how other players will see your name</p>
            </div>
          )}

          <div>
            <Label htmlFor="password" className="text-gray-400 text-sm">
              Password
            </Label>
            <div className="relative mt-1">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white pr-10"
                placeholder="Create a password"
                disabled={loading}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-white"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <div>
            <Label htmlFor="confirmPassword" className="text-gray-400 text-sm">
              Confirm Password
            </Label>
            <div className="relative mt-1">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-gray-700 border-gray-600 text-white pr-10"
                placeholder="Confirm your password"
                disabled={loading}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-white"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <Button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Account...
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4 mr-2" />
                Create Account
              </>
            )}
          </Button>

          <div className="text-center">
            <p className="text-gray-400 text-sm">
              Already have an account?{" "}
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-pink-500 hover:text-pink-400 font-medium"
                disabled={loading}
              >
                Sign in here
              </button>
            </p>
          </div>

          {/* Info Box */}
          <div className="bg-blue-500/20 border border-blue-500/30 text-blue-400 px-4 py-3 rounded-lg text-xs">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium mb-1">✅ No Database Setup Required!</p>
                <p>
                  This version works immediately without any database configuration. Your account will be created and
                  ready to use right away!
                </p>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
