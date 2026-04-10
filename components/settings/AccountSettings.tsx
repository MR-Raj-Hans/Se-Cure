'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Copy, Check, Download, Trash2, RefreshCw, AlertTriangle, LogOut } from 'lucide-react'
import { useWallet } from '@/hooks/useWallet'
import { saveSettings, loadSettings } from '@/lib/emotion-store'
import { getContacts, getMessages, clearAllData } from '@/lib/storage'

// ─────────────────────────────────────────────────────────────────────────────
//  AccountSettings — Profile, data export, sessions, ENS
// ─────────────────────────────────────────────────────────────────────────────

interface Profile {
  displayName: string
  bio:         string
  avatar:      string | null // base64 or null (use blockie)
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
        {title}
      </h3>
      <div className="glass-panel p-4 flex flex-col gap-4">
        {children}
      </div>
    </div>
  )
}

export default function AccountSettings() {
  const { address } = useWallet()
  const [profile, setProfile]       = useState<Profile>({ displayName: '', bio: '', avatar: null })
  const [copied, setCopied]         = useState(false)
  const [ensName, setEnsName]       = useState<string | null>(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm]     = useState('')
  const [saved, setSaved]           = useState(false)

  useEffect(() => {
    loadSettings('profile').then((p) => {
      if (p && typeof p === 'object') setProfile(p as Profile)
    })
    // ENS lookup
    if (address) {
      import('@/lib/blockchain').then(({ getBrowserProvider }) => {
        try {
          const provider = getBrowserProvider()
          provider.lookupAddress(address).then((name) => setEnsName(name)).catch(() => {})
        } catch {
          // ignore
        }
      }).catch(() => {})
    }
  }, [address])

  const saveProfile = async () => {
    await saveSettings('profile', profile)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const copyAddress = async () => {
    if (!address) return
    await navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const exportData = async () => {
    const contacts = await getContacts()
    const blob = new Blob([JSON.stringify({ contacts, exportedAt: new Date().toISOString() }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a   = document.createElement('a')
    a.href     = url
    a.download = `secure-export-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const clearCache = async () => {
    if (!confirm('Clear all cached messages? Keys and contacts will be kept.')) return
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    await db.clear('messages')
    alert('Messages cleared.')
  }

  const handleDelete = async () => {
    if (deleteConfirm !== 'DELETE') return
    await clearAllData()
    setShowDeleteModal(false)
    alert('Local data deleted. Reload to start fresh.')
  }

  const handleLogout = () => {
    if (confirm('Lock the app? Your secure keys will be cleared from memory.')) {
      window.location.href = '/auth'
    }
  }

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setProfile((p) => ({ ...p, avatar: ev.target?.result as string }))
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
        Account
      </h2>

      {/* Profile */}
      <SettingsSection title="Profile">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="relative group">
            {profile.avatar ? (
              <img src={profile.avatar} alt="avatar" className="w-16 h-16 rounded-full object-cover"
                style={{ border: '2px solid var(--accent-1)' }} />
            ) : (
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl"
                style={{ background: 'var(--accent-1-subtle, rgba(124,92,252,0.1))', border: '2px solid var(--accent-1)' }}>
                {address ? address.slice(2, 4).toUpperCase() : '??'}
              </div>
            )}
            <label className="absolute inset-0 flex items-center justify-center rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: 'rgba(0,0,0,0.6)' }}>
              <span className="text-xs text-white">Edit</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </label>
          </div>
          <div className="flex-1">
            <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Display name</p>
            <input
              type="text"
              value={profile.displayName}
              onChange={(e) => setProfile((p) => ({ ...p, displayName: e.target.value }))}
              placeholder="Your name"
              className="glass-input w-full px-3 py-2 text-sm"
              id="display-name-input"
            />
          </div>
        </div>

        {/* Bio */}
        <div>
          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Bio / status <span className="opacity-50">({profile.bio.length}/120)</span></p>
          <textarea
            value={profile.bio}
            onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value.slice(0, 120) }))}
            placeholder="What's on your mind?"
            rows={2}
            className="glass-input w-full px-3 py-2 text-sm resize-none"
            id="bio-input"
          />
        </div>

        <button onClick={saveProfile} className="btn-primary px-4 py-2 text-sm self-start">
          {saved ? '✓ Saved' : 'Save Profile'}
        </button>
      </SettingsSection>

      {/* Linked Identities */}
      <SettingsSection title="Linked Identities">
        {/* Wallet address */}
        <div>
          <p className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>Wallet Address</p>
          <div className="flex items-center gap-2">
            <code className="glass-input flex-1 px-3 py-2 text-xs font-mono truncate" style={{ color: 'var(--accent-2)' }}>
              {address ?? 'Not connected'}
            </code>
            <button onClick={copyAddress} className="p-2 rounded-lg transition-all hover:scale-110"
              style={{ color: copied ? 'var(--accent-2)' : 'var(--text-muted)', background: 'rgba(255,255,255,0.05)' }}
              title="Copy address" id="account-copy-addr-btn">
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
        </div>

        {/* ENS */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>ENS Name</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {ensName ?? (address ? 'No ENS name found' : 'Connect wallet first')}
            </p>
          </div>
          {ensName && (
            <span className="px-2 py-0.5 rounded-full text-xs font-mono"
              style={{ background: 'rgba(0,229,195,0.1)', color: 'var(--accent-2)', border: '1px solid rgba(0,229,195,0.2)' }}>
              {ensName}
            </span>
          )}
        </div>
      </SettingsSection>

      {/* Account Actions */}
      <SettingsSection title="Account Actions">
        <button onClick={exportData}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 hover:scale-[1.02] self-start"
          style={{ background: 'rgba(0,229,195,0.08)', color: 'var(--accent-2)', border: '1px solid rgba(0,229,195,0.2)' }}
          id="export-data-btn">
          <Download size={14} /> Export My Data
        </button>

        <button onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 hover:scale-[1.02] self-start"
          style={{ background: 'var(--accent-1-subtle)', color: 'var(--accent-1)', border: '1px solid var(--accent-1-border)' }}
          id="logout-btn">
          <LogOut size={14} /> Lock App (Logout)
        </button>

        <button onClick={clearCache}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 hover:scale-[1.02] self-start"
          style={{ background: 'rgba(251,191,36,0.08)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.2)' }}
          id="clear-cache-btn">
          <RefreshCw size={14} /> Clear Local Cache
        </button>

        <button onClick={() => setShowDeleteModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm transition-all duration-200 hover:scale-[1.02] self-start"
          style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}
          id="delete-account-btn">
          <Trash2 size={14} /> Delete Account
        </button>
      </SettingsSection>

      {/* Delete Modal */}
      {showDeleteModal && (
        <motion.div className="fixed inset-0 z-[200] flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.7)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <motion.div className="glass-panel p-6 max-w-sm w-full mx-4 flex flex-col gap-4"
            initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
            <div className="flex items-center gap-2">
              <AlertTriangle size={20} style={{ color: '#ef4444' }} />
              <h3 className="font-bold text-base" style={{ color: '#ef4444' }}>Delete Account</h3>
            </div>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              This will permanently erase all local data including messages, keys, and contacts. Type <strong style={{ color: '#ef4444' }}>DELETE</strong> to confirm.
            </p>
            <input type="text" value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="Type DELETE" className="glass-input px-3 py-2 text-sm" />
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="flex-1 px-4 py-2 rounded-xl text-sm"
                style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleteConfirm !== 'DELETE'}
                className="flex-1 px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-40"
                style={{ background: '#ef4444', color: 'white' }}>
                Delete
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
