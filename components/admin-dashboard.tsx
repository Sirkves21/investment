"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
import {
  DollarSign,
  Users,
  Settings,
  CreditCard,
  Coins,
  Shield,
  Building,
  Clock,
  Edit,
  Trash2,
  Plus,
  ToggleLeft,
  ToggleRight,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  TrendingUp,
} from "lucide-react"
import { MoneyTransactions } from "./money-transactions"
import { tokenService, statsService, playerService } from "@/lib/database"
import { DashboardHeader } from "./dashboard-header"
import type { Token } from "@/lib/supabase"
import type { AuthUser } from "@/lib/auth"
import { supabase } from "@/lib/supabaseClient"

interface AdminDashboardProps {
  user: AuthUser
}

export function AdminDashboard({ user }: AdminDashboardProps) {
  const [activeMenu, setActiveMenu] = useState("dashboard")
  const [tokenName, setTokenName] = useState("")
  const [tokenSymbol, setTokenSymbol] = useState("")
  const [tokenSupply, setTokenSupply] = useState("1,000,000")
  const [tokenValue, setTokenValue] = useState("0.50")
  const [tokens, setTokens] = useState<Token[]>([])
  const [editingToken, setEditingToken] = useState<string | null>(null)
  const [editPrice, setEditPrice] = useState("")
  const [editSupply, setEditSupply] = useState("")
  const [loading, setLoading] = useState(true)
  const [dashboardStats, setDashboardStats] = useState({
    totalAgents: 0,
    totalMoney: 0,
    totalTokens: 0,
    pendingTransfers: 0,
  })
  const [players, setPlayers] = useState<any[]>([])
  const [editingPlayer, setEditingPlayer] = useState<string | null>(null)
  const [editBalance, setEditBalance] = useState("")
  const [transferAmount, setTransferAmount] = useState("")
  const [withdrawAmount, setWithdrawAmount] = useState("")
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null)
  const [actionType, setActionType] = useState<"transfer" | "withdraw" | null>(null)

  // Simplified database status check
  const [dbStatus, setDbStatus] = useState<"checking" | "connected" | "error">("checking")
  const [dbError, setDbError] = useState<string>("")

  useEffect(() => {
    checkDatabaseStatus()
  }, [])

  const checkDatabaseStatus = async () => {
    try {
      setDbStatus("checking")
      setDbError("")

      // Try the simplest possible query
      const { data, error } = await supabase.from("tokens").select("count").limit(1)

      if (error) {
        console.error("Database connection error:", error)
        setDbError(error.message)
        setDbStatus("error")
      } else {
        setDbStatus("connected")
        // If database is connected, load the dashboard data
        loadDashboardData()
      }
    } catch (error: any) {
      console.error("Database check failed:", error)
      setDbError(error.message || "Unknown database error")
      setDbStatus("error")
    }
  }

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const [tokensData, stats, playersData] = await Promise.all([
        tokenService.getAllTokens().catch(() => []),
        statsService.getDashboardStats().catch(() => ({
          totalAgents: 0,
          totalMoney: 0,
          totalTokens: 0,
          pendingTransfers: 0,
        })),
        playerService.getAllPlayers().catch(() => []),
      ])

      setTokens(tokensData)
      setDashboardStats(stats)
      setPlayers(playersData)
    } catch (error) {
      console.error("Error loading dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateToken = async () => {
    if (!tokenName || !tokenSymbol || !tokenValue) {
      alert("Please fill in all required fields")
      return
    }

    try {
      await tokenService.createToken({
        symbol: tokenSymbol.toUpperCase(),
        name: tokenName,
        price: Number.parseFloat(tokenValue),
        supply: Number.parseInt(tokenSupply.replace(/,/g, "")),
        is_active: true,
      })

      // Reset form
      setTokenName("")
      setTokenSymbol("")
      setTokenValue("0.50")
      setTokenSupply("1,000,000")

      // Reload tokens
      await loadDashboardData()
      alert(`Token ${tokenSymbol.toUpperCase()} created successfully!`)
    } catch (error) {
      console.error("Error creating token:", error)
      alert("Failed to create token. Please try again.")
    }
  }

  const handleUpdateTokenPrice = async (tokenId: string) => {
    if (!editPrice) return

    try {
      await tokenService.updateToken(tokenId, {
        price: Number.parseFloat(editPrice),
      })

      setEditingToken(null)
      setEditPrice("")
      await loadDashboardData()

      const token = tokens.find((t) => t.id === tokenId)
      alert(`${token?.symbol} price updated successfully!`)
    } catch (error) {
      console.error("Error updating token price:", error)
      alert("Failed to update token price. Please try again.")
    }
  }

  const handleUpdateTokenSupply = async (tokenId: string) => {
    if (!editSupply) return

    try {
      await tokenService.updateToken(tokenId, {
        supply: Number.parseInt(editSupply.replace(/,/g, "")),
      })

      setEditingToken(null)
      setEditSupply("")
      await loadDashboardData()

      const token = tokens.find((t) => t.id === tokenId)
      alert(`${token?.symbol} supply updated successfully!`)
    } catch (error) {
      console.error("Error updating token supply:", error)
      alert("Failed to update token supply. Please try again.")
    }
  }

  const handleToggleTokenStatus = async (tokenId: string) => {
    try {
      const token = tokens.find((t) => t.id === tokenId)
      if (!token) return

      await tokenService.updateToken(tokenId, {
        is_active: !token.is_active,
      })

      await loadDashboardData()
      alert(`${token.symbol} ${token.is_active ? "deactivated" : "activated"} successfully!`)
    } catch (error) {
      console.error("Error toggling token status:", error)
      alert("Failed to update token status. Please try again.")
    }
  }

  const handleDeleteToken = async (tokenId: string) => {
    const token = tokens.find((t) => t.id === tokenId)
    if (!token) return

    if (confirm(`Are you sure you want to delete ${token.symbol} token? This action cannot be undone.`)) {
      try {
        await tokenService.deleteToken(tokenId)
        await loadDashboardData()
        alert(`${token.symbol} token deleted successfully!`)
      } catch (error) {
        console.error("Error deleting token:", error)
        alert("Failed to delete token. Please try again.")
      }
    }
  }

  const startEditingPrice = (token: Token) => {
    setEditingToken(`${token.id}-price`)
    setEditPrice(token.price.toString())
  }

  const startEditingSupply = (token: Token) => {
    setEditingToken(`${token.id}-supply`)
    setEditSupply(token.supply.toString())
  }

  const handleTransferToPlayer = async (playerId: string) => {
    if (!transferAmount || Number.parseFloat(transferAmount) <= 0) {
      alert("Please enter a valid transfer amount")
      return
    }

    try {
      await playerService.transferToPlayer(playerId, Number.parseFloat(transferAmount))
      setTransferAmount("")
      setSelectedPlayer(null)
      setActionType(null)
      await loadDashboardData()

      const player = players.find((p) => p.id === playerId)
      alert(`Successfully transferred ₱${transferAmount} to ${player?.name}`)
    } catch (error) {
      console.error("Error transferring to player:", error)
      alert("Failed to transfer money. Please try again.")
    }
  }

  const handleWithdrawFromPlayer = async (playerId: string) => {
    if (!withdrawAmount || Number.parseFloat(withdrawAmount) <= 0) {
      alert("Please enter a valid withdrawal amount")
      return
    }

    try {
      await playerService.withdrawFromPlayer(playerId, Number.parseFloat(withdrawAmount))
      setWithdrawAmount("")
      setSelectedPlayer(null)
      setActionType(null)
      await loadDashboardData()

      const player = players.find((p) => p.id === playerId)
      alert(`Successfully withdrew ₱${withdrawAmount} from ${player?.name}`)
    } catch (error) {
      console.error("Error withdrawing from player:", error)
      alert(error.message || "Failed to withdraw money. Please try again.")
    }
  }

  const handleUpdatePlayerBalance = async (playerId: string) => {
    if (!editBalance || Number.parseFloat(editBalance) < 0) {
      alert("Please enter a valid balance amount")
      return
    }

    try {
      await playerService.updatePlayer(playerId, { balance: Number.parseFloat(editBalance) })
      setEditingPlayer(null)
      setEditBalance("")
      await loadDashboardData()

      const player = players.find((p) => p.id === playerId)
      alert(`Successfully updated ${player?.name}'s balance`)
    } catch (error) {
      console.error("Error updating player balance:", error)
      alert("Failed to update balance. Please try again.")
    }
  }

  const handleDeletePlayer = async (playerId: string) => {
    const player = players.find((p) => p.id === playerId)
    if (!player) return

    if (
      confirm(
        `Are you sure you want to delete player "${player.name}"? This action cannot be undone and will remove all their data.`,
      )
    ) {
      try {
        await playerService.deletePlayer(playerId)
        await loadDashboardData()
        alert(`Player "${player.name}" has been deleted successfully`)
      } catch (error) {
        console.error("Error deleting player:", error)
        alert("Failed to delete player. Please try again.")
      }
    }
  }

  const startEditingBalance = (player: any) => {
    setEditingPlayer(player.id)
    setEditBalance(player.balance.toString())
  }

  const startTransfer = (playerId: string) => {
    setSelectedPlayer(playerId)
    setActionType("transfer")
    setTransferAmount("")
  }

  const startWithdraw = (playerId: string) => {
    setSelectedPlayer(playerId)
    setActionType("withdraw")
    setWithdrawAmount("")
  }

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: null, active: true },
    { id: "players", label: "Players", icon: Users },
    { id: "manage-agents", label: "Manage Agents", icon: Users },
    { id: "money-transactions", label: "Money Transactions", icon: CreditCard },
    { id: "token-registration", label: "Token Registration", icon: Coins },
    { id: "token-management", label: "Token Management", icon: Shield },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "club-registration", label: "Club Registration", icon: Building },
  ]

  if (dbStatus === "error") {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center max-w-2xl mx-auto p-8">
          <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-8 mb-6">
            <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-400 mb-4">Database Connection Issue</h2>
            <p className="text-gray-300 mb-4">The database has RLS policy issues causing infinite recursion.</p>

            <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-6 text-left">
              <h3 className="text-white font-semibold mb-2">Error Details:</h3>
              <p className="text-red-400 text-sm font-mono break-words">{dbError}</p>
            </div>

            <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-4 mb-6">
              <h3 className="text-yellow-400 font-semibold mb-2">🚨 EMERGENCY FIX NEEDED:</h3>
              <ol className="text-gray-300 text-sm space-y-2 text-left">
                <li>1. Go to your Supabase Dashboard → SQL Editor</li>
                <li>
                  2. Copy and paste the <code className="bg-gray-700 px-1 rounded">emergency-fix-rls.sql</code> script
                </li>
                <li>3. Click "Run" to execute the script</li>
                <li>4. Click "Try Again" below</li>
              </ol>
            </div>

            <div className="flex gap-4 justify-center">
              <Button onClick={checkDatabaseStatus} className="bg-blue-500 hover:bg-blue-600 text-white">
                <RefreshCw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Button
                onClick={() => window.open("https://supabase.com/dashboard", "_blank")}
                className="bg-green-500 hover:bg-green-600 text-white"
              >
                Open Supabase Dashboard
              </Button>
            </div>

            <div className="mt-6 text-xs text-gray-500">
              <p>This script will disable RLS and remove all problematic policies.</p>
              <p>Your app will work immediately after running it.</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading || dbStatus === "checking") {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-400">
            {dbStatus === "checking" ? "Checking database connection..." : "Loading dashboard..."}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 border-r border-gray-700">
        <div className="p-6">
          {/* Update the sidebar to show admin info properly */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <div>
              <h1 className="text-lg font-bold">Admin Panel</h1>
              <p className="text-gray-400 text-xs">{user.role === "admin" ? "System Administrator" : user.username}</p>
            </div>
          </div>

          {/* Database Status Indicator */}
          <div className="mb-6">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs bg-green-500/20 text-green-400 border border-green-500/30">
              <CheckCircle className="w-3 h-3" />
              <span>Database Connected</span>
            </div>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveMenu(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors relative ${
                  activeMenu === item.id
                    ? "text-pink-500 bg-gray-700"
                    : "text-gray-300 hover:text-white hover:bg-gray-700"
                }`}
              >
                {item.id === "dashboard" && <div className="w-2 h-2 bg-pink-500 rounded-full"></div>}
                {item.icon && <item.icon className="w-4 h-4" />}
                {!item.icon && item.id !== "dashboard" && <div className="w-4 h-4"></div>}
                <span className="text-sm">{item.label}</span>
                {item.id === "money-transactions" && dashboardStats.pendingTransfers > 0 && (
                  <Badge className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0.5 min-w-[20px] h-5">
                    {dashboardStats.pendingTransfers}
                  </Badge>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Header */}
        <DashboardHeader user={user} pendingTransfers={dashboardStats.pendingTransfers} />

        <div className="p-6">
          {activeMenu === "dashboard" && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <Users className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-400 text-sm mb-1">TOTAL AGENTS</p>
                      <p className="text-3xl font-bold text-white">{dashboardStats.totalAgents}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <DollarSign className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-400 text-sm mb-1">TOTAL MONEY</p>
                      <p className="text-3xl font-bold text-white">₱ {dashboardStats.totalMoney.toLocaleString()}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <Coins className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-400 text-sm mb-1">TOTAL TOKEN</p>
                      <p className="text-gray-400 text-xs">REGISTER</p>
                      <p className="text-3xl font-bold text-white">{dashboardStats.totalTokens}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-6">
                    <div className="text-center">
                      <Clock className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                      <p className="text-gray-400 text-sm mb-1">PENDING</p>
                      <p className="text-gray-400 text-xs">TRANSFERS</p>
                      <p className="text-3xl font-bold text-yellow-500">{dashboardStats.pendingTransfers}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Token Management Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Register New Token */}
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white text-lg">REGISTER NEW TOKEN</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="token-name" className="text-gray-400 text-sm">
                        Token Name
                      </Label>
                      <Input
                        id="token-name"
                        value={tokenName}
                        onChange={(e) => setTokenName(e.target.value)}
                        className="mt-1 bg-gray-700 border-gray-600 text-white"
                        placeholder="Enter token name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="token-symbol" className="text-gray-400 text-sm">
                        Symbol
                      </Label>
                      <Input
                        id="token-symbol"
                        value={tokenSymbol}
                        onChange={(e) => setTokenSymbol(e.target.value)}
                        className="mt-1 bg-gray-700 border-gray-600 text-white"
                        placeholder="Enter token symbol"
                      />
                    </div>
                    <div>
                      <Label htmlFor="token-price" className="text-gray-400 text-sm">
                        Initial Price (₱)
                      </Label>
                      <Input
                        id="token-price"
                        value={tokenValue}
                        onChange={(e) => setTokenValue(e.target.value)}
                        className="mt-1 bg-gray-700 border-gray-600 text-white"
                        placeholder="0.50"
                        type="number"
                        step="0.01"
                      />
                    </div>
                    <div>
                      <Label htmlFor="token-supply" className="text-gray-400 text-sm">
                        Total Supply
                      </Label>
                      <Input
                        id="token-supply"
                        value={tokenSupply}
                        onChange={(e) => setTokenSupply(e.target.value)}
                        className="mt-1 bg-gray-700 border-gray-600 text-white"
                        placeholder="1,000,000"
                      />
                    </div>
                    <Button onClick={handleCreateToken} className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Token
                    </Button>
                  </CardContent>
                </Card>

                {/* Token Overview */}
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white text-lg">TOKEN OVERVIEW</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div>
                          <p className="text-2xl font-bold text-white">{tokens.filter((t) => t.is_active).length}</p>
                          <p className="text-gray-400 text-sm">Active Tokens</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-white">{tokens.length}</p>
                          <p className="text-gray-400 text-sm">Total Tokens</p>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-gray-700">
                        <p className="text-gray-400 text-sm mb-2">Recent Tokens</p>
                        <div className="space-y-2">
                          {tokens.slice(0, 3).map((token) => (
                            <div key={token.id} className="flex justify-between text-sm">
                              <span className="text-gray-400">{token.symbol}</span>
                              <span className="text-white">₱{token.price.toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Additional Management Tools */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white">System Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Database</span>
                        <span className="text-green-500">Connected</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Transfer System</span>
                        <span className="text-green-500">Online</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Approval Queue</span>
                        <span className="text-yellow-500">{dashboardStats.pendingTransfers} Pending</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                  <CardHeader>
                    <CardTitle className="text-white">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <Button
                        onClick={() => setActiveMenu("money-transactions")}
                        className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                      >
                        Review Transfers
                      </Button>
                      <Button
                        onClick={() => setActiveMenu("token-management")}
                        className="w-full bg-purple-500 hover:bg-purple-600 text-white"
                      >
                        Manage Tokens
                      </Button>
                      <Button onClick={loadDashboardData} className="w-full bg-gray-600 hover:bg-gray-700 text-white">
                        Refresh Data
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {activeMenu === "token-management" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">TOKEN MANAGEMENT</h2>
                <div className="text-sm text-gray-400">
                  Total Tokens: {tokens.length} | Active: {tokens.filter((t) => t.is_active).length}
                </div>
              </div>

              {/* Token Management Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {tokens.map((token, index) => (
                  <Card key={token.id} className="bg-gray-800 border-gray-700">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                              index === 0
                                ? "bg-pink-500"
                                : index === 1
                                  ? "bg-green-500"
                                  : index === 2
                                    ? "bg-orange-500"
                                    : "bg-blue-500"
                            }`}
                          >
                            {token.symbol[0]}
                          </div>
                          <div>
                            <CardTitle className="text-white text-lg">{token.symbol}</CardTitle>
                            <p className="text-gray-400 text-sm">{token.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={token.is_active ? "default" : "secondary"}
                            className={
                              token.is_active
                                ? "bg-green-500/20 text-green-500 border-green-500/30"
                                : "bg-gray-500/20 text-gray-500 border-gray-500/30"
                            }
                          >
                            {token.is_active ? "Active" : "Inactive"}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleToggleTokenStatus(token.id)}
                            className="text-gray-400 hover:text-white p-1"
                          >
                            {token.is_active ? (
                              <ToggleRight className="w-5 h-5 text-green-500" />
                            ) : (
                              <ToggleLeft className="w-5 h-5 text-gray-500" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Price Management */}
                      <div className="bg-gray-700/50 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-gray-400 text-sm">Current Price</span>
                          <span className="text-gray-400 text-xs">
                            Updated: {new Date(token.updated_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {editingToken === `${token.id}-price` ? (
                            <div className="flex gap-2 flex-1">
                              <Input
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="bg-gray-600 border-gray-500 text-white flex-1"
                                type="number"
                                step="0.01"
                                placeholder="New price"
                              />
                              <Button
                                size="sm"
                                onClick={() => handleUpdateTokenPrice(token.id)}
                                className="bg-green-500 hover:bg-green-600"
                              >
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingToken(null)}
                                className="border-gray-600 text-gray-300"
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <>
                              <span className="text-white font-bold text-xl">₱{token.price.toFixed(2)}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => startEditingPrice(token)}
                                className="text-gray-400 hover:text-white p-1 ml-auto"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Supply Management */}
                      <div className="bg-gray-700/50 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-gray-400 text-sm">Total Supply</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {editingToken === `${token.id}-supply` ? (
                            <div className="flex gap-2 flex-1">
                              <Input
                                value={editSupply}
                                onChange={(e) => setEditSupply(e.target.value)}
                                className="bg-gray-600 border-gray-500 text-white flex-1"
                                placeholder="New supply"
                              />
                              <Button
                                size="sm"
                                onClick={() => handleUpdateTokenSupply(token.id)}
                                className="bg-green-500 hover:bg-green-600"
                              >
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingToken(null)}
                                className="border-gray-600 text-gray-300"
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <>
                              <span className="text-white font-bold text-lg">{token.supply.toLocaleString()}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => startEditingSupply(token)}
                                className="text-gray-400 hover:text-white p-1 ml-auto"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Token Stats */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-400">Market Value</p>
                          <p className="text-white font-semibold">₱{(token.price * token.supply).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Created</p>
                          <p className="text-white font-semibold">{new Date(token.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2 border-t border-gray-600">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleTokenStatus(token.id)}
                          className={`flex-1 ${
                            token.is_active
                              ? "border-yellow-600 text-yellow-500 hover:bg-yellow-500/10"
                              : "border-green-600 text-green-500 hover:bg-green-500/10"
                          }`}
                        >
                          {token.is_active ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteToken(token.id)}
                          className="border-red-600 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {tokens.length === 0 && (
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-12 text-center">
                    <Coins className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 text-lg mb-2">No tokens registered yet</p>
                    <p className="text-gray-500 text-sm">Create your first token from the Dashboard</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeMenu === "players" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">PLAYER MANAGEMENT</h2>
                <div className="text-sm text-gray-400">
                  Total Players: {players.length} | Total Balance: ₱
                  {players.reduce((sum, p) => sum + (p.balance || 0), 0).toLocaleString()}
                </div>
              </div>

              {/* Players Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {players.map((player, index) => (
                  <Card key={player.id} className="bg-gray-800 border-gray-700">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                              index % 4 === 0
                                ? "bg-pink-500"
                                : index % 4 === 1
                                  ? "bg-green-500"
                                  : index % 4 === 2
                                    ? "bg-orange-500"
                                    : "bg-blue-500"
                            }`}
                          >
                            {player.name[0]?.toUpperCase()}
                          </div>
                          <div>
                            <CardTitle className="text-white text-lg">{player.name}</CardTitle>
                            <p className="text-gray-400 text-sm">@{player.users?.username || "unknown"}</p>
                          </div>
                        </div>
                        <Badge className="bg-green-500/20 text-green-500 border-green-500/30">Active</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Balance Management */}
                      <div className="bg-gray-700/50 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-gray-400 text-sm">Current Balance</span>
                          <span className="text-gray-400 text-xs">
                            Joined: {new Date(player.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {editingPlayer === player.id ? (
                            <div className="flex gap-2 flex-1">
                              <Input
                                value={editBalance}
                                onChange={(e) => setEditBalance(e.target.value)}
                                className="bg-gray-600 border-gray-500 text-white flex-1"
                                type="number"
                                step="0.01"
                                placeholder="New balance"
                              />
                              <Button
                                size="sm"
                                onClick={() => handleUpdatePlayerBalance(player.id)}
                                className="bg-green-500 hover:bg-green-600"
                              >
                                Save
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingPlayer(null)}
                                className="border-gray-600 text-gray-300"
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <>
                              <span className="text-white font-bold text-xl">
                                ₱{player.balance?.toLocaleString() || "0"}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => startEditingBalance(player)}
                                className="text-gray-400 hover:text-white p-1 ml-auto"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Player Stats */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-400">Rakeback</p>
                          <p className="text-white font-semibold">₱{player.rakeback?.toLocaleString() || "0"}</p>
                        </div>
                        <div>
                          <p className="text-gray-400">Earnings</p>
                          <p className="text-green-500 font-semibold">₱{player.earnings?.toLocaleString() || "0"}</p>
                        </div>
                      </div>

                      {/* Contact Info */}
                      <div className="text-sm">
                        <p className="text-gray-400">Email</p>
                        <p className="text-white">{player.users?.email || "No email"}</p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2 border-t border-gray-600">
                        <Button
                          size="sm"
                          onClick={() => startTransfer(player.id)}
                          className="flex-1 bg-green-500 hover:bg-green-600 text-white"
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Transfer
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => startWithdraw(player.id)}
                          className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                        >
                          <TrendingUp className="w-4 h-4 mr-1" />
                          Withdraw
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeletePlayer(player.id)}
                          className="border-red-600 text-red-500 hover:bg-red-500/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {players.length === 0 && (
                <Card className="bg-gray-800 border-gray-700">
                  <CardContent className="p-12 text-center">
                    <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400 text-lg mb-2">No players found</p>
                    <p className="text-gray-500 text-sm">Players will appear here once they register</p>
                  </CardContent>
                </Card>
              )}

              {/* Transfer/Withdraw Modal */}
              {selectedPlayer && actionType && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                  <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 w-full max-w-md mx-4">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-white text-xl font-semibold">
                        {actionType === "transfer" ? "Transfer Money" : "Withdraw Money"}
                      </h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedPlayer(null)
                          setActionType(null)
                          setTransferAmount("")
                          setWithdrawAmount("")
                        }}
                        className="text-gray-400 hover:text-white"
                      >
                        ×
                      </Button>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label className="text-gray-400 text-sm mb-2 block">
                          Player: {players.find((p) => p.id === selectedPlayer)?.name}
                        </Label>
                        <Label className="text-gray-400 text-sm mb-3 block">
                          Current Balance: ₱
                          {players.find((p) => p.id === selectedPlayer)?.balance?.toLocaleString() || "0"}
                        </Label>
                      </div>

                      <div>
                        <Label className="text-gray-400 text-sm mb-2 block">
                          {actionType === "transfer" ? "Transfer Amount (₱)" : "Withdraw Amount (₱)"}
                        </Label>
                        <Input
                          value={actionType === "transfer" ? transferAmount : withdrawAmount}
                          onChange={(e) =>
                            actionType === "transfer"
                              ? setTransferAmount(e.target.value)
                              : setWithdrawAmount(e.target.value)
                          }
                          className="bg-gray-700 border-gray-600 text-white"
                          type="number"
                          step="0.01"
                          placeholder="Enter amount"
                        />
                      </div>

                      <div className="flex gap-3 pt-4">
                        <Button
                          variant="outline"
                          onClick={() => {
                            setSelectedPlayer(null)
                            setActionType(null)
                            setTransferAmount("")
                            setWithdrawAmount("")
                          }}
                          className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() =>
                            actionType === "transfer"
                              ? handleTransferToPlayer(selectedPlayer)
                              : handleWithdrawFromPlayer(selectedPlayer)
                          }
                          className={`flex-1 ${
                            actionType === "transfer"
                              ? "bg-green-500 hover:bg-green-600"
                              : "bg-orange-500 hover:bg-orange-600"
                          } text-white`}
                        >
                          {actionType === "transfer" ? "Transfer Money" : "Withdraw Money"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeMenu === "money-transactions" && <MoneyTransactions />}

          {activeMenu !== "dashboard" &&
            activeMenu !== "money-transactions" &&
            activeMenu !== "token-management" &&
            activeMenu !== "players" && (
              <div className="text-center py-12">
                <p className="text-gray-400 text-lg">
                  {activeMenu.charAt(0).toUpperCase() + activeMenu.slice(1).replace("-", " ")} section coming soon...
                </p>
              </div>
            )}
        </div>
      </div>
    </div>
  )
}
