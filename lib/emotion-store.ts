// ─────────────────────────────────────────────────────────────────────────────
//  Emotion Store — Local emotion log + journal (IndexedDB, never leaves device)
// ─────────────────────────────────────────────────────────────────────────────

import type { EmotionType } from './ai-engine'

export interface EmotionReading {
  id?:       number
  emotion:   EmotionType
  intensity: number
  timestamp: number
}

export interface JournalEntry {
  id?:       number
  text:      string
  timestamp: number
}

// ─── Emotion Log ──────────────────────────────────────────────────────────────

export async function saveEmotionReading(emotion: EmotionType, intensity: number): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    if (db.objectStoreNames.contains('emotion-log')) {
      await db.add('emotion-log', { emotion, intensity, timestamp: Date.now() })
    }
  } catch { /* silent */ }
}

export async function getEmotionLog(days = 7): Promise<EmotionReading[]> {
  if (typeof window === 'undefined') return []
  try {
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    if (!db.objectStoreNames.contains('emotion-log')) return []
    const all = await db.getAll('emotion-log') as EmotionReading[]
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
    return all.filter((r) => r.timestamp >= cutoff).sort((a, b) => a.timestamp - b.timestamp)
  } catch {
    return []
  }
}

// ─── Journal ──────────────────────────────────────────────────────────────────

export async function saveJournalEntry(text: string): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    if (db.objectStoreNames.contains('journal')) {
      await db.add('journal', { text, timestamp: Date.now() })
    }
  } catch { /* silent */ }
}

export async function getJournalEntries(): Promise<JournalEntry[]> {
  if (typeof window === 'undefined') return []
  try {
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    if (!db.objectStoreNames.contains('journal')) return []
    const all = await db.getAll('journal') as JournalEntry[]
    return all.sort((a, b) => b.timestamp - a.timestamp)
  } catch {
    return []
  }
}

export async function deleteJournalEntry(id: number): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    if (db.objectStoreNames.contains('journal')) {
      await db.delete('journal', id)
    }
  } catch { /* silent */ }
}

// ─── Settings helpers ─────────────────────────────────────────────────────────

export async function saveSettings(key: string, value: unknown): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    if (db.objectStoreNames.contains('settings')) {
      await db.put('settings', { id: key, value })
    }
  } catch { /* silent */ }
}

export async function loadSettings(key: string): Promise<unknown> {
  if (typeof window === 'undefined') return undefined
  try {
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    if (!db.objectStoreNames.contains('settings')) return undefined
    const rec = await db.get('settings', key) as { id: string; value: unknown } | undefined
    return rec?.value
  } catch {
    return undefined
  }
}
