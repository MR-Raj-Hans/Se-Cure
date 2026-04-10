'use client'

import { useState, useEffect } from 'react'
import {
  THEMES, FONT_COMBOS, BUBBLE_STYLES,
  applyTheme, applyFont, applyBubbleStyle, applyFontSize,
  saveThemePreference, saveFontPreference, saveBubbleStylePreference, saveFontSizePreference,
  saveWallpaperPreference, loadAllPreferences,
} from '@/lib/theme-engine'
import ThemePicker from '@/components/ThemePicker'
import FontPicker from '@/components/FontPicker'
import ChatBubbleDesign from '@/components/ChatBubbleDesign'

// ─────────────────────────────────────────────────────────────────────────────
//  AppearanceSettings — Theme, fonts, bubble style, text size, wallpaper
// ─────────────────────────────────────────────────────────────────────────────

const WALLPAPERS = [
  { id: 'none',     label: 'None',           preview: 'bg-base' },
  { id: 'grid',     label: 'Subtle Grid',    preview: 'grid' },
  { id: 'dots',     label: 'Minimal Dots',   preview: 'dots' },
  { id: 'diagonal', label: 'Diagonal Lines', preview: 'diagonal' },
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{title}</h3>
      {children}
    </div>
  )
}

export default function AppearanceSettings() {
  const [activeTheme,  setActiveTheme]  = useState('midnight-cyber')
  const [activeFont,   setActiveFont]   = useState('syne-dm')
  const [activeBubble, setActiveBubble] = useState('rounded')
  const [fontSize,     setFontSize]     = useState(15)
  const [wallpaper,    setWallpaper]    = useState('none')

  useEffect(() => {
    loadAllPreferences().then((prefs) => {
      setActiveTheme(prefs.themeId)
      setActiveFont(prefs.fontId)
      setActiveBubble(prefs.bubbleStyleId)
      setFontSize(prefs.fontSize)
      setWallpaper(prefs.wallpaper)
    })
  }, [])

  const handleTheme = async (id: string) => {
    setActiveTheme(id)
    applyTheme(id)
    await saveThemePreference(id)
  }

  const handleFont = async (id: string) => {
    setActiveFont(id)
    applyFont(id)
    await saveFontPreference(id)
  }

  const handleBubble = async (id: string) => {
    setActiveBubble(id)
    applyBubbleStyle(id)
    await saveBubbleStylePreference(id)
  }

  const handleFontSize = async (px: number) => {
    setFontSize(px)
    applyFontSize(px)
    await saveFontSizePreference(px)
  }

  const handleWallpaper = async (id: string) => {
    setWallpaper(id)
    await saveWallpaperPreference(id)
    // Apply to chat area via class
    document.getElementById('chat-main-area')?.setAttribute('data-wallpaper', id)
  }

  return (
    <div className="p-6 flex flex-col gap-7">
      <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-display, Syne, sans-serif)' }}>
        Appearance
      </h2>

      <Section title="Theme">
        <ThemePicker activeTheme={activeTheme} onSelect={handleTheme} />
      </Section>

      <Section title="Font Style">
        <FontPicker activeFont={activeFont} onSelect={handleFont} />
      </Section>

      <Section title="Chat Bubble Style">
        <ChatBubbleDesign activeBubble={activeBubble} onSelect={handleBubble} />
      </Section>

      <Section title={`Text Size — ${fontSize}px`}>
        <div className="glass-panel p-4 flex flex-col gap-3">
          <input type="range" min={13} max={19} step={2} value={fontSize}
            onChange={(e) => handleFontSize(parseInt(e.target.value))}
            className="w-full" id="font-size-slider"
            style={{ accentColor: 'var(--accent-1)' }} />
          <div className="flex justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>Small</span><span>Medium</span><span>Large</span><span>XL</span>
          </div>
          <p className="text-sm mt-1" style={{ fontSize: `${fontSize}px`, color: 'var(--text-primary)' }}>
            Preview: The quick brown fox jumps over the lazy dog.
          </p>
        </div>
      </Section>

      <Section title="Chat Wallpaper">
        <div className="glass-panel p-4">
          <div className="grid grid-cols-4 gap-2">
            {WALLPAPERS.map((wp) => (
              <button key={wp.id}
                onClick={() => handleWallpaper(wp.id)}
                id={`wallpaper-${wp.id}`}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all duration-200 hover:scale-105"
                style={{
                  border: wallpaper === wp.id ? '2px solid var(--accent-1)' : '2px solid transparent',
                  background: 'rgba(255,255,255,0.03)',
                }}>
                {/* Preview */}
                <div className="w-full h-12 rounded-lg overflow-hidden"
                  style={{
                    background: 'var(--bg-base)',
                    backgroundImage:
                      wp.id === 'grid'     ? 'linear-gradient(rgba(124,92,252,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(124,92,252,0.05) 1px,transparent 1px)' :
                      wp.id === 'dots'     ? 'radial-gradient(circle,rgba(124,92,252,0.2) 1px,transparent 1px)' :
                      wp.id === 'diagonal' ? 'repeating-linear-gradient(45deg,rgba(124,92,252,0.05) 0px,rgba(124,92,252,0.05) 1px,transparent 1px,transparent 8px)' :
                      'none',
                    backgroundSize:
                      wp.id === 'grid'     ? '20px 20px' :
                      wp.id === 'dots'     ? '16px 16px' :
                      wp.id === 'diagonal' ? '12px 12px' : 'auto',
                  }} />
                <span className="text-[10px]" style={{ color: wallpaper === wp.id ? 'var(--accent-1)' : 'var(--text-muted)' }}>
                  {wp.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </Section>
    </div>
  )
}
