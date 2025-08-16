"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Target, Users, DollarSign, TrendingUp, BarChart3 } from "lucide-react"
import { DashboardHeader } from "./dashboard-header"
import type { AuthUser } from "@/lib/auth"

interface ClubOwnerDashboardProps {
  user: AuthUser
}

export function ClubOwnerDashboard({ user }: ClubOwnerDashboardProps) {
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <DashboardHeader user={user} />

      <div className="p-6">
        <h2 className="text-2xl font-bold mb-8">DASHBOARD</h2>

        {/* Main Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">TOTAL PLAYERS</p>
                  <p className="text-2xl font-bold text-white">0</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">TOTAL REVENUE</p>
                  <p className="text-2xl font-bold text-white">₱ 0</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">COMMISSION</p>
                  <p className="text-2xl font-bold text-white">₱ 0</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">ACTIVE GAMES</p>
                  <p className="text-2xl font-bold text-white">0</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Coming Soon Message */}
        <div className="text-center py-12">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-8">
            <Target className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Club Owner Dashboard</h3>
            <p className="text-gray-400 mb-4">
              Manage your club, track player performance, and monitor revenue streams.
            </p>
            <p className="text-gray-500 text-sm">
              This section is currently under development. Check back soon for full functionality.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
