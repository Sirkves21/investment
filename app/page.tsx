"use client"

import { AdminDashboard } from "@/components/admin-dashboard"
import { ClubOwnerDashboard } from "@/components/club-owner-dashboard"
import { PlayerDashboard } from "@/components/player-dashboard"
import { AuthWrapper } from "@/components/auth/auth-wrapper"
import { ErrorBoundary } from "@/components/error-boundary"
import "@/lib/no-web3" // Disable Web3/MetaMask

export default function Dashboard() {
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
              return null // Fixed: Expected an expression but instead found '<'
          }
        }}
      </AuthWrapper>
    </ErrorBoundary>
  )
}
