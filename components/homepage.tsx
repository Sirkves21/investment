"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Trophy, TrendingUp, Star, Play, Download, Globe, X } from "lucide-react"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"

interface HomepageProps {
  onAuthSuccess?: () => void
}

export function Homepage({ onAuthSuccess }: HomepageProps) {
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<"login" | "register">("login")

  const handleSignInClick = () => {
    setAuthMode("login")
    setShowAuthModal(true)
  }

  const handleGetStartedClick = () => {
    setAuthMode("register")
    setShowAuthModal(true)
  }

  const handleAuthSuccess = () => {
    setShowAuthModal(false)
    onAuthSuccess?.()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white overflow-hidden">
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-md">
            <Button
              variant="ghost"
              size="sm"
              className="absolute -top-12 right-0 text-white hover:bg-white/10"
              onClick={() => setShowAuthModal(false)}
            >
              <X className="w-5 h-5" />
            </Button>
            {authMode === "login" ? (
              <LoginForm onSuccess={handleAuthSuccess} onSwitchToRegister={() => setAuthMode("register")} />
            ) : (
              <RegisterForm onSuccess={handleAuthSuccess} onSwitchToLogin={() => setAuthMode("login")} />
            )}
          </div>
        </div>
      )}

      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-32 h-32 bg-purple-500/20 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-pink-500/20 rounded-full blur-lg animate-bounce"></div>
        <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-blue-500/20 rounded-full blur-2xl animate-pulse"></div>
        <div className="absolute bottom-40 right-1/3 w-28 h-28 bg-cyan-500/20 rounded-full blur-xl animate-bounce"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
              <span className="text-black font-bold text-xl">P</span>
            </div>
            <span className="text-2xl font-bold">
              Poker<span className="text-yellow-400">Nex</span>
            </span>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 bg-transparent"
              onClick={handleSignInClick}
            >
              Sign In
            </Button>
            <Button
              className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black hover:from-yellow-500 hover:to-orange-600"
              onClick={handleGetStartedClick}
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 bg-clip-text text-transparent">
              PokerNex
            </h1>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Your <span className="text-yellow-400 font-semibold">Poker</span> in the{" "}
              <span className="text-pink-400 font-semibold">NFT</span>!
            </p>
            <p className="text-gray-400 max-w-3xl mx-auto mb-8">
              Introducing PokerNex, the revolutionary app that replicates the game with simplicity and excitement.
              Whether you're a seasoned pro or a novice looking to learn, PokerNex makes playing and winning easier than
              ever. Dive into a world where modern gameplay meets strategic depth, and experience the thrill of victory.
            </p>
          </div>

          {/* Download Buttons */}
          <div className="flex justify-center space-x-4 mb-12">
            <Button className="bg-black text-white hover:bg-gray-800 flex items-center space-x-2">
              <Download className="w-5 h-5" />
              <span>Google Play</span>
            </Button>
            <Button className="bg-black text-white hover:bg-gray-800 flex items-center space-x-2">
              <Download className="w-5 h-5" />
              <span>App Store</span>
            </Button>
            <Button className="bg-gray-800 text-white hover:bg-gray-700 flex items-center space-x-2">
              <Globe className="w-5 h-5" />
              <span>Web Browser</span>
            </Button>
          </div>
        </div>
      </section>

      {/* Live Stats Section */}
      <section className="relative z-10 px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {/* Top Jackpot Winner */}
            <Card className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <Trophy className="w-8 h-8 text-yellow-400" />
                  <h3 className="text-xl font-bold text-yellow-400">Top Jackpot Winner</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Player:</span>
                    <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">PokerKing2024</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Amount:</span>
                    <span className="text-2xl font-bold text-yellow-400">$125,750</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Game:</span>
                    <span className="text-white">Texas Hold'em</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Token Price */}
            <Card className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-green-500/30 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <TrendingUp className="w-8 h-8 text-green-400" />
                  <h3 className="text-xl font-bold text-green-400">Token Price</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">PNX Token:</span>
                    <span className="text-2xl font-bold text-green-400">$0.0847</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">24h Change:</span>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30">+12.5%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Market Cap:</span>
                    <span className="text-white">$2.4M</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Player Earnings */}
            <Card className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <Star className="w-8 h-8 text-purple-400" />
                  <h3 className="text-xl font-bold text-purple-400">Top Player Earnings</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Player:</span>
                    <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">AceHunter</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">This Month:</span>
                    <span className="text-2xl font-bold text-purple-400">$89,320</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Games Won:</span>
                    <span className="text-white">247</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Game Modes Section */}
      <section className="relative z-10 px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-yellow-400">Game Modes</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {/* Row 1 */}
            <Card className="bg-gradient-to-br from-blue-600 to-blue-800 border-blue-500/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">NLH</div>
                <div className="text-blue-200 text-sm">NO LIMIT HOLD'EM</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-600 to-purple-800 border-purple-500/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">6+</div>
                <div className="text-purple-200 text-sm">6+HOLD'EM</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-600 to-red-800 border-red-500/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">PLO</div>
                <div className="text-red-200 text-sm">POT LIMIT OMAHA</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-indigo-600 to-indigo-800 border-indigo-500/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">AOF</div>
                <div className="text-indigo-200 text-sm">ALL IN OR FOLD</div>
              </CardContent>
            </Card>

            {/* Row 2 */}
            <Card className="bg-gradient-to-br from-pink-600 to-pink-800 border-pink-500/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">AFO</div>
                <div className="text-pink-200 text-sm">ALL IN OR FOLD OMAHA</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-600 to-orange-800 border-orange-500/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">MẬU BINH</div>
                <div className="text-orange-200 text-sm">VIETNAM 13 POKER</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-teal-600 to-teal-800 border-teal-500/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">OFC</div>
                <div className="text-teal-200 text-sm">OPEN FACE CHINESE POKER</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-cyan-600 to-cyan-800 border-cyan-500/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">十三支</div>
                <div className="text-cyan-200 text-sm">TAIWAN 13 POKER</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-gradient-to-br from-red-700 to-red-900 border-red-600/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">Pusoy</div>
                <div className="text-red-200 text-sm">PINOY 13 POKER</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-700 to-blue-900 border-blue-600/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">MIXED</div>
                <div className="text-blue-200 text-sm">HOLDEM & OMAHA</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-600 to-green-800 border-green-500/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">LUCKY 6</div>
                <div className="text-green-200 text-sm">MALAY POKER</div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-gray-600 to-gray-800 border-gray-500/30 hover:scale-105 transition-transform cursor-pointer">
              <CardContent className="p-4 text-center">
                <div className="text-white font-bold text-lg mb-2">Poker Master</div>
                <div className="text-gray-200 text-sm">CLASSIC POKER</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-6 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            Ready to Play?
          </h2>
          <p className="text-xl text-gray-300 mb-8">Join thousands of players and start your poker journey today!</p>
          <Button
            size="lg"
            className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black hover:from-yellow-500 hover:to-orange-600 text-xl px-8 py-4"
            onClick={handleGetStartedClick}
          >
            <Play className="w-6 h-6 mr-2" />
            Start Playing Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex justify-center space-x-6 mb-4">
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              About
            </a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              FAQ
            </a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              Support
            </a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors">
              Terms
            </a>
          </div>
          <p className="text-gray-500">© 2024 PokerNex. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
