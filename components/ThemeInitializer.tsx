'use client'

import { useEffect } from 'react'
import { loadAllPreferences, applyTheme, applyFont, applyBubbleStyle, applyFontSize } from '@/lib/theme-engine'

// ─────────────────────────────────────────────────────────────────────────────
//  ThemeInitializer — Client component that restores saved theme on app load
// ─────────────────────────────────────────────────────────────────────────────

export default function ThemeInitializer() {
  useEffect(() => {
    loadAllPreferences().then((prefs) => {
      applyTheme(prefs.themeId)
      applyFont(prefs.fontId)
      applyBubbleStyle(prefs.bubbleStyleId)
      applyFontSize(prefs.fontSize)
      // Apply wallpaper
      const main = document.getElementById('chat-main-area')
      if (main) main.setAttribute('data-wallpaper', prefs.wallpaper)
    })
  }, [])

  return null
}
