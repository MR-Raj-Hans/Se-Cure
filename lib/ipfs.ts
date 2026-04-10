// ─────────────────────────────────────────────────────────────────────────────
//  IPFS Utility — Upload and retrieve large encrypted message payloads
//  Falls back to public gateway if no Infura credentials are set
// ─────────────────────────────────────────────────────────────────────────────

const IPFS_GATEWAY = 'https://ipfs.io/ipfs/'
const INFURA_IPFS_ENDPOINT = 'https://ipfs.infura.io:5001'

function getHeaders(): HeadersInit {
  const projectId     = process.env.NEXT_PUBLIC_IPFS_PROJECT_ID
  const projectSecret = process.env.NEXT_PUBLIC_IPFS_PROJECT_SECRET

  if (projectId && projectSecret) {
    const auth = btoa(`${projectId}:${projectSecret}`)
    return { Authorization: `Basic ${auth}` }
  }
  return {}
}

/**
 * Upload binary data to IPFS.
 * @param data  Raw bytes to upload
 * @returns IPFS CID string
 */
export async function uploadToIPFS(data: Uint8Array): Promise<string> {
  const headers = getHeaders()
  const formData = new FormData()
  // Copy into a guaranteed plain ArrayBuffer — buffer.slice() may return
  // SharedArrayBuffer which is not a valid BlobPart in strict TS
  const plainBuffer = new ArrayBuffer(data.byteLength)
  new Uint8Array(plainBuffer).set(data)
  formData.append('file', new Blob([plainBuffer]))

  const response = await fetch(`${INFURA_IPFS_ENDPOINT}/api/v0/add`, {
    method:  'POST',
    headers,
    body:    formData,
  })

  if (!response.ok) {
    throw new Error(`IPFS upload failed: ${response.statusText}`)
  }

  const result = await response.json()
  return result.Hash as string
}

/**
 * Retrieve data from IPFS by CID.
 * @param cid  IPFS content identifier
 * @returns Raw bytes
 */
export async function fetchFromIPFS(cid: string): Promise<Uint8Array> {
  const url = `${IPFS_GATEWAY}${cid}`
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`IPFS fetch failed for CID ${cid}: ${response.statusText}`)
  }

  const buffer = await response.arrayBuffer()
  return new Uint8Array(buffer)
}

/**
 * Check if IPFS is configured (Infura credentials set).
 */
export function isIPFSConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_IPFS_PROJECT_ID &&
    process.env.NEXT_PUBLIC_IPFS_PROJECT_SECRET
  )
}
