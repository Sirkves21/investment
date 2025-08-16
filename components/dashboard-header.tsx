"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { authService, type AuthUser } from "@/lib/auth"
import { LogOut, User, Target, Gamepad2, AlertCircle } from "lucide-react"
import { useState } from "react"

interface DashboardHeaderProps {
  user: AuthUser
  pendingTransfers?: number
}

export function DashboardHeader({ user, pendingTransfers = 0 }: DashboardHeaderProps) {
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    try {
      setLoggingOut(true)
      await authService.signOut()
      // Force page reload to clear all state
      window.location.reload()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      setLoggingOut(false)
    }
  }

  const getRoleIcon = () => {
    switch (user.role) {
      case "admin":
        return <User className="w-6 h-6 text-pink-500" />
      case "club_owner":
        return <Target className="w-6 h-6 text-pink-500" />
      case "player":
        return <Gamepad2 className="w-6 h-6 text-pink-500" />
      default:
        return <User className="w-6 h-6 text-pink-500" />
    }
  }

  const getRoleLabel = () => {
    switch (user.role) {
      case "admin":
        return "ADMIN"
      case "club_owner":
        return "CLUB OWNER"
      case "player":
        return "PLAYER"
      default:
        return "USER"
    }
  }

  return (
    <div className="flex justify-between items-center p-6 border-b border-gray-700">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          {getRoleIcon()}
          <div>
            <h1 className="text-xl font-bold text-white">{getRoleLabel()}</h1>
            <p className="text-gray-400 text-sm">@{user.username}</p>
          </div>
        </div>

        {user.role === "admin" && pendingTransfers > 0 && (
          <div className="flex items-center gap-2 bg-yellow-500/20 text-yellow-500 px-3 py-1 rounded-lg">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">
              {pendingTransfers} pending transfer{pendingTransfers > 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Badge variant="outline" className="border-gray-600 text-gray-300">
          {user.role.replace("_", " ").toUpperCase()}
        </Badge>

        <Button variant="ghost" className="text-gray-400 hover:text-white" onClick={handleLogout} disabled={loggingOut}>
          <LogOut className="w-4 h-4 mr-2" />
          {loggingOut ? "Signing Out..." : "LOGOUT"}
        </Button>
      </div>
    </div>
  )
}
