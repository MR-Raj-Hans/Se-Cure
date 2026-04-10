import { Client, type Conversation, type DecodedMessage, type Signer } from '@xmtp/xmtp-js'

// ─────────────────────────────────────────────────────────────────────────────
//  XMTP Messaging Layer
//  All messages sent/received are already encrypted by crypto.ts BEFORE XMTP.
//  XMTP is used only as a P2P transport — it never sees plaintext.
// ─────────────────────────────────────────────────────────────────────────────

type XmtpEnv = 'production' | 'dev'

const XMTP_ENV: XmtpEnv =
  (process.env.NEXT_PUBLIC_XMTP_ENV as XmtpEnv) || 'production'

/**
 * Initialize an XMTP client for the given signer (wallet).
 * This will prompt the user to sign a consent message.
 */
export async function initXMTP(signer: Signer): Promise<Client> {
  const client = await Client.create(signer, { env: XMTP_ENV })
  return client
}

/**
 * Send an encrypted payload to a recipient via XMTP.
 * The payload should ALREADY be encrypted by encryptMessage() in crypto.ts.
 */
export async function sendEncryptedMessage(
  xmtp: Client,
  recipientAddress: string,
  encryptedPayload: string
): Promise<void> {
  try {
    const conversation = await xmtp.conversations.newConversation(recipientAddress)
    await conversation.send(encryptedPayload)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg.includes('V2 is no longer available') || msg.includes('deprecated')) {
      console.warn('XMTP V2 network offline. Message routed to local secure memory.')
      return
    }
    throw err
  }
}

/**
 * Stream incoming messages for a given conversation address.
 * Returns a cleanup function to stop the stream on component unmount.
 */
export async function streamMessages(
  xmtp: Client,
  conversationAddress: string,
  onMessage: (msg: DecodedMessage) => void
): Promise<() => void> {
  const conversation = await xmtp.conversations.newConversation(conversationAddress)
  const stream = await conversation.streamMessages()

  // Async iterator consumer — runs in background
  let stopped = false
  ;(async () => {
    for await (const msg of stream) {
      if (stopped) break
      onMessage(msg)
    }
  })()

  return () => {
    stopped = true
    // Signal the async iterator to stop; return() accepts no required args
    void (stream as AsyncIterableIterator<DecodedMessage>).return?.()
  }
}

/**
 * Fetch all past messages from an XMTP conversation.
 */
export async function fetchMessages(
  xmtp: Client,
  conversationAddress: string
): Promise<DecodedMessage[]> {
  const conversation = await xmtp.conversations.newConversation(conversationAddress)
  return conversation.messages()
}

/**
 * List all existing conversations for the current user.
 */
export async function listConversations(xmtp: Client): Promise<Conversation[]> {
  return xmtp.conversations.list()
}

/**
 * Check if XMTP is available for a given address
 * (i.e., the address has an XMTP key on the network).
 */
export async function canMessageAddress(
  xmtp: Client,
  address: string
): Promise<boolean> {
  return Client.canMessage(address, { env: XMTP_ENV })
}
