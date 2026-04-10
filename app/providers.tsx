'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider, createConfig, http, injected } from 'wagmi'
import { polygonAmoy } from 'wagmi/chains'
import type { ReactNode } from 'react'

const polygonAmoyChain = {
  ...polygonAmoy,
  rpcUrls: {
    default: {
      http: [process.env.NEXT_PUBLIC_POLYGON_AMOY_RPC || 'https://rpc-amoy.polygon.technology'],
    },
  },
}

export const wagmiConfig = createConfig({
  chains: [polygonAmoyChain],
  connectors: [
    // injected() works with MetaMask and any EIP-1193 wallet without extra peer deps
    injected({ target: 'metaMask' }),
  ],
  transports: {
    [polygonAmoy.id]: http(
      process.env.NEXT_PUBLIC_POLYGON_AMOY_RPC || 'https://rpc-amoy.polygon.technology'
    ),
  },
})

const queryClient = new QueryClient()

export function Web3Provider({ children }: { children: ReactNode }) {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </WagmiProvider>
  )
}
