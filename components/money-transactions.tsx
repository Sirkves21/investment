"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useState, useEffect } from "react"
import { Clock, CheckCircle, XCircle } from "lucide-react"
import { transferService } from "@/lib/database"

export function MoneyTransactions() {
  const [transferRequests, setTransferRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTransferRequests()
  }, [])

  const loadTransferRequests = async () => {
    try {
      setLoading(true)
      const data = await transferService.getAllTransferRequests()
      setTransferRequests(data || [])
    } catch (error) {
      console.error("Error loading transfer requests:", error)
      setTransferRequests([])
      // Don't show alert for missing tables, just log the error
    } finally {
      setLoading(false)
    }
  }

  const handleApproveTransfer = async (transferId: string) => {
    try {
      await transferService.updateTransferRequest(transferId, {
        status: "approved",
      })
      await loadTransferRequests()
    } catch (error) {
      console.error("Error approving transfer:", error)
      alert("Failed to approve transfer. Database may not be properly configured.")
    }
  }

  const handleRejectTransfer = async (transferId: string, reason = "Admin rejected") => {
    try {
      await transferService.updateTransferRequest(transferId, {
        status: "rejected",
        rejection_reason: reason,
      })
      await loadTransferRequests()
    } catch (error) {
      console.error("Error rejecting transfer:", error)
      alert("Failed to reject transfer. Database may not be properly configured.")
    }
  }

  const pendingRequests = transferRequests.filter((req) => req.status === "pending")
  const totalPendingAmount = pendingRequests.reduce((sum, req) => sum + (req.amount || 0), 0)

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

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading transfer requests...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-white">TRANSFER APPROVAL REQUESTS</h1>
        <div className="text-lg text-blue-400">
          Total Pending: <span className="font-bold">₱{totalPendingAmount.toLocaleString()}</span>
        </div>
      </div>

      {/* Transfer Requests */}
      <div className="space-y-6">
        {transferRequests.map((request) => (
          <Card key={request.id} className="bg-gray-800 border-gray-700">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-white font-bold text-lg">{request.players?.name || "Unknown Player"}</h3>
                    <span className="text-gray-400 text-sm">ID: {request.player_id}</span>
                    {getStatusBadge(request.status)}
                  </div>
                  <p className="text-gray-400 text-sm">Requested: {new Date(request.created_at).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-4xl font-bold text-white">₱{request.amount?.toLocaleString()}</p>
                  <p className="text-gray-400 text-sm">Fee: ₱{request.transfer_fee}</p>
                  <p className="text-green-500 text-sm font-semibold">Net: ₱{request.net_amount?.toLocaleString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Destination</p>
                  <p className="text-white font-semibold">{request.destination}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Player Balance</p>
                  <p className="text-white font-semibold">₱{request.players?.balance?.toLocaleString() || "0"}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Balance After Transfer</p>
                  <p
                    className={`font-semibold ${
                      (request.players?.balance || 0) - request.amount >= 0 ? "text-green-500" : "text-red-500"
                    }`}
                  >
                    ₱{((request.players?.balance || 0) - request.amount).toLocaleString()}
                  </p>
                </div>
              </div>

              {request.status === "pending" && (
                <div className="flex gap-4">
                  <Button
                    onClick={() => handleApproveTransfer(request.id)}
                    className="bg-green-500 hover:bg-green-600 text-white flex-1 py-3"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve Transfer
                  </Button>
                  <Button
                    onClick={() => handleRejectTransfer(request.id, "Insufficient balance verification")}
                    className="bg-red-500 hover:bg-red-600 text-white flex-1 py-3"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject Transfer
                  </Button>
                </div>
              )}

              {request.status === "approved" && (
                <div className="bg-green-500/20 border border-green-500/30 p-3 rounded-lg">
                  <p className="text-green-400 text-sm flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Transfer approved and processed successfully
                  </p>
                </div>
              )}

              {request.status === "rejected" && request.rejection_reason && (
                <div className="bg-red-500/20 border border-red-500/30 p-3 rounded-lg">
                  <p className="text-red-400 text-sm">
                    <strong>Rejection Reason:</strong> {request.rejection_reason}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {transferRequests.length === 0 && (
          <Card className="bg-gray-800 border-gray-700">
            <CardContent className="p-12 text-center">
              <p className="text-gray-400 text-lg">No transfer requests at this time</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Summary Statistics */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6 text-center">
            <p className="text-2xl font-bold text-yellow-500">{pendingRequests.length}</p>
            <p className="text-gray-400 text-sm">Pending Requests</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6 text-center">
            <p className="text-2xl font-bold text-green-500">
              {transferRequests.filter((req) => req.status === "approved").length}
            </p>
            <p className="text-gray-400 text-sm">Approved Today</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6 text-center">
            <p className="text-2xl font-bold text-red-500">
              {transferRequests.filter((req) => req.status === "rejected").length}
            </p>
            <p className="text-gray-400 text-sm">Rejected Today</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-6 text-center">
            <p className="text-2xl font-bold text-white">₱{totalPendingAmount.toLocaleString()}</p>
            <p className="text-gray-400 text-sm">Total Pending Amount</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
