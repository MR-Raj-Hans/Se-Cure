'use client'

import { useState, useEffect } from 'react'
import { X, Plus } from 'lucide-react'
import { saveSettings, loadSettings, getEmotionLog } from '@/lib/emotion-store'
import ParentalControls from './ParentalControls'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from 'recharts'

// ─────────────────────────────────────────────────────────────────────────────
//  AISettings — AI features + emotion + moderation + trusted contact
// ─────────────────────────────────────────────────────────────────────────────

interface AIConfig {
  emotionAwareness:    boolean
  moderationEnabled:   boolean
  aiEnhancedDetection: boolean
  categoriesEnabled:   string[]
  trustedContact:      string
  apiKeyPresent:       boolean
}

const DEFAULT_AI: AIConfig = {
  emotionAwareness:    true,
  moderationEnabled:   true,
  aiEnhancedDetection: true,
  categoriesEnabled:   ['hate_speech', 'explicit', 'violence', 'spam', 'phishing'],
  trustedContact:      '',
  apiKeyPresent:       false,
}

const CATEGORIES = [
  { id: 'hate_speech', label: 'Hate Speech',       color: '#ef4444' },
  { id: 'explicit',    label: 'Explicit Content',   color: '#f97316' },
  { id: 'violence',    label: 'Violence',           color: '#fbbf24' },
  { id: 'spam',        label: 'Spam',               color: '#60a5fa' },
  { id: 'phishing',    label: 'Phishing',           color: '#a78bfa' },
]

function Toggle({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button id={id} onClick={() => onChange(!checked)} className="relative flex-shrink-0 transition-all duration-300"
      style={{ width: '44px', height: '24px', borderRadius: '100px',
        background: checked ? 'var(--accent-2)' : 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer' }}>
      <span className="absolute top-1 transition-all duration-300"
        style={{ left: checked ? '22px' : '2px', width: '16px', height: '16px',
          borderRadius: '50%', background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
    </button>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{title}</h3>
      <div className="glass-panel p-4 flex flex-col gap-4">{children}</div>
    </div>
  )
}

export default function AISettings() {
  const [cfg, setCfg]           = useState<AIConfig>(DEFAULT_AI)
  const [wordInput, setWordInput] = useState('')
  const [blockedWords, setBlockedWords] = useState<string[]>([])
  const [moodData, setMoodData] = useState<{ day: string; intensity: number; emotion: string }[]>([])

  useEffect(() => {
    loadSettings('ai-config').then((p) => { if (p) setCfg({ ...DEFAULT_AI, ...(p as Partial<AIConfig>) }) })
    loadSettings('blocked-words').then((b) => { if (Array.isArray(b)) setBlockedWords(b as string[]) })
    getEmotionLog(7).then((log) => {
      const grouped: Record<string, { sum: number; count: number; emotion: string }> = {}
      log.forEach((r) => {
        const day = new Date(r.timestamp).toLocaleDateString('en', { weekday: 'short' })
        if (!grouped[day]) grouped[day] = { sum: 0, count: 0, emotion: r.emotion }
        grouped[day].sum   += r.intensity
        grouped[day].count += 1
        grouped[day].emotion = r.emotion
      })
      setMoodData(Object.entries(grouped).map(([day, d]) => ({
        day, intensity: Math.round((d.sum / d.count) * 100) / 100, emotion: d.emotion,
      })))
    })
  }, [])

  const save = async (updated: AIConfig) => {
    setCfg(updated)
    await saveSettings('ai-config', updated)
  }

  const addWord = async () => {
    const w = wordInput.trim().toLowerCase()
    if (!w || blockedWords.includes(w)) return
    const next = [...blockedWords, w]
    setBlockedWords(next)
    setWordInput('')
    await saveSettings('blocked-words', next)
  }

  const removeWord = async (w: string) => {
    const next = blockedWords.filter((x) => x !== w)
    setBlockedWords(next)
    await saveSettings('blocked-words', next)
  }

  const toggleCategory = async (id: string) => {
    const cats = cfg.categoriesEnabled.includes(id)
      ? cfg.categoriesEnabled.filter((c) => c !== id)
      : [...cfg.categoriesEnabled, id]
    save({ ...cfg, categoriesEnabled: cats })
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
        AI &amp; Safety
      </h2>

      <Section title="AI Features">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Emotion Awareness</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Detect emotional tone in conversations</p>
          </div>
          <Toggle checked={cfg.emotionAwareness} onChange={(v) => save({ ...cfg, emotionAwareness: v })} id="ai-emotion-toggle" />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Content Moderation</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Screen messages before sending</p>
          </div>
          <Toggle checked={cfg.moderationEnabled} onChange={(v) => save({ ...cfg, moderationEnabled: v })} id="ai-moderation-toggle" />
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>AI-Enhanced Detection</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Use Claude API in addition to word list</p>
          </div>
          <Toggle checked={cfg.aiEnhancedDetection} onChange={(v) => save({ ...cfg, aiEnhancedDetection: v })} id="ai-enhanced-toggle" />
        </div>
      </Section>

      <Section title="Blocked Words">
        <div className="flex gap-2">
          <input value={wordInput} onChange={(e) => setWordInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addWord()}
            placeholder="Add word + Enter" className="glass-input flex-1 px-3 py-2 text-xs" id="blocked-word-input" />
          <button onClick={addWord} className="p-2 rounded-xl transition-all hover:scale-110"
            style={{ background: 'var(--accent-1-subtle, rgba(124,92,252,0.1))', color: 'var(--accent-1)', border: '1px solid var(--accent-1-border, rgba(124,92,252,0.3))' }}>
            <Plus size={14} />
          </button>
        </div>
        {blockedWords.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {blockedWords.map((w) => (
              <span key={w} className="flex items-center gap-1 px-2 py-1 rounded-full text-xs"
                style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
                {w}
                <button onClick={() => removeWord(w)} className="hover:scale-125 transition-transform"><X size={10} /></button>
              </span>
            ))}
          </div>
        )}
      </Section>

      <Section title="Moderation Categories">
        <div className="flex flex-col gap-2">
          {CATEGORIES.map((cat) => (
            <label key={cat.id} className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={cfg.categoriesEnabled.includes(cat.id)}
                onChange={() => toggleCategory(cat.id)} className="hidden" id={`cat-${cat.id}`} />
              <div className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 transition-all"
                style={{
                  background: cfg.categoriesEnabled.includes(cat.id) ? cat.color : 'transparent',
                  border: `2px solid ${cat.color}`,
                }}>
                {cfg.categoriesEnabled.includes(cat.id) && <span className="text-white text-[10px] font-bold">✓</span>}
              </div>
              <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{cat.label}</span>
            </label>
          ))}
        </div>
      </Section>

      <Section title="Trusted Contact">
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          If emotion AI detects distress, this contact can receive a check-in message (requires your confirmation).
        </p>
        <input value={cfg.trustedContact} onChange={(e) => save({ ...cfg, trustedContact: e.target.value })}
          placeholder="0x... trusted wallet address" className="glass-input w-full px-3 py-2 text-sm" id="trusted-contact-input" />
      </Section>

      {/* Mood chart */}
      {moodData.length > 0 && (
        <Section title="7-Day Mood History">
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Private — never leaves your device.</p>
          <div style={{ height: '120px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moodData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <YAxis domain={[0, 1]} tick={{ fontSize: 10, fill: 'var(--text-muted)' }} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-glow)', borderRadius: '8px', fontSize: '11px' }}
                  formatter={(v: number) => [v.toFixed(2), 'Intensity']}
                />
                <Line type="monotone" dataKey="intensity" stroke="var(--accent-1)" strokeWidth={2} dot={{ fill: 'var(--accent-1)', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Section>
      )}

      {/* Parental controls subsection */}
      <ParentalControls />
    </div>
  )
}
