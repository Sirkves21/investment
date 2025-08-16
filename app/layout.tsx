import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "PokerNex Dashboard",
  description: "Multi-role dashboard for PokerNex platform",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Prevent MetaMask connection attempts
              if (typeof window !== 'undefined') {
                window.addEventListener('error', function(e) {
                  if (e.message && e.message.toLowerCase().includes('metamask')) {
                    e.preventDefault();
                    e.stopPropagation();
                    console.log('MetaMask error prevented:', e.message);
                  }
                });
                
                window.addEventListener('unhandledrejection', function(e) {
                  if (e.reason && e.reason.toString().toLowerCase().includes('metamask')) {
                    console.log('MetaMask promise rejection prevented:', e.reason);
                  }
                });
              }
            `,
          }}
        />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  )
}
