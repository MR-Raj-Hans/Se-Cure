import type { Metadata } from 'next'
import './globals.css'
import { Web3Provider } from './providers'
import ThemeInitializer from '@/components/ThemeInitializer'

export const metadata: Metadata = {
  title: 'Se-Cure — Decentralized Encrypted Messaging',
  description:
    'Zero-trust, zero-server, zero-plaintext messaging on Polygon. Identity on blockchain, E2E encryption via TweetNaCl, P2P transport via XMTP.',
  keywords: ['encrypted messaging', 'web3', 'decentralized', 'blockchain', 'privacy'],
  openGraph: {
    title: 'Se-Cure',
    description: 'Decentralized encrypted messaging powered by blockchain identity',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body
        className="antialiased"
        style={{ backgroundColor: 'var(--bg-base)', color: 'var(--text-primary)' }}
      >
        <Web3Provider>
          <ThemeInitializer />
          {children}
        </Web3Provider>
      </body>
    </html>
  )
}
