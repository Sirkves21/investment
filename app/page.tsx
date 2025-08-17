"use client"

import { useState, useEffect } from "react"
import { AdminDashboard } from "@/components/admin-dashboard"
import { ClubOwnerDashboard } from "@/components/club-owner-dashboard"
import { PlayerDashboard } from "@/components/player-dashboard"
import { AuthWrapper } from "@/components/auth/auth-wrapper"
import { ErrorBoundary } from "@/components/error-boundary"
import { Homepage } from "@/components/homepage"
import "@/lib/no-web3" // Disable Web3/MetaMask

export default function Dashboard() {
  const [showHomepage, setShowHomepage] = useState(true)

  useEffect(() => {
    // Simple check - if there's a token or user data, show dashboard
    const hasAuth = localStorage.getItem("supabase.auth.token") || sessionStorage.getItem("supabase.auth.token")
    setShowHomepage(!hasAuth)
  }, [])

  const handleAuthSuccess = () => {
    setShowHomepage(false)
  }

  if (showHomepage) {
    return <Homepage onAuthSuccess={handleAuthSuccess} />
  }

  return (
    <ErrorBoundary>
      <AuthWrapper>
        {(user) => {
          switch (user.role) {
            case "admin":
              return <AdminDashboard user={user} />
            case "club_owner":
              return <ClubOwnerDashboard user={user} />
            case "player":
              return <PlayerDashboard user={user} />
            default:
              return null
          }
        }}
      </AuthWrapper>
    </ErrorBoundary>
  )
}
