'use client'

import { useState, useEffect } from 'react'
import { saveSettings, loadSettings } from '@/lib/emotion-store'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from 'recharts'

// ─────────────────────────────────────────────────────────────────────────────
//  ParentalControls — PIN-protected settings for child safety
// ─────────────────────────────────────────────────────────────────────────────

async function sha256(text: string): Promise<string> {
  const encoder = new TextEncoder()
  const data    = encoder.encode(text)
  const hash    = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

interface ParentalConfig {
  pinHash:         string | null
  safeMode:        boolean
  blockExplicit:   boolean
  blockViolence:   boolean
  blockProfanity:  boolean
  allowedOnly:     boolean
  screenTimeLimit: number // minutes, 0 = disabled
  whitelist:       string[]
}

const DEFAULT_PC: ParentalConfig = {
  pinHash: null, safeMode: false, blockExplicit: false,
  blockViolence: false, blockProfanity: false, allowedOnly: false,
  screenTimeLimit: 0, whitelist: [],
}

function Toggle({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button id={id} onClick={() => onChange(!checked)} className="relative flex-shrink-0 transition-all duration-300"
      style={{ width: '44px', height: '24px', borderRadius: '100px',
        background: checked ? '#f43f5e' : 'rgba(255,255,255,0.1)', border: 'none', cursor: 'pointer' }}>
      <span className="absolute top-1 transition-all duration-300"
        style={{ left: checked ? '22px' : '2px', width: '16px', height: '16px',
          borderRadius: '50%', background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
    </button>
  )
}

export default function ParentalControls() {
  const [cfg, setCfg]           = useState<ParentalConfig>(DEFAULT_PC)
  const [unlocked, setUnlocked] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [newPin, setNewPin]     = useState('')
  const [pinError, setPinError] = useState('')
  const [wlInput, setWlInput]   = useState('')
  const [collapsed, setCollapsed] = useState(true)

  useEffect(() => {
    loadSettings('parental-controls').then((p) => {
      if (p) setCfg({ ...DEFAULT_PC, ...(p as Partial<ParentalConfig>) })
    })
  }, [])

  const save = async (updated: ParentalConfig) => {
    setCfg(updated)
    await saveSettings('parental-controls', updated)
  }

  const unlock = async () => {
    if (!cfg.pinHash) { setUnlocked(true); return }
    const hash = await sha256(pinInput)
    if (hash === cfg.pinHash) { setUnlocked(true); setPinError('') }
    else { setPinError('Incorrect PIN') }
    setPinInput('')
  }

  const setPin = async () => {
    if (newPin.length !== 6 || !/^\d{6}$/.test(newPin)) {
      setPinError('PIN must be exactly 6 digits')
      return
    }
    const hash = await sha256(newPin)
    save({ ...cfg, pinHash: hash })
    setNewPin('')
    setPinError('')
  }

  const set = <K extends keyof ParentalConfig>(key: K, val: ParentalConfig[K]) =>
    save({ ...cfg, [key]: val })

  const addWhitelist = async () => {
    const addr = wlInput.trim().toLowerCase()
    if (!addr || cfg.whitelist.includes(addr)) return
    save({ ...cfg, whitelist: [...cfg.whitelist, addr] })
    setWlInput('')
  }

  const removeWhitelist = (addr: string) =>
    save({ ...cfg, whitelist: cfg.whitelist.filter((a) => a !== addr) })

  return (
    <div className="flex flex-col gap-3">
      <button onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all"
        style={{ background: 'rgba(244,63,94,0.08)', color: '#f43f5e', border: '1px solid rgba(244,63,94,0.2)' }}
        id="parental-toggle-btn">
        <span>🔒 Parental Controls</span>
        <span>{collapsed ? '▼' : '▲'}</span>
      </button>

      {!collapsed && (
        <div className="glass-panel p-4 flex flex-col gap-4" style={{ border: '1px solid rgba(244,63,94,0.2)' }}>
          {/* PIN gate */}
          {!unlocked ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                {cfg.pinHash ? 'Enter PIN to modify parental controls' : 'Set a 6-digit PIN to protect these settings'}
              </p>
              {cfg.pinHash ? (
                <div className="flex gap-2">
                  <input type="password" maxLength={6} value={pinInput} onChange={(e) => setPinInput(e.target.value)}
                    placeholder="______" className="glass-input flex-1 px-3 py-2 text-sm tracking-widest text-center"
                    id="parental-pin-input" />
                  <button onClick={unlock} className="btn-primary px-4 py-2 text-sm">Unlock</button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input type="password" maxLength={6} value={newPin} onChange={(e) => setNewPin(e.target.value)}
                    placeholder="6-digit PIN" className="glass-input flex-1 px-3 py-2 text-sm tracking-widest text-center"
                    id="parental-new-pin-input" />
                  <button onClick={setPin} className="btn-primary px-4 py-2 text-sm">Set PIN</button>
                </div>
              )}
              {pinError && <p className="text-xs" style={{ color: '#f43f5e' }}>{pinError}</p>}
            </div>
          ) : (
            <>
              {/* Controls */}
              <div className="flex flex-col gap-3">
                {[
                  { key: 'safeMode',       label: 'Safe Mode',              desc: 'Enable all filters at once' },
                  { key: 'blockExplicit',  label: 'Block Explicit Content', desc: 'AI-powered explicit detection' },
                  { key: 'blockViolence',  label: 'Block Violence',         desc: 'Filter graphic violence' },
                  { key: 'blockProfanity', label: 'Block Profanity',        desc: 'Detect adult language' },
                  { key: 'allowedOnly',    label: 'Allowed Contacts Only',  desc: 'Only receive from whitelist' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.label}</p>
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.desc}</p>
                    </div>
                    <Toggle checked={cfg[item.key as keyof ParentalConfig] as boolean}
                      onChange={(v) => set(item.key as keyof ParentalConfig, v as any)}
                      id={`parental-${item.key}`} />
                  </div>
                ))}
              </div>

              {/* Screen time */}
              <div>
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>
                  Screen Time Limit: {cfg.screenTimeLimit === 0 ? 'Disabled' : `${cfg.screenTimeLimit} min/day`}
                </p>
                <input type="range" min={0} max={480} step={15} value={cfg.screenTimeLimit}
                  onChange={(e) => set('screenTimeLimit', parseInt(e.target.value))}
                  className="w-full" id="parental-screen-time" style={{ accentColor: '#f43f5e' }} />
              </div>

              {/* Whitelist */}
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Contact Whitelist</p>
                <div className="flex gap-2">
                  <input value={wlInput} onChange={(e) => setWlInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addWhitelist()}
                    placeholder="0x... address" className="glass-input flex-1 px-3 py-2 text-xs" id="parental-whitelist-input" />
                  <button onClick={addWhitelist} className="px-3 py-2 rounded-xl text-xs"
                    style={{ background: 'rgba(244,63,94,0.1)', color: '#f43f5e', border: '1px solid rgba(244,63,94,0.2)' }}>
                    Add
                  </button>
                </div>
                {cfg.whitelist.map((addr) => (
                  <div key={addr} className="flex items-center justify-between px-3 py-1.5 rounded-lg"
                    style={{ background: 'rgba(244,63,94,0.06)', border: '1px solid rgba(244,63,94,0.15)' }}>
                    <code className="text-xs font-mono truncate" style={{ color: '#f87171' }}>{addr}</code>
                    <button onClick={() => removeWhitelist(addr)} className="hover:scale-110 transition-transform ml-2"
                      style={{ color: '#f87171' }}>✕</button>
                  </div>
                ))}
              </div>

              <button onClick={() => setUnlocked(false)}
                className="text-xs self-start px-3 py-1.5 rounded-lg transition-all hover:opacity-70"
                style={{ color: 'var(--text-muted)', background: 'rgba(255,255,255,0.05)' }}>
                🔒 Lock
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
