// Global type augmentations for Se-Cure

interface Window {
  // MetaMask / injected Ethereum provider
  ethereum?: {
    request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
    on: (event: string, handler: (...args: unknown[]) => void) => void
    off: (event: string, handler: (...args: unknown[]) => void) => void
    isMetaMask?: boolean
    selectedAddress?: string | null
    chainId?: string
  }
}
