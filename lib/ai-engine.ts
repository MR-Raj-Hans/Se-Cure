// ─────────────────────────────────────────────────────────────────────────────
//  CipherLink AI Engine — Client-side helpers that call server API routes
//  All actual AI processing is server-side (never exposes ANTHROPIC_API_KEY)
// ─────────────────────────────────────────────────────────────────────────────

export type EmotionType = 'happy' | 'sad' | 'angry' | 'anxious' | 'stressed' | 'neutral' | 'excited' | 'grief'
export type EmotionAction = 'none' | 'suggest' | 'alert' | 'emergency'

export interface EmotionResult {
  emotion:    EmotionType
  intensity:  number
  suggestion: string
  action:     EmotionAction
}

export interface ModerationResult {
  flagged:    boolean
  category:   string | null
  confidence: number
  reason?:    string
}

export type ModerationCategory = 'hate_speech' | 'explicit' | 'violence' | 'spam' | 'phishing'

// ─── Emotion Detection ────────────────────────────────────────────────────────

export async function detectEmotion(
  messages: string[],
  userName: string = 'the user'
): Promise<EmotionResult> {
  try {
    const res = await fetch('/api/ai/emotion', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: messages.slice(-5), userName }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json() as EmotionResult
  } catch {
    // Graceful degradation
    return { emotion: 'neutral', intensity: 0, suggestion: '', action: 'none' }
  }
}

// ─── Content Moderation ───────────────────────────────────────────────────────

export async function moderateMessage(
  message:     string,
  blockedWords: string[],
  categories:  ModerationCategory[]
): Promise<ModerationResult> {
  // Step 1: fast local word matching (no API cost)
  const lower = message.toLowerCase()
  for (const word of blockedWords) {
    if (lower.includes(word.toLowerCase())) {
      return { flagged: true, category: 'blocked-word', confidence: 1.0, reason: `Contains blocked word: "${word}"` }
    }
  }

  // Step 2: AI-powered check (skip if no categories or message too short)
  if (categories.length === 0 || message.trim().length < 3) {
    return { flagged: false, category: null, confidence: 0 }
  }

  try {
    const res = await fetch('/api/ai/moderate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, categories }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json() as ModerationResult
  } catch {
    return { flagged: false, category: null, confidence: 0 }
  }
}

// ─── Parental Controls Classifier ────────────────────────────────────────────

export async function classifyForParentalControls(
  message: string
): Promise<{ safe: boolean; reason: string }> {
  try {
    const res = await fetch('/api/ai/parental', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch {
    return { safe: true, reason: '' }
  }
}

// ─── Utility: Emotion → Color ─────────────────────────────────────────────────

export function emotionToColor(emotion: EmotionType): string {
  const map: Record<EmotionType, string> = {
    happy:   '#22c55e',
    excited: '#a855f7',
    neutral: '#60a5fa',
    anxious: '#fb923c',
    stressed: '#facc15',
    sad:     '#f43f5e',
    angry:   '#ef4444',
    grief:   '#94a3b8',
  }
  return map[emotion] ?? '#60a5fa'
}

export function emotionToEmoji(emotion: EmotionType): string {
  const map: Record<EmotionType, string> = {
    happy:   '😊',
    excited: '🎉',
    neutral: '😐',
    anxious: '😰',
    stressed: '😓',
    sad:     '😢',
    angry:   '😠',
    grief:   '💙',
  }
  return map[emotion] ?? '😐'
}
