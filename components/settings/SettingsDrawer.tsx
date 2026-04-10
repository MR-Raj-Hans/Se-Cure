'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User, Shield, Bot, Palette, Bell, Lock, Info, X,
} from 'lucide-react'
import AccountSettings    from './AccountSettings'
import PrivacySettings    from './PrivacySettings'
import AISettings         from './AISettings'
import AppearanceSettings from './AppearanceSettings'
import NotificationSettings from './NotificationSettings'
import SecuritySettings   from './SecuritySettings'

// ─────────────────────────────────────────────────────────────────────────────
//  SettingsDrawer — Slide-in panel from right with sidebar nav
// ─────────────────────────────────────────────────────────────────────────────

type SettingsSection = 'account' | 'privacy' | 'ai' | 'appearance' | 'notifications' | 'security' | 'about'

interface SettingsDrawerProps {
  isOpen:   boolean
  onClose:  () => void
}

const NAV_ITEMS: { id: SettingsSection; icon: React.ReactNode; label: string; color: string }[] = [
  { id: 'account',       icon: <User size={16} />,    label: 'Account',       color: '#60a5fa' },
  { id: 'privacy',       icon: <Shield size={16} />,  label: 'Privacy',       color: '#34d399' },
  { id: 'ai',            icon: <Bot size={16} />,     label: 'AI & Safety',   color: '#a78bfa' },
  { id: 'appearance',    icon: <Palette size={16} />, label: 'Appearance',    color: '#f472b6' },
  { id: 'notifications', icon: <Bell size={16} />,    label: 'Notifications', color: '#fbbf24' },
  { id: 'security',      icon: <Lock size={16} />,    label: 'Security',      color: '#f87171' },
  { id: 'about',         icon: <Info size={16} />,    label: 'About',         color: '#94a3b8' },
]

export default function SettingsDrawer({ isOpen, onClose }: SettingsDrawerProps) {
  const [active, setActive] = useState<SettingsSection>('account')

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-40"
            style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            key="drawer"
            className="fixed right-0 top-0 bottom-0 z-50 flex overflow-hidden"
            style={{
              width:      '720px',
              maxWidth:   '95vw',
              background: 'var(--bg-surface)',
              borderLeft: '1px solid var(--border-glow)',
              boxShadow:  '-20px 0 80px rgba(0,0,0,0.5)',
            }}
            initial={{ x: 720 }}
            animate={{ x: 0 }}
            exit={{ x: 720 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            {/* Left sidebar nav */}
            <div
              className="flex flex-col py-4 gap-1 flex-shrink-0"
              style={{
                width:       '180px',
                background:  'var(--bg-base)',
                borderRight: '1px solid var(--border-subtle)',
              }}
            >
              {/* Header */}
              <div className="px-4 pb-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
                  Settings
                </span>
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg transition-all duration-200 hover:scale-110"
                  style={{ color: 'var(--text-muted)' }}
                  id="settings-close-btn"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Nav items */}
              <div className="flex flex-col gap-0.5 px-2 pt-2">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    id={`settings-nav-${item.id}`}
                    onClick={() => setActive(item.id)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all duration-200 group"
                    style={{
                      background: active === item.id ? 'var(--accent-1-subtle, rgba(124,92,252,0.1))' : 'transparent',
                      borderLeft: active === item.id ? `2px solid ${item.color}` : '2px solid transparent',
                      color:      active === item.id ? item.color : 'var(--text-muted)',
                    }}
                  >
                    <span style={{ color: active === item.id ? item.color : 'var(--text-muted)' }}>{item.icon}</span>
                    <span className="text-xs font-medium">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Content area */}
            <div className="flex-1 overflow-y-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                  className="h-full"
                >
                  {active === 'account'       && <AccountSettings />}
                  {active === 'privacy'       && <PrivacySettings />}
                  {active === 'ai'            && <AISettings />}
                  {active === 'appearance'    && <AppearanceSettings />}
                  {active === 'notifications' && <NotificationSettings />}
                  {active === 'security'      && <SecuritySettings />}
                  {active === 'about'         && <AboutSection />}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function AboutSection() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
        About Se-Cure
      </h2>
      <div className="glass-panel p-5 flex flex-col gap-3">
        <div className="text-3xl font-black gradient-text" style={{ fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
          Se-Cure v0.1.0
        </div>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Zero-trust decentralized messaging. Identity on blockchain, E2E encryption via TweetNaCl, P2P transport via XMTP.
        </p>
        <div className="flex flex-col gap-2 pt-2">
          {[
            { label: 'Network',    value: 'Polygon Amoy Testnet' },
            { label: 'Encryption', value: 'TweetNaCl (X25519 + XSalsa20)' },
            { label: 'Transport',  value: 'XMTP Protocol' },
            { label: 'Storage',    value: 'IndexedDB (local only)' },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between py-1" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{row.label}</span>
              <span className="text-xs font-mono" style={{ color: 'var(--accent-2)' }}>{row.value}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-3 pt-2">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer"
            className="text-xs px-3 py-1.5 rounded-full transition-all duration-200 hover:scale-105"
            style={{ background: 'var(--accent-1-subtle, rgba(124,92,252,0.1))', color: 'var(--accent-1)', border: '1px solid var(--accent-1-border, rgba(124,92,252,0.3))' }}>
            GitHub
          </a>
          <a href="https://xmtp.org" target="_blank" rel="noopener noreferrer"
            className="text-xs px-3 py-1.5 rounded-full transition-all duration-200 hover:scale-105"
            style={{ background: 'rgba(0,229,195,0.08)', color: 'var(--accent-2)', border: '1px solid rgba(0,229,195,0.2)' }}>
            XMTP Docs
          </a>
        </div>
      </div>
      <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
        Built with ❤️ — Your messages are yours alone.
      </p>
    </div>
  )
}
