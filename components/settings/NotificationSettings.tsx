'use client'

import { useState, useEffect } from 'react'
import { saveSettings, loadSettings } from '@/lib/emotion-store'

// ─────────────────────────────────────────────────────────────────────────────
//  NotificationSettings — Message alerts, sounds, DND
// ─────────────────────────────────────────────────────────────────────────────

interface NotifConfig {
  messageNotifs:  boolean
  soundEffects:   boolean
  dndEnabled:     boolean
  dndStart:       string
  dndEnd:         string
}

const DEFAULT: NotifConfig = {
  messageNotifs: true,
  soundEffects:  true,
  dndEnabled:    false,
  dndStart:      '22:00',
  dndEnd:        '08:00',
}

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

export default function NotificationSettings() {
  const [cfg, setCfg] = useState<NotifConfig>(DEFAULT)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    loadSettings('notifications').then((p) => { if (p) setCfg({ ...DEFAULT, ...(p as Partial<NotifConfig>) }) })
  }, [])

  const save = async (updated: NotifConfig) => {
    setCfg(updated)
    await saveSettings('notifications', updated)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
          Notifications
        </h2>
        {saved && <span className="text-xs" style={{ color: 'var(--accent-2)' }}>✓ Saved</span>}
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Alerts</h3>
        <div className="glass-panel p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Message Notifications</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Show notification for new messages</p>
            </div>
            <Toggle checked={cfg.messageNotifs} onChange={(v) => save({ ...cfg, messageNotifs: v })} id="notif-messages" />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Sound Effects</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Play sounds for incoming messages</p>
            </div>
            <Toggle checked={cfg.soundEffects} onChange={(v) => save({ ...cfg, soundEffects: v })} id="notif-sounds" />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Do Not Disturb</h3>
        <div className="glass-panel p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Enable DND Schedule</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Silence notifications during set hours</p>
            </div>
            <Toggle checked={cfg.dndEnabled} onChange={(v) => save({ ...cfg, dndEnabled: v })} id="notif-dnd" />
          </div>
          {cfg.dndEnabled && (
            <div className="flex gap-4">
              <div className="flex-1">
                <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Start</p>
                <input type="time" value={cfg.dndStart}
                  onChange={(e) => save({ ...cfg, dndStart: e.target.value })}
                  className="glass-input w-full px-3 py-2 text-sm" id="dnd-start" />
              </div>
              <div className="flex-1">
                <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>End</p>
                <input type="time" value={cfg.dndEnd}
                  onChange={(e) => save({ ...cfg, dndEnd: e.target.value })}
                  className="glass-input w-full px-3 py-2 text-sm" id="dnd-end" />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="glass-panel p-4" style={{ background: 'rgba(251,191,36,0.05)', borderColor: 'rgba(251,191,36,0.15)' }}>
        <p className="text-xs" style={{ color: '#fbbf24' }}>
          ⚠ Browser notifications require permission. Click your browser's address bar → allow notifications for this site.
        </p>
      </div>
    </div>
  )
}
