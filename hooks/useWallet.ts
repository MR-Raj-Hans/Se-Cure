'use client'

import { useAccount, useConnect, useDisconnect, useChainId, useSwitchChain } from 'wagmi'
import { injected } from 'wagmi'
import { polygonAmoy } from 'wagmi/chains'
import { POLYGON_AMOY_CHAIN_ID } from '@/lib/contract'

// ─────────────────────────────────────────────────────────────────────────────
//  useWallet — Wallet connection state and control
// ─────────────────────────────────────────────────────────────────────────────

export function useWallet() {
  const { address, isConnected, isConnecting, isDisconnected } = useAccount()
  const { connect, isPending: isConnectPending } = useConnect()
  const { disconnect } = useDisconnect()
  const chainId = useChainId()
  const { switchChain, isPending: isSwitching } = useSwitchChain()

  const isCorrectNetwork = chainId === POLYGON_AMOY_CHAIN_ID

  const connectWallet = () => {
    connect({ connector: injected({ target: 'metaMask' }) })
  }

  const switchToPolygonAmoy = () => {
    switchChain({ chainId: polygonAmoy.id })
  }

  const truncatedAddress = address
    ? `${address.slice(0, 6)}…${address.slice(-4)}`
    : null

  return {
    address,
    truncatedAddress,
    isConnected,
    isConnecting: isConnecting || isConnectPending,
    isDisconnected,
    chainId,
    isCorrectNetwork,
    isSwitching,
    connectWallet,
    switchToPolygonAmoy,
    disconnect,
  }
}
