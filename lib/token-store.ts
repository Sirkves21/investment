// Global token store for managing token data across components
export interface Token {
  symbol: string
  name: string
  price: number
  change: string
  owned: number
  value: number
  supply: number
  isActive: boolean
  createdAt: string
  lastUpdated: string
}

class TokenStore {
  private tokens: Token[] = [
    {
      symbol: "PKX",
      name: "PokerNex Token",
      price: 0.5,
      change: "+5.2%",
      owned: 2500,
      value: 1250,
      supply: 1000000,
      isActive: true,
      createdAt: "2024-01-01",
      lastUpdated: new Date().toISOString(),
    },
    {
      symbol: "GTK",
      name: "Game Token",
      price: 1.25,
      change: "+2.8%",
      owned: 800,
      value: 1000,
      supply: 500000,
      isActive: true,
      createdAt: "2024-01-02",
      lastUpdated: new Date().toISOString(),
    },
    {
      symbol: "LCK",
      name: "Lucky Token",
      price: 0.75,
      change: "-1.5%",
      owned: 1200,
      value: 900,
      supply: 750000,
      isActive: true,
      createdAt: "2024-01-03",
      lastUpdated: new Date().toISOString(),
    },
    {
      symbol: "WIN",
      name: "Winner Token",
      price: 2.0,
      change: "+8.1%",
      owned: 300,
      value: 600,
      supply: 250000,
      isActive: true,
      createdAt: "2024-01-04",
      lastUpdated: new Date().toISOString(),
    },
  ]

  private listeners: Array<() => void> = []

  getTokens(): Token[] {
    return [...this.tokens]
  }

  getActiveTokens(): Token[] {
    return this.tokens.filter((token) => token.isActive)
  }

  updateTokenPrice(symbol: string, newPrice: number): void {
    const tokenIndex = this.tokens.findIndex((token) => token.symbol === symbol)
    if (tokenIndex !== -1) {
      const oldPrice = this.tokens[tokenIndex].price
      const changePercent = ((newPrice - oldPrice) / oldPrice) * 100

      this.tokens[tokenIndex] = {
        ...this.tokens[tokenIndex],
        price: newPrice,
        value: this.tokens[tokenIndex].owned * newPrice,
        change: changePercent >= 0 ? `+${changePercent.toFixed(1)}%` : `${changePercent.toFixed(1)}%`,
        lastUpdated: new Date().toISOString(),
      }

      this.notifyListeners()
    }
  }

  updateTokenSupply(symbol: string, newSupply: number): void {
    const tokenIndex = this.tokens.findIndex((token) => token.symbol === symbol)
    if (tokenIndex !== -1) {
      this.tokens[tokenIndex] = {
        ...this.tokens[tokenIndex],
        supply: newSupply,
        lastUpdated: new Date().toISOString(),
      }

      this.notifyListeners()
    }
  }

  addToken(tokenData: Omit<Token, "createdAt" | "lastUpdated" | "value" | "change">): void {
    const newToken: Token = {
      ...tokenData,
      value: tokenData.owned * tokenData.price,
      change: "+0.0%",
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    }

    this.tokens.push(newToken)
    this.notifyListeners()
  }

  toggleTokenStatus(symbol: string): void {
    const tokenIndex = this.tokens.findIndex((token) => token.symbol === symbol)
    if (tokenIndex !== -1) {
      this.tokens[tokenIndex] = {
        ...this.tokens[tokenIndex],
        isActive: !this.tokens[tokenIndex].isActive,
        lastUpdated: new Date().toISOString(),
      }

      this.notifyListeners()
    }
  }

  deleteToken(symbol: string): void {
    this.tokens = this.tokens.filter((token) => token.symbol !== symbol)
    this.notifyListeners()
  }

  subscribe(listener: () => void): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  private notifyListeners(): void {
    this.listeners.forEach((listener) => listener())
  }
}

export const tokenStore = new TokenStore()
