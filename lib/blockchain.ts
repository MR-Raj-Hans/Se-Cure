import { ethers, BrowserProvider, Contract, type Signer } from 'ethers'
import { CONTRACT_ADDRESS, CONTRACT_ABI } from './contract'

// ─────────────────────────────────────────────────────────────────────────────
//  Blockchain Interaction Layer — CipherLinkIdentity Contract
// ─────────────────────────────────────────────────────────────────────────────

function getReadContract(provider: BrowserProvider) {
  return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider)
}

function getWriteContract(signer: Signer) {
  return new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer)
}

/**
 * Register a new public key on the CipherLinkIdentity contract.
 * Called only once per wallet, on first use.
 */
export async function registerPublicKey(
  signer: Signer,
  pubKeyBase64: string
): Promise<ethers.TransactionResponse> {
  const contract = getWriteContract(signer)
  const tx = await contract.register(pubKeyBase64)
  return tx
}

/**
 * Update the registered public key (called during key rotation).
 */
export async function updatePublicKey(
  signer: Signer,
  pubKeyBase64: string
): Promise<ethers.TransactionResponse> {
  const contract = getWriteContract(signer)
  const tx = await contract.updateKey(pubKeyBase64)
  return tx
}

/**
 * Look up the public key of any address from the blockchain.
 * Returns null if the address has not registered.
 */
export async function getPublicKey(
  provider: BrowserProvider,
  address: string
): Promise<string | null> {
  try {
    const contract = getReadContract(provider)
    const key: string = await contract.getKey(address)
    return key && key.length > 0 ? key : null
  } catch {
    return null
  }
}

/**
 * Check if an address has a registered public key.
 */
export async function isRegistered(
  provider: BrowserProvider,
  address: string
): Promise<boolean> {
  try {
    const contract = getReadContract(provider)
    return await contract.isRegistered(address)
  } catch {
    return false
  }
}

/**
 * Get the registration timestamp of an address.
 */
export async function getRegistrationTime(
  provider: BrowserProvider,
  address: string
): Promise<number | null> {
  try {
    const contract = getReadContract(provider)
    const ts: bigint = await contract.registeredAt(address)
    return ts > BigInt(0) ? Number(ts) : null
  } catch {
    return null
  }
}

/**
 * Get an ethers BrowserProvider from MetaMask.
 */
export function getBrowserProvider(): BrowserProvider {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask is not installed')
  }
  return new BrowserProvider(window.ethereum as ethers.Eip1193Provider)
}

/**
 * Get an ethers Signer from MetaMask.
 */
export async function getSigner(): Promise<Signer> {
  const provider = getBrowserProvider()
  return provider.getSigner()
}
