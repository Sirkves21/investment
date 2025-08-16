"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Gamepad2,
  DollarSign,
  RotateCcw,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  BarChart3,
  Download,
  FileText,
  FileSpreadsheet,
} from "lucide-react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
import { tokenService, playerService, transferService, playerTokenService } from "@/lib/database"
import { DashboardHeader } from "./dashboard-header"
import type { Token, Player, TransferRequest } from "@/lib/supabase"
import type { AuthUser } from "@/lib/auth"

interface PlayerDashboardProps {
  user: AuthUser
}

export function PlayerDashboard({ user }: PlayerDashboardProps) {
  const [selectedToken, setSelectedToken] = useState("")
  const [investAmount, setInvestAmount] = useState("")
  const [transferAmount, setTransferAmount] = useState("")
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [showExportModal, setShowExportModal] = useState(false)
  const [exportFormat, setExportFormat] = useState<"pdf" | "csv">("pdf")
  const [exportDateRange, setExportDateRange] = useState("30days")
  const [exportOptions, setExportOptions] = useState({
    includeTransactions: true,
    includeTokens: true,
    includePerformance: true,
    includeSummary: true,
  })
  const [availableTokens, setAvailableTokens] = useState<Token[]>([])
  const [playerData, setPlayerData] = useState<Player | null>(null)
  const [transferHistory, setTransferHistory] = useState<TransferRequest[]>([])
  const [playerTokens, setPlayerTokens] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPlayerData()
  }, [user.id])

  const loadPlayerData = async () => {
    try {
      setLoading(true)
      const [tokensData, player, transfers, playerTokensData] = await Promise.all([
        tokenService.getActiveTokens(),
        playerService.getPlayer(user.id).catch(() => null),
        transferService.getPlayerTransferRequests(user.id).catch(() => []),
        playerTokenService.getPlayerTokens(user.id).catch(() => []),
      ])

      setAvailableTokens(tokensData)
      setPlayerData(player)
      setTransferHistory(transfers)
      setPlayerTokens(playerTokensData)
    } catch (error) {
      console.error("Error loading player data:", error)
    } finally {
      setLoading(false)
    }
  }

  const totalPortfolioValue = playerTokens.reduce((sum, pt) => {
    const tokenValue = pt.owned * (pt.tokens?.price || 0)
    return sum + tokenValue
  }, 0)

  const handleSectionToggle = (section: string) => {
    if (activeSection === section) {
      setActiveSection(null)
    } else {
      setActiveSection(section)
    }
  }

  const handleTransferRequest = async () => {
    if (!transferAmount || !playerData || Number.parseFloat(transferAmount) < 100) {
      alert("Please enter a valid transfer amount (minimum ₱100)")
      return
    }

    try {
      const amount = Number.parseFloat(transferAmount)
      const fee = 5
      const netAmount = amount - fee

      await transferService.createTransferRequest({
        player_id: playerData.id,
        amount,
        transfer_fee: fee,
        net_amount: netAmount,
        destination: "PokerNex Game",
        status: "pending",
      })

      setTransferAmount("")
      await loadPlayerData()
      alert("Transfer request submitted! Waiting for admin approval.")
    } catch (error) {
      console.error("Error creating transfer request:", error)
      alert("Failed to submit transfer request. Please try again.")
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        )
      case "approved":
        return (
          <Badge variant="secondary" className="bg-green-500/20 text-green-500 border-green-500/30">
            <CheckCircle className="w-3 h-3 mr-1" />
            Approved
          </Badge>
        )
      case "rejected":
        return (
          <Badge variant="secondary" className="bg-red-500/20 text-red-500 border-red-500/30">
            <XCircle className="w-3 h-3 mr-1" />
            Rejected
          </Badge>
        )
      default:
        return null
    }
  }

  // Export functions
  const generateCSVReport = () => {
    const csvData = []

    // Add headers
    csvData.push(["Portfolio Report - Generated on", new Date().toLocaleDateString()])
    csvData.push([])

    if (exportOptions.includeSummary) {
      csvData.push(["PORTFOLIO SUMMARY"])
      csvData.push(["Total Portfolio Value", `₱${totalPortfolioValue.toLocaleString()}`])
      csvData.push(["Total Tokens Owned", playerTokens.length.toString()])
      csvData.push(["Account Balance", `₱${playerData?.balance?.toLocaleString() || "0"}`])
      csvData.push([])
    }

    if (exportOptions.includeTokens) {
      csvData.push(["TOKEN HOLDINGS"])
      csvData.push(["Symbol", "Name", "Owned", "Current Price", "Total Value"])
      playerTokens.forEach((pt) => {
        csvData.push([
          pt.tokens?.symbol || "",
          pt.tokens?.name || "",
          pt.owned.toString(),
          `₱${pt.tokens?.price?.toFixed(2) || "0.00"}`,
          `₱${(pt.owned * (pt.tokens?.price || 0)).toLocaleString()}`,
        ])
      })
      csvData.push([])
    }

    if (exportOptions.includeTransactions) {
      csvData.push(["TRANSACTION HISTORY"])
      csvData.push(["Date", "Amount", "Fee", "Net Amount", "Destination", "Status"])
      transferHistory.forEach((transfer) => {
        csvData.push([
          new Date(transfer.created_at).toLocaleString(),
          `₱${transfer.amount.toLocaleString()}`,
          `₱${transfer.transfer_fee}`,
          `₱${transfer.net_amount.toLocaleString()}`,
          transfer.destination,
          transfer.status,
        ])
      })
    }

    // Convert to CSV string
    const csvContent = csvData.map((row) => row.join(",")).join("\n")

    // Download CSV
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `portfolio-report-${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const generatePDFReport = () => {
    // Create a new window for PDF generation
    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Portfolio Report</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #ec4899; padding-bottom: 20px; }
        .section { margin-bottom: 30px; }
        .section h2 { color: #ec4899; border-bottom: 1px solid #ddd; padding-bottom: 10px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
        th { background-color: #f8f9fa; font-weight: bold; }
        .summary-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 20px; }
        .summary-card { border: 1px solid #ddd; padding: 15px; border-radius: 8px; }
        .positive { color: #10b981; }
        .negative { color: #ef4444; }
        .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; }
        @media print { body { margin: 0; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Portfolio Report</h1>
        <p>Generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
        <p>Player: ${playerData?.name || user.email}</p>
      </div>
      
      ${
        exportOptions.includeSummary
          ? `
      <div class="section">
        <h2>Portfolio Summary</h2>
        <div class="summary-grid">
          <div class="summary-card">
            <h3>Total Portfolio Value</h3>
            <p style="font-size: 24px; font-weight: bold;">₱${totalPortfolioValue.toLocaleString()}</p>
          </div>
          <div class="summary-card">
            <h3>Account Balance</h3>
            <p style="font-size: 24px; font-weight: bold;">₱${playerData?.balance?.toLocaleString() || "0"}</p>
          </div>
          <div class="summary-card">
            <h3>Tokens Owned</h3>
            <p style="font-size: 24px; font-weight: bold;">${playerTokens.length} Different Tokens</p>
          </div>
          <div class="summary-card">
            <h3>Total Earnings</h3>
            <p style="font-size: 24px; font-weight: bold;">₱${playerData?.earnings?.toLocaleString() || "0"}</p>
          </div>
        </div>
      </div>
      `
          : ""
      }
      
      <div class="footer">
        <p>This report was generated automatically by the PokerNex Player Dashboard</p>
        <p>For questions or support, please contact our customer service team</p>
      </div>
    </body>
    </html>
  `

    printWindow.document.write(htmlContent)
    printWindow.document.close()

    // Wait for content to load then print
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 500)
  }

  const handleExport = () => {
    if (exportFormat === "csv") {
      generateCSVReport()
    } else {
      generatePDFReport()
    }
    setShowExportModal(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    )
  }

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
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">BALANCE</p>
                  <p className="text-2xl font-bold text-white">₱ {playerData?.balance?.toLocaleString() || "0"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center">
                  <RotateCcw className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-gray-400 text-sm">RAKEBACK</p>
                  <p className="text-2xl font-bold text-white">₱ {playerData?.rakeback?.toLocaleString() || "0"}</p>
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
                  <p className="text-gray-400 text-sm">EARNINGS</p>
                  <p className="text-2xl font-bold text-white">₱ {playerData?.earnings?.toLocaleString() || "0"}</p>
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
                  <p className="text-gray-400 text-sm">PORTFOLIO</p>
                  <p className="text-2xl font-bold text-white">₱ {totalPortfolioValue.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Player Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Button
            className={`p-6 h-auto transition-colors ${
              activeSection === "deposit"
                ? "bg-pink-500 hover:bg-pink-600 text-white"
                : "border-gray-600 text-white hover:bg-gray-800 bg-transparent border"
            }`}
            onClick={() => handleSectionToggle("deposit")}
          >
            <div className="text-center">
              <DollarSign className="w-6 h-6 mx-auto mb-2" />
              <span>Deposit</span>
            </div>
          </Button>
          <Button
            className={`p-6 h-auto transition-colors ${
              activeSection === "withdraw"
                ? "bg-pink-500 hover:bg-pink-600 text-white"
                : "border-gray-600 text-white hover:bg-gray-800 bg-transparent border"
            }`}
            onClick={() => handleSectionToggle("withdraw")}
          >
            <div className="text-center">
              <TrendingUp className="w-6 h-6 mx-auto mb-2" />
              <span>Withdraw</span>
            </div>
          </Button>
          <Button
            className={`p-6 h-auto transition-colors ${
              activeSection === "game"
                ? "bg-pink-500 hover:bg-pink-600 text-white"
                : "border-gray-600 text-white hover:bg-gray-800 bg-transparent border"
            }`}
            onClick={() => handleSectionToggle("game")}
          >
            <div className="text-center">
              <Gamepad2 className="w-6 h-6 mx-auto mb-2" />
              <span>Play Game</span>
            </div>
          </Button>
          <Button
            className={`p-6 h-auto transition-colors ${
              activeSection === "tokens"
                ? "bg-pink-500 hover:bg-pink-600 text-white"
                : "border-gray-600 text-white hover:bg-gray-800 bg-transparent border"
            }`}
            onClick={() => handleSectionToggle("tokens")}
          >
            <div className="text-center">
              <BarChart3 className="w-6 h-6 mx-auto mb-2" />
              <span>Show Tokens</span>
            </div>
          </Button>
          <Button
            className={`p-6 h-auto transition-colors ${
              activeSection === "history"
                ? "bg-pink-500 hover:bg-pink-600 text-white"
                : "border-gray-600 text-white hover:bg-gray-800 bg-transparent border"
            }`}
            onClick={() => handleSectionToggle("history")}
          >
            <div className="text-center">
              <RotateCcw className="w-6 h-6 mx-auto mb-2" />
              <span>History</span>
            </div>
          </Button>
        </div>

        {/* Deposit Section */}
        {activeSection === "deposit" && (
          <div className="mb-8">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white text-xl">DEPOSIT FUNDS</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="deposit-amount" className="text-gray-400 text-sm">
                      Deposit Amount (₱)
                    </Label>
                    <Input
                      id="deposit-amount"
                      className="mt-1 bg-gray-700 border-gray-600 text-white"
                      placeholder="Enter amount to deposit"
                      type="number"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Button className="bg-gray-700 hover:bg-gray-600 text-white">GCash</Button>
                    <Button className="bg-gray-700 hover:bg-gray-600 text-white">PayMaya</Button>
                    <Button className="bg-gray-700 hover:bg-gray-600 text-white">Bank Transfer</Button>
                  </div>
                  <Button className="w-full bg-green-500 hover:bg-green-600 text-white">Proceed with Deposit</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Withdraw Section */}
        {activeSection === "withdraw" && (
          <div className="mb-8">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white text-xl">WITHDRAW FUNDS</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="withdraw-amount" className="text-gray-400 text-sm">
                      Withdrawal Amount (₱)
                    </Label>
                    <Input
                      id="withdraw-amount"
                      className="mt-1 bg-gray-700 border-gray-600 text-white"
                      placeholder="Enter amount to withdraw"
                      type="number"
                    />
                  </div>
                  <div className="text-sm text-gray-400">
                    <p>Available Balance: ₱{playerData?.balance?.toLocaleString() || "0"}</p>
                    <p>Minimum Withdrawal: ₱500</p>
                    <p>Processing Time: 1-3 business days</p>
                  </div>
                  <Button className="w-full bg-red-500 hover:bg-red-600 text-white">Request Withdrawal</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Game Section */}
        {activeSection === "game" && (
          <div className="mb-8">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white text-xl">POKERNEX GAME</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Token Investment */}
                  <div>
                    <h3 className="text-white text-lg mb-4">Available Tokens to Invest</h3>
                    <div className="space-y-3 mb-4">
                      {availableTokens.map((token) => (
                        <div
                          key={token.id}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                            selectedToken === token.id
                              ? "border-pink-500 bg-pink-500/10"
                              : "border-gray-600 hover:border-gray-500"
                          }`}
                          onClick={() => setSelectedToken(token.id)}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-white font-semibold">{token.symbol}</p>
                              <p className="text-gray-400 text-sm">{token.name}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-white">₱{token.price.toFixed(2)}</p>
                              <p className="text-green-500 text-sm">Active</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="invest-amount" className="text-gray-400 text-sm">
                          Investment Amount (₱)
                        </Label>
                        <Input
                          id="invest-amount"
                          value={investAmount}
                          onChange={(e) => setInvestAmount(e.target.value)}
                          className="mt-1 bg-gray-700 border-gray-600 text-white"
                          placeholder="Enter amount to invest"
                          type="number"
                        />
                      </div>
                      <Button
                        className="w-full bg-pink-500 hover:bg-pink-600 text-white"
                        disabled={!selectedToken || !investAmount}
                      >
                        Invest in Token
                      </Button>
                    </div>
                  </div>

                  {/* Transfer to PokerNex */}
                  <div>
                    <h3 className="text-white text-lg mb-4">Transfer to PokerNex Game</h3>
                    <div className="bg-gray-700 p-4 rounded-lg mb-4">
                      <div className="flex items-center gap-3 mb-3">
                        <Gamepad2 className="w-8 h-8 text-pink-500" />
                        <div>
                          <p className="text-white font-semibold">PokerNex</p>
                          <p className="text-gray-400 text-sm">Online Poker Platform</p>
                        </div>
                      </div>
                      <div className="text-sm text-gray-400">
                        <p>• Minimum transfer: ₱100</p>
                        <p>• Transfer fee: ₱5</p>
                        <p>• Requires admin approval</p>
                        <p>• Processing time: 5-10 minutes</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="transfer-amount" className="text-gray-400 text-sm">
                          Transfer Amount (₱)
                        </Label>
                        <Input
                          id="transfer-amount"
                          value={transferAmount}
                          onChange={(e) => setTransferAmount(e.target.value)}
                          className="mt-1 bg-gray-700 border-gray-600 text-white"
                          placeholder="Enter amount to transfer"
                          type="number"
                        />
                      </div>
                      <div className="text-sm text-gray-400">
                        <p>Available Balance: ₱{playerData?.balance?.toLocaleString() || "0"}</p>
                        <p>Transfer Fee: ₱5</p>
                        <p className="text-white">
                          You will receive: ₱
                          {transferAmount ? (Number.parseFloat(transferAmount) - 5).toFixed(2) : "0.00"}
                        </p>
                      </div>
                      <Button
                        className="w-full bg-green-500 hover:bg-green-600 text-white"
                        disabled={!transferAmount || Number.parseFloat(transferAmount) < 100}
                        onClick={handleTransferRequest}
                      >
                        Request Transfer to PokerNex
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tokens Section */}
        {activeSection === "tokens" && (
          <div className="mb-8">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="border-b border-gray-700">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-white text-xl">TOKEN PORTFOLIO</CardTitle>
                  <Button
                    onClick={() => setShowExportModal(true)}
                    className="bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export Report
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  {/* Portfolio Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center">
                      <p className="text-3xl font-bold text-white">₱{totalPortfolioValue.toLocaleString()}</p>
                      <p className="text-gray-400 text-sm">Total Portfolio Value</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-white">{playerTokens.length}</p>
                      <p className="text-gray-400 text-sm">Tokens Owned</p>
                    </div>
                    <div className="text-center">
                      <p className="text-3xl font-bold text-green-500">+0.0%</p>
                      <p className="text-gray-400 text-sm">24h Change</p>
                    </div>
                  </div>

                  {/* Token Holdings */}
                  <div>
                    <h3 className="text-white text-lg font-semibold mb-4">Your Token Holdings</h3>
                    <div className="space-y-3">
                      {playerTokens.map((pt) => (
                        <div key={pt.id} className="bg-gray-700/50 p-4 rounded-lg">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="text-white font-semibold">{pt.tokens?.symbol}</p>
                              <p className="text-gray-400 text-sm">{pt.tokens?.name}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-white font-bold">
                                ₱{(pt.owned * (pt.tokens?.price || 0)).toLocaleString()}
                              </p>
                              <p className="text-gray-400 text-sm">
                                {pt.owned} tokens @ ₱{pt.tokens?.price?.toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                      {playerTokens.length === 0 && (
                        <div className="text-center py-8">
                          <p className="text-gray-400">No tokens owned yet</p>
                          <p className="text-gray-500 text-sm">Start investing to build your portfolio</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* History Section */}
        {activeSection === "history" && (
          <div className="mb-8">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle className="text-white">TRANSACTION HISTORY</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {transferHistory.map((transfer) => (
                    <div key={transfer.id} className="bg-gray-700 p-3 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-white font-semibold">₱{transfer.amount.toLocaleString()}</p>
                            {getStatusBadge(transfer.status)}
                          </div>
                          <p className="text-gray-400 text-sm">{new Date(transfer.created_at).toLocaleString()}</p>
                          <p className="text-gray-400 text-sm">To: {transfer.destination}</p>
                          {transfer.status === "rejected" && transfer.rejection_reason && (
                            <p className="text-red-400 text-sm mt-1">Reason: {transfer.rejection_reason}</p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-gray-400 text-sm">Fee: ₱{transfer.transfer_fee}</p>
                          <p className="text-white text-sm">Net: ₱{transfer.net_amount.toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  {transferHistory.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-gray-400">No transaction history yet</p>
                      <p className="text-gray-500 text-sm">Your transfers will appear here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Player Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white">Account Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-400">Account Balance</span>
                  <span className="text-white">₱{playerData?.balance?.toLocaleString() || "0"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Total Earnings</span>
                  <span className="text-green-500">₱{playerData?.earnings?.toLocaleString() || "0"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Rakeback Earned</span>
                  <span className="text-white">₱{playerData?.rakeback?.toLocaleString() || "0"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Portfolio Value</span>
                  <span className="text-white">₱{totalPortfolioValue.toLocaleString()}</span>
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
                  onClick={() => handleSectionToggle("game")}
                  className="w-full bg-pink-500 hover:bg-pink-600 text-white"
                >
                  Transfer to Game
                </Button>
                <Button
                  onClick={() => handleSectionToggle("tokens")}
                  className="w-full bg-purple-500 hover:bg-purple-600 text-white"
                >
                  View Portfolio
                </Button>
                <Button onClick={loadPlayerData} className="w-full bg-gray-600 hover:bg-gray-700 text-white">
                  Refresh Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-white text-xl font-semibold">Export Portfolio Report</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowExportModal(false)}
                className="text-gray-400 hover:text-white"
              >
                ×
              </Button>
            </div>

            <div className="space-y-6">
              {/* Export Format */}
              <div>
                <Label className="text-gray-400 text-sm mb-3 block">Export Format</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant={exportFormat === "pdf" ? "default" : "outline"}
                    className={`flex items-center gap-2 ${
                      exportFormat === "pdf"
                        ? "bg-pink-500 hover:bg-pink-600 text-white"
                        : "border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
                    }`}
                    onClick={() => setExportFormat("pdf")}
                  >
                    <FileText className="w-4 h-4" />
                    PDF Report
                  </Button>
                  <Button
                    variant={exportFormat === "csv" ? "default" : "outline"}
                    className={`flex items-center gap-2 ${
                      exportFormat === "csv"
                        ? "bg-pink-500 hover:bg-pink-600 text-white"
                        : "border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
                    }`}
                    onClick={() => setExportFormat("csv")}
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    CSV Data
                  </Button>
                </div>
              </div>

              {/* Date Range */}
              <div>
                <Label className="text-gray-400 text-sm mb-3 block">Report Period</Label>
                <select
                  value={exportDateRange}
                  onChange={(e) => setExportDateRange(e.target.value)}
                  className="w-full bg-gray-700 border border-gray-600 text-white rounded-lg px-3 py-2"
                >
                  <option value="7days">Last 7 Days</option>
                  <option value="30days">Last 30 Days</option>
                  <option value="90days">Last 90 Days</option>
                  <option value="all">All Time</option>
                </select>
              </div>

              {/* Export Options */}
              <div>
                <Label className="text-gray-400 text-sm mb-3 block">Include in Report</Label>
                <div className="space-y-3">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={exportOptions.includeSummary}
                      onChange={(e) => setExportOptions((prev) => ({ ...prev, includeSummary: e.target.checked }))}
                      className="w-4 h-4 text-pink-500 bg-gray-700 border-gray-600 rounded focus:ring-pink-500"
                    />
                    <span className="text-gray-300 text-sm">Portfolio Summary</span>
                  </label>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={exportOptions.includeTokens}
                      onChange={(e) => setExportOptions((prev) => ({ ...prev, includeTokens: e.target.checked }))}
                      className="w-4 h-4 text-pink-500 bg-gray-700 border-gray-600 rounded focus:ring-pink-500"
                    />
                    <span className="text-gray-300 text-sm">Token Holdings</span>
                  </label>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={exportOptions.includeTransactions}
                      onChange={(e) => setExportOptions((prev) => ({ ...prev, includeTransactions: e.target.checked }))}
                      className="w-4 h-4 text-pink-500 bg-gray-700 border-gray-600 rounded focus:ring-pink-500"
                    />
                    <span className="text-gray-300 text-sm">Transaction History</span>
                  </label>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={exportOptions.includePerformance}
                      onChange={(e) => setExportOptions((prev) => ({ ...prev, includePerformance: e.target.checked }))}
                      className="w-4 h-4 text-pink-500 bg-gray-700 border-gray-600 rounded focus:ring-pink-500"
                    />
                    <span className="text-gray-300 text-sm">Performance Metrics</span>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowExportModal(false)}
                  className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-700 bg-transparent"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleExport}
                  className="flex-1 bg-pink-500 hover:bg-pink-600 text-white flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export {exportFormat.toUpperCase()}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
