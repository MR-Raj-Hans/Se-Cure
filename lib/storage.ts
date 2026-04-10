import { openDB, type IDBPDatabase } from 'idb'

// ─────────────────────────────────────────────────────────────────────────────
//  Se-Cure IndexedDB Storage Layer
//  DB: 'cipherlink-db' v1
//  Stores: 'keys', 'messages', 'contacts'
// ─────────────────────────────────────────────────────────────────────────────

const DB_NAME    = 'cipherlink-db'
const DB_VERSION = 2

export interface KeyRecord {
  id:                'userKey'
  encryptedPrivateKey: string // base64(salt | iv | ciphertext) from password.ts
  publicKey:           string // base64 encoded public key
  createdAt:           number
}

export interface MessageRecord {
  id?:                   number  // auto-increment
  conversationId:        string  // lowercased "address1-address2" sorted
  sender:                string  // wallet address
  encryptedPayload:      string  // base64 payload from crypto.ts
  decryptedText:         string  // decrypted text (cached for display)
  timestamp:             number  // unix ms
  sessionKeyFingerprint: string  // 8-char hex
  xmtpId?:               string  // XMTP message ID for dedup
}

export interface ContactRecord {
  address:   string  // wallet address (primary key)
  nickname?: string
  publicKey: string  // base64 on-chain public key (cached)
  lastSeen:  number  // unix ms
  addedAt:   number  // unix ms
}

type DB = IDBPDatabase<{
  keys:     { key: string; value: KeyRecord }
  messages: { key: number; value: MessageRecord; indexes: { conversationId: string } }
  contacts: { key: string; value: ContactRecord }
}>

let dbInstance: DB | null = null

async function getDB(): Promise<DB> {
  if (dbInstance) return dbInstance

  dbInstance = await openDB<{
    keys:     { key: string; value: KeyRecord }
    messages: { key: number; value: MessageRecord; indexes: { conversationId: string } }
    contacts: { key: string; value: ContactRecord }
  }>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Key store
      if (!db.objectStoreNames.contains('keys')) {
        db.createObjectStore('keys', { keyPath: 'id' })
      }

      // Messages store with conversationId index
      if (!db.objectStoreNames.contains('messages')) {
        const msgStore = db.createObjectStore('messages', {
          keyPath:       'id',
          autoIncrement: true,
        })
        msgStore.createIndex('conversationId', 'conversationId', { unique: false })
      }

      // Contacts store
      if (!db.objectStoreNames.contains('contacts')) {
        db.createObjectStore('contacts', { keyPath: 'address' })
      }

      // Settings store (v2)
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' })
      }

      // Emotion log store (v2)
      if (!db.objectStoreNames.contains('emotion-log')) {
        db.createObjectStore('emotion-log', { keyPath: 'id', autoIncrement: true })
      }

      // Journal store (v2)
      if (!db.objectStoreNames.contains('journal')) {
        db.createObjectStore('journal', { keyPath: 'id', autoIncrement: true })
      }

      // Sessions store (v2)
      if (!db.objectStoreNames.contains('sessions')) {
        db.createObjectStore('sessions', { keyPath: 'id', autoIncrement: true })
      }

      // Activity store (v2)
      if (!db.objectStoreNames.contains('activity')) {
        db.createObjectStore('activity', { keyPath: 'id', autoIncrement: true })
      }

      // Profile store (v2)
      if (!db.objectStoreNames.contains('profile')) {
        db.createObjectStore('profile', { keyPath: 'id' })
      }
    },
  }) as DB

  return dbInstance
}

// ─── Key Operations ───────────────────────────────────────────────────────────

export async function savePrivateKey(
  encryptedPrivateKey: string,
  publicKey: string
): Promise<void> {
  const db = await getDB()
  await db.put('keys', {
    id:                'userKey',
    encryptedPrivateKey,
    publicKey,
    createdAt:         Date.now(),
  })
}

export async function loadKeyRecord(): Promise<KeyRecord | undefined> {
  const db = await getDB()
  return db.get('keys', 'userKey')
}

export async function clearKeys(): Promise<void> {
  const db = await getDB()
  await db.delete('keys', 'userKey')
}

// ─── Message Operations ───────────────────────────────────────────────────────

/**
 * Build a canonical conversation ID from two wallet addresses (sorted, lowercase).
 */
export function buildConversationId(addr1: string, addr2: string): string {
  return [addr1.toLowerCase(), addr2.toLowerCase()].sort().join('-')
}

export async function saveMessage(msg: Omit<MessageRecord, 'id'>): Promise<void> {
  const db = await getDB()

  // Check for dedup by xmtpId
  if (msg.xmtpId) {
    const all = await db.getAllFromIndex('messages', 'conversationId', msg.conversationId)
    const exists = all.some((m) => m.xmtpId === msg.xmtpId)
    if (exists) return
  }

  await db.add('messages', msg)
}

export async function getMessages(conversationId: string): Promise<MessageRecord[]> {
  const db = await getDB()
  const msgs = await db.getAllFromIndex('messages', 'conversationId', conversationId)
  return msgs.sort((a, b) => a.timestamp - b.timestamp)
}

export async function clearMessagesByConversation(conversationId: string): Promise<void> {
  const db = await getDB()
  const all = await db.getAllFromIndex('messages', 'conversationId', conversationId)
  const tx  = db.transaction('messages', 'readwrite')
  for (const msg of all) {
    if (msg.id !== undefined) tx.store.delete(msg.id)
  }
  await tx.done
}

// ─── Contact Operations ───────────────────────────────────────────────────────

export async function saveContact(contact: ContactRecord): Promise<void> {
  const db = await getDB()
  await db.put('contacts', { ...contact, address: contact.address.toLowerCase() })
}

export async function getContact(address: string): Promise<ContactRecord | undefined> {
  const db = await getDB()
  return db.get('contacts', address.toLowerCase())
}

export async function getContacts(): Promise<ContactRecord[]> {
  const db = await getDB()
  const contacts = await db.getAll('contacts')
  return contacts.sort((a, b) => b.lastSeen - a.lastSeen)
}

export async function clearAllData(): Promise<void> {
  const db = await getDB()
  await db.clear('keys')
  await db.clear('messages')
  await db.clear('contacts')
}
