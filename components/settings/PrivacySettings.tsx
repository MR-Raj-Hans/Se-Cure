'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { saveSettings, loadSettings } from '@/lib/emotion-store'

// ─────────────────────────────────────────────────────────────────────────────
//  PrivacySettings — Visibility controls, block list, data retention
// ─────────────────────────────────────────────────────────────────────────────

interface PrivacyConfig {
  lastSeen:         'everyone' | 'nobody'
  readReceipts:     boolean
  onlineStatus:     boolean
  profilePhoto:     'everyone' | 'contacts' | 'nobody'
  messageRequests:  'everyone' | 'registered' | 'nobody'
  allowStrangers:   boolean
  messageRetention: 'forever' | '30d' | '7d' | '24h'
  localBackup:      boolean
  disappearing:     'off' | '24h' | '7d' | '30d'
}

const DEFAULT: PrivacyConfig = {
  lastSeen:         'everyone',
  readReceipts:     true,
  onlineStatus:     true,
  profilePhoto:     'everyone',
  messageRequests:  'everyone',
  allowStrangers:   true,
  messageRetention: 'forever',
  localBackup:      false,
  disappearing:     'off',
}

function Toggle({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button
      id={id}
      onClick={() => onChange(!checked)}
      className="relative flex-shrink-0 transition-all duration-300"
      style={{
        width: '44px', height: '24px',
        borderRadius: '100px',
        background: checked ? 'var(--accent-2)' : 'rgba(255,255,255,0.1)',
        border: 'none', cursor: 'pointer',
      }}
    >
      <span
        className="absolute top-1 transition-all duration-300"
        style={{
          left:         checked ? '22px' : '2px',
          width:        '16px', height: '16px',
          borderRadius: '50%',
          background:   'white',
          boxShadow:    '0 1px 3px rgba(0,0,0,0.3)',
        }}
      />
    </button>
  )
}

function SettingRow({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</p>
        {desc && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{desc}</p>}
      </div>
      {children}
    </div>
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

export default function PrivacySettings() {
  const [cfg, setCfg]           = useState<PrivacyConfig>(DEFAULT)
  const [blockInput, setBlockInput] = useState('')
  const [blockList, setBlockList]   = useState<string[]>([])
  const [saved, setSaved]       = useState(false)

  useEffect(() => {
    loadSettings('privacy').then((p) => { if (p) setCfg({ ...DEFAULT, ...(p as Partial<PrivacyConfig>) }) })
    loadSettings('blockList').then((b) => { if (Array.isArray(b)) setBlockList(b) })
  }, [])

  const save = async (updated: PrivacyConfig) => {
    setCfg(updated)
    await saveSettings('privacy', updated)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  const addBlock = async () => {
    const addr = blockInput.trim().toLowerCase()
    if (!addr || blockList.includes(addr)) return
    const next = [...blockList, addr]
    setBlockList(next)
    setBlockInput('')
    await saveSettings('blockList', next)
  }

  const removeBlock = async (addr: string) => {
    const next = blockList.filter((a) => a !== addr)
    setBlockList(next)
    await saveSettings('blockList', next)
  }

  const set = <K extends keyof PrivacyConfig>(key: K, val: PrivacyConfig[K]) =>
    save({ ...cfg, [key]: val })

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
          Privacy
        </h2>
        {saved && <span className="text-xs" style={{ color: 'var(--accent-2)' }}>✓ Saved</span>}
      </div>

      <Section title="Visibility Controls">
        <SettingRow label="Last Seen" desc="Who can see when you were last active">
          <select value={cfg.lastSeen} onChange={(e) => set('lastSeen', e.target.value as any)}
            className="glass-input px-3 py-1.5 text-xs" id="privacy-last-seen">
            <option value="everyone">Everyone</option>
            <option value="nobody">Nobody</option>
          </select>
        </SettingRow>
        <SettingRow label="Read Receipts" desc="Let others know when you've read their messages">
          <Toggle checked={cfg.readReceipts} onChange={(v) => set('readReceipts', v)} id="privacy-read-receipts" />
        </SettingRow>
        <SettingRow label="Online Status" desc="Show green dot to your contacts">
          <Toggle checked={cfg.onlineStatus} onChange={(v) => set('onlineStatus', v)} id="privacy-online-status" />
        </SettingRow>
        <SettingRow label="Profile Photo" desc="Who can see your profile picture">
          <select value={cfg.profilePhoto} onChange={(e) => set('profilePhoto', e.target.value as any)}
            className="glass-input px-3 py-1.5 text-xs" id="privacy-profile-photo">
            <option value="everyone">Everyone</option>
            <option value="contacts">My Contacts</option>
            <option value="nobody">Nobody</option>
          </select>
        </SettingRow>
      </Section>

      <Section title="Who Can Contact Me">
        <SettingRow label="Message Requests" desc="Who can send you messages">
          <select value={cfg.messageRequests} onChange={(e) => set('messageRequests', e.target.value as any)}
            className="glass-input px-3 py-1.5 text-xs" id="privacy-msg-requests">
            <option value="everyone">Everyone</option>
            <option value="registered">Registered Users</option>
            <option value="nobody">Nobody</option>
          </select>
        </SettingRow>
        <SettingRow label="Allow Strangers" desc="Accept messages from unknown addresses">
          <Toggle checked={cfg.allowStrangers} onChange={(v) => set('allowStrangers', v)} id="privacy-strangers" />
        </SettingRow>

        {/* Block list */}
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Block List</p>
          <div className="flex gap-2">
            <input value={blockInput} onChange={(e) => setBlockInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addBlock()}
              placeholder="0x... wallet address" className="glass-input flex-1 px-3 py-2 text-xs" id="block-list-input" />
            <button onClick={addBlock} className="px-3 py-2 rounded-xl text-xs"
              style={{ background: 'var(--accent-1-subtle, rgba(124,92,252,0.1))', color: 'var(--accent-1)', border: '1px solid var(--accent-1-border, rgba(124,92,252,0.3))' }}>
              Block
            </button>
          </div>
          {blockList.length > 0 && (
            <div className="flex flex-col gap-1 max-h-32 overflow-y-auto">
              {blockList.map((addr) => (
                <div key={addr} className="flex items-center justify-between px-3 py-1.5 rounded-lg"
                  style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}>
                  <code className="text-xs font-mono truncate" style={{ color: '#f87171' }}>{addr}</code>
                  <button onClick={() => removeBlock(addr)} className="flex-shrink-0 ml-2 hover:scale-110 transition-transform"
                    style={{ color: '#f87171' }}>
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Section>

      <Section title="Data & Storage">
        <SettingRow label="Message Retention" desc="Auto-delete old messages from local storage">
          <select value={cfg.messageRetention} onChange={(e) => set('messageRetention', e.target.value as any)}
            className="glass-input px-3 py-1.5 text-xs" id="privacy-retention">
            <option value="forever">Keep Forever</option>
            <option value="30d">30 Days</option>
            <option value="7d">7 Days</option>
            <option value="24h">24 Hours</option>
          </select>
        </SettingRow>
        <SettingRow label="Local IPFS Backup" desc="Auto-backup encrypted messages to IPFS">
          <Toggle checked={cfg.localBackup} onChange={(v) => set('localBackup', v)} id="privacy-ipfs-backup" />
        </SettingRow>
      </Section>

      <Section title="Disappearing Messages">
        <SettingRow label="Default Timer" desc="New conversations default to this disappearing timer">
          <select value={cfg.disappearing} onChange={(e) => set('disappearing', e.target.value as any)}
            className="glass-input px-3 py-1.5 text-xs" id="privacy-disappearing">
            <option value="off">Off</option>
            <option value="24h">24 Hours</option>
            <option value="7d">7 Days</option>
            <option value="30d">30 Days</option>
          </select>
        </SettingRow>
      </Section>
    </div>
  )
}
