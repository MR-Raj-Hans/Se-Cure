// ─────────────────────────────────────────────────────────────────────────────
//  CipherLink Theme Engine — 20 themes + CSS variable application
// ─────────────────────────────────────────────────────────────────────────────

export interface ThemeDefinition {
  id:    string
  name:  string
  emoji: string
  dark:  boolean // used to set html class
  vars:  Record<string, string>
}

export const THEMES: ThemeDefinition[] = [
  // 1. MIDNIGHT CYBER (default)
  {
    id: 'midnight-cyber', name: 'Midnight Cyber', emoji: '🌌', dark: true,
    vars: {
      '--bg-base': '#0a0a0f', '--bg-surface': '#111118',
      '--bg-glass': 'rgba(17,17,24,0.7)',
      '--accent-1': '#7c5cfc', '--accent-2': '#00e5c3', '--accent-3': '#ff5fa0',
      '--text-primary': '#e8e6ff', '--text-muted': '#8885aa',
      '--border-glow': 'rgba(124,92,252,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#7c5cfc,#9b7dff)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#1a1a26', '--bubble-received-text': '#e8e6ff',
    },
  },

  // 2. DEEP OCEAN
  {
    id: 'deep-ocean', name: 'Deep Ocean', emoji: '🌊', dark: true,
    vars: {
      '--bg-base': '#020b18', '--bg-surface': '#041428',
      '--bg-glass': 'rgba(4,20,40,0.8)',
      '--accent-1': '#0ea5e9', '--accent-2': '#22d3ee', '--accent-3': '#67e8f9',
      '--text-primary': '#e0f2fe', '--text-muted': '#7dd3fc',
      '--border-glow': 'rgba(14,165,233,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#0284c7,#0ea5e9)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#0c1a2e', '--bubble-received-text': '#e0f2fe',
    },
  },

  // 3. SAKURA NIGHT
  {
    id: 'sakura-night', name: 'Sakura Night', emoji: '🌸', dark: true,
    vars: {
      '--bg-base': '#0f0810', '--bg-surface': '#1a0f1e',
      '--bg-glass': 'rgba(26,15,30,0.8)',
      '--accent-1': '#f472b6', '--accent-2': '#e879f9', '--accent-3': '#a855f7',
      '--text-primary': '#fce7f3', '--text-muted': '#f9a8d4',
      '--border-glow': 'rgba(244,114,182,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#be185d,#f472b6)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#1f1025', '--bubble-received-text': '#fce7f3',
    },
  },

  // 4. FOREST GHOST
  {
    id: 'forest-ghost', name: 'Forest Ghost', emoji: '🌿', dark: true,
    vars: {
      '--bg-base': '#060f08', '--bg-surface': '#0d1a10',
      '--bg-glass': 'rgba(13,26,16,0.8)',
      '--accent-1': '#22c55e', '--accent-2': '#86efac', '--accent-3': '#4ade80',
      '--text-primary': '#dcfce7', '--text-muted': '#86efac',
      '--border-glow': 'rgba(34,197,94,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#15803d,#22c55e)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#0d1f12', '--bubble-received-text': '#dcfce7',
    },
  },

  // 5. AMBER DUSK
  {
    id: 'amber-dusk', name: 'Amber Dusk', emoji: '🌅', dark: true,
    vars: {
      '--bg-base': '#0f0800', '--bg-surface': '#1a1000',
      '--bg-glass': 'rgba(26,16,0,0.8)',
      '--accent-1': '#f59e0b', '--accent-2': '#fbbf24', '--accent-3': '#fb923c',
      '--text-primary': '#fef3c7', '--text-muted': '#fcd34d',
      '--border-glow': 'rgba(245,158,11,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#b45309,#f59e0b)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#1f1500', '--bubble-received-text': '#fef3c7',
    },
  },

  // 6. ARCTIC FROST (light)
  {
    id: 'arctic-frost', name: 'Arctic Frost', emoji: '❄️', dark: false,
    vars: {
      '--bg-base': '#f0f9ff', '--bg-surface': '#ffffff',
      '--bg-glass': 'rgba(240,249,255,0.85)',
      '--accent-1': '#0369a1', '--accent-2': '#0ea5e9', '--accent-3': '#38bdf8',
      '--text-primary': '#0c4a6e', '--text-muted': '#7dd3fc',
      '--border-glow': 'rgba(3,105,161,0.2)', '--border-subtle': 'rgba(0,0,0,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#0369a1,#0ea5e9)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#e0f2fe', '--bubble-received-text': '#0c4a6e',
    },
  },

  // 7. NEON TOKYO
  {
    id: 'neon-tokyo', name: 'Neon Tokyo', emoji: '🗼', dark: true,
    vars: {
      '--bg-base': '#04000a', '--bg-surface': '#0a0015',
      '--bg-glass': 'rgba(10,0,21,0.85)',
      '--accent-1': '#ff00ff', '--accent-2': '#00ffff', '--accent-3': '#ffff00',
      '--text-primary': '#ffffff', '--text-muted': '#cc99ff',
      '--border-glow': 'rgba(255,0,255,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#cc00cc,#ff00ff)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#110022', '--bubble-received-text': '#ffffff',
    },
  },

  // 8. LAVA FLOW
  {
    id: 'lava-flow', name: 'Lava Flow', emoji: '🌋', dark: true,
    vars: {
      '--bg-base': '#0f0300', '--bg-surface': '#1a0700',
      '--bg-glass': 'rgba(26,7,0,0.8)',
      '--accent-1': '#ef4444', '--accent-2': '#f97316', '--accent-3': '#fbbf24',
      '--text-primary': '#fff7ed', '--text-muted': '#fed7aa',
      '--border-glow': 'rgba(239,68,68,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#b91c1c,#ef4444)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#1f0a00', '--bubble-received-text': '#fff7ed',
    },
  },

  // 9. IVORY MINIMAL (light)
  {
    id: 'ivory-minimal', name: 'Ivory Minimal', emoji: '🕊️', dark: false,
    vars: {
      '--bg-base': '#fafaf9', '--bg-surface': '#ffffff',
      '--bg-glass': 'rgba(250,250,249,0.9)',
      '--accent-1': '#1c1917', '--accent-2': '#57534e', '--accent-3': '#a8a29e',
      '--text-primary': '#1c1917', '--text-muted': '#78716c',
      '--border-glow': 'rgba(28,25,23,0.15)', '--border-subtle': 'rgba(0,0,0,0.06)',
      '--bubble-sent': '#1c1917',
      '--bubble-sent-text': '#fafaf9',
      '--bubble-received': '#f5f5f4', '--bubble-received-text': '#1c1917',
    },
  },

  // 10. GRAPE NEBULA
  {
    id: 'grape-nebula', name: 'Grape Nebula', emoji: '🍇', dark: true,
    vars: {
      '--bg-base': '#0d0714', '--bg-surface': '#160d22',
      '--bg-glass': 'rgba(22,13,34,0.82)',
      '--accent-1': '#a855f7', '--accent-2': '#c084fc', '--accent-3': '#e879f9',
      '--text-primary': '#faf5ff', '--text-muted': '#d8b4fe',
      '--border-glow': 'rgba(168,85,247,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#7e22ce,#a855f7)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#1c0f2e', '--bubble-received-text': '#faf5ff',
    },
  },

  // 11. STEEL CITADEL
  {
    id: 'steel-citadel', name: 'Steel Citadel', emoji: '🏙️', dark: true,
    vars: {
      '--bg-base': '#09090b', '--bg-surface': '#18181b',
      '--bg-glass': 'rgba(24,24,27,0.85)',
      '--accent-1': '#71717a', '--accent-2': '#a1a1aa', '--accent-3': '#d4d4d8',
      '--text-primary': '#fafafa', '--text-muted': '#a1a1aa',
      '--border-glow': 'rgba(113,113,122,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': '#3f3f46',
      '--bubble-sent-text': '#fafafa',
      '--bubble-received': '#27272a', '--bubble-received-text': '#fafafa',
    },
  },

  // 12. CORAL REEF (light)
  {
    id: 'coral-reef', name: 'Coral Reef', emoji: '🪸', dark: false,
    vars: {
      '--bg-base': '#fff1f2', '--bg-surface': '#ffffff',
      '--bg-glass': 'rgba(255,241,242,0.9)',
      '--accent-1': '#f43f5e', '--accent-2': '#fb7185', '--accent-3': '#fda4af',
      '--text-primary': '#881337', '--text-muted': '#fb7185',
      '--border-glow': 'rgba(244,63,94,0.2)', '--border-subtle': 'rgba(0,0,0,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#be123c,#f43f5e)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#ffe4e6', '--bubble-received-text': '#881337',
    },
  },

  // 13. GHOST PROTOCOL
  {
    id: 'ghost-protocol', name: 'Ghost Protocol', emoji: '👻', dark: true,
    vars: {
      '--bg-base': '#000000', '--bg-surface': '#0a0a0a',
      '--bg-glass': 'rgba(10,10,10,0.9)',
      '--accent-1': '#ffffff', '--accent-2': '#cccccc', '--accent-3': '#999999',
      '--text-primary': '#ffffff', '--text-muted': '#666666',
      '--border-glow': 'rgba(255,255,255,0.15)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': '#ffffff',
      '--bubble-sent-text': '#000000',
      '--bubble-received': '#111111', '--bubble-received-text': '#ffffff',
    },
  },

  // 14. AURORA BOREALIS
  {
    id: 'aurora', name: 'Aurora Borealis', emoji: '🌠', dark: true,
    vars: {
      '--bg-base': '#020c10', '--bg-surface': '#051a20',
      '--bg-glass': 'rgba(5,26,32,0.82)',
      '--accent-1': '#34d399', '--accent-2': '#818cf8', '--accent-3': '#f472b6',
      '--text-primary': '#ecfdf5', '--text-muted': '#6ee7b7',
      '--border-glow': 'rgba(52,211,153,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#059669,#34d399)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#0c2520', '--bubble-received-text': '#ecfdf5',
    },
  },

  // 15. CARAMEL COFFEE (light)
  {
    id: 'caramel-coffee', name: 'Caramel Coffee', emoji: '☕', dark: false,
    vars: {
      '--bg-base': '#fdf8f0', '--bg-surface': '#ffffff',
      '--bg-glass': 'rgba(253,248,240,0.9)',
      '--accent-1': '#92400e', '--accent-2': '#b45309', '--accent-3': '#d97706',
      '--text-primary': '#451a03', '--text-muted': '#92400e',
      '--border-glow': 'rgba(146,64,14,0.2)', '--border-subtle': 'rgba(0,0,0,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#78350f,#92400e)',
      '--bubble-sent-text': '#fef3c7',
      '--bubble-received': '#fef3c7', '--bubble-received-text': '#451a03',
    },
  },

  // 16. MIDNIGHT ROSE
  {
    id: 'midnight-rose', name: 'Midnight Rose', emoji: '🥀', dark: true,
    vars: {
      '--bg-base': '#0f050a', '--bg-surface': '#1a0d14',
      '--bg-glass': 'rgba(26,13,20,0.82)',
      '--accent-1': '#e11d48', '--accent-2': '#fb7185', '--accent-3': '#fda4af',
      '--text-primary': '#fff1f2', '--text-muted': '#fda4af',
      '--border-glow': 'rgba(225,29,72,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#9f1239,#e11d48)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#1f0f14', '--bubble-received-text': '#fff1f2',
    },
  },

  // 17. SOLAR WIND (light)
  {
    id: 'solar-wind', name: 'Solar Wind', emoji: '☀️', dark: false,
    vars: {
      '--bg-base': '#fffbeb', '--bg-surface': '#ffffff',
      '--bg-glass': 'rgba(255,251,235,0.9)',
      '--accent-1': '#d97706', '--accent-2': '#f59e0b', '--accent-3': '#fbbf24',
      '--text-primary': '#78350f', '--text-muted': '#b45309',
      '--border-glow': 'rgba(217,119,6,0.2)', '--border-subtle': 'rgba(0,0,0,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#b45309,#d97706)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#fef3c7', '--bubble-received-text': '#78350f',
    },
  },

  // 18. OBSIDIAN MATRIX
  {
    id: 'obsidian-matrix', name: 'Obsidian Matrix', emoji: '💚', dark: true,
    vars: {
      '--bg-base': '#000300', '--bg-surface': '#001200',
      '--bg-glass': 'rgba(0,18,0,0.9)',
      '--accent-1': '#00ff41', '--accent-2': '#00cc33', '--accent-3': '#39ff14',
      '--text-primary': '#00ff41', '--text-muted': '#00cc33',
      '--border-glow': 'rgba(0,255,65,0.25)', '--border-subtle': 'rgba(0,255,65,0.08)',
      '--bubble-sent': '#003300',
      '--bubble-sent-text': '#00ff41',
      '--bubble-received': '#001500', '--bubble-received-text': '#00ff41',
    },
  },

  // 19. LAVENDER DREAM (light)
  {
    id: 'lavender-dream', name: 'Lavender Dream', emoji: '💜', dark: false,
    vars: {
      '--bg-base': '#f5f3ff', '--bg-surface': '#ffffff',
      '--bg-glass': 'rgba(245,243,255,0.9)',
      '--accent-1': '#7c3aed', '--accent-2': '#8b5cf6', '--accent-3': '#a78bfa',
      '--text-primary': '#2e1065', '--text-muted': '#7c3aed',
      '--border-glow': 'rgba(124,58,237,0.2)', '--border-subtle': 'rgba(0,0,0,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#5b21b6,#7c3aed)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#ede9fe', '--bubble-received-text': '#2e1065',
    },
  },

  // 20. TITANIUM GOLD
  {
    id: 'titanium-gold', name: 'Titanium Gold', emoji: '👑', dark: true,
    vars: {
      '--bg-base': '#0a0800', '--bg-surface': '#141000',
      '--bg-glass': 'rgba(20,16,0,0.85)',
      '--accent-1': '#ca8a04', '--accent-2': '#eab308', '--accent-3': '#fde047',
      '--text-primary': '#fefce8', '--text-muted': '#fde047',
      '--border-glow': 'rgba(202,138,4,0.3)', '--border-subtle': 'rgba(255,255,255,0.06)',
      '--bubble-sent': 'linear-gradient(135deg,#92400e,#ca8a04)',
      '--bubble-sent-text': '#ffffff',
      '--bubble-received': '#1c1500', '--bubble-received-text': '#fefce8',
    },
  },
]

export interface FontCombo {
  id:      string
  name:    string
  display: string
  body:    string
}

export const FONT_COMBOS: FontCombo[] = [
  { id: 'syne-dm',         name: 'Cyber Bold',    display: 'Syne',               body: 'DM Sans' },
  { id: 'outfit-inter',    name: 'Clean Modern',  display: 'Outfit',             body: 'Inter' },
  { id: 'playfair-lato',   name: 'Elegant',       display: 'Playfair Display',   body: 'Lato' },
  { id: 'jetbrains-mono',  name: 'Developer',     display: 'JetBrains Mono',     body: 'JetBrains Mono' },
  { id: 'raleway-open',    name: 'Sleek',         display: 'Raleway',            body: 'Open Sans' },
  { id: 'unbounded-nunito',name: 'Bold Future',   display: 'Unbounded',          body: 'Nunito' },
  { id: 'cormorant-jost',  name: 'Literary',      display: 'Cormorant Garamond', body: 'Jost' },
  { id: 'space-grotesk',   name: 'Minimal Tech',  display: 'Space Grotesk',      body: 'Space Grotesk' },
]

export const BUBBLE_STYLES = [
  { id: 'rounded', name: 'Rounded',  borderRadius: '18px 18px 4px 18px',  tail: false, ghost: false },
  { id: 'pill',    name: 'Pill',     borderRadius: '100px',               tail: false, ghost: false },
  { id: 'sharp',   name: 'Sharp',   borderRadius: '4px',                 tail: false, ghost: false },
  { id: 'comic',   name: 'Comic',   borderRadius: '18px 18px 0px 18px',  tail: true,  ghost: false },
  { id: 'ghost',   name: 'Ghost',   borderRadius: '12px',                tail: false, ghost: true  },
]

// ─── Apply Theme ──────────────────────────────────────────────────────────────

export function applyTheme(themeId: string): void {
  const theme = THEMES.find((t) => t.id === themeId)
  if (!theme || typeof document === 'undefined') return

  const root = document.documentElement
  Object.entries(theme.vars).forEach(([key, val]) => {
    root.style.setProperty(key, val)
  })

  // Derive glow vars from accent-1
  // Keep border-subtle if overridden, otherwise default
  if (!theme.vars['--accent-1-glow']) {
    // Set derived variables
    const a1 = theme.vars['--accent-1']
    root.style.setProperty('--accent-1-glow', hexToRgba(a1, 0.4))
    root.style.setProperty('--accent-1-subtle', hexToRgba(a1, 0.08))
    root.style.setProperty('--accent-1-border', hexToRgba(a1, 0.3))
  }

  // Toggle light/dark class on html element
  if (theme.dark) {
    document.documentElement.classList.add('dark')
    document.documentElement.classList.remove('light')
  } else {
    document.documentElement.classList.add('light')
    document.documentElement.classList.remove('dark')
  }
}

export function applyFont(fontId: string): void {
  if (typeof document === 'undefined') return
  const combo = FONT_COMBOS.find((f) => f.id === fontId)
  if (!combo) return
  document.documentElement.style.setProperty('--font-display', `'${combo.display}', system-ui, sans-serif`)
  document.documentElement.style.setProperty('--font-body', `'${combo.body}', system-ui, sans-serif`)
}

export function applyBubbleStyle(styleId: string): void {
  if (typeof document === 'undefined') return
  const style = BUBBLE_STYLES.find((s) => s.id === styleId)
  if (!style) return
  document.documentElement.style.setProperty('--bubble-radius', style.borderRadius)
  document.documentElement.style.setProperty('--bubble-ghost', style.ghost ? '1' : '0')
}

export function applyFontSize(px: number): void {
  if (typeof document === 'undefined') return
  document.documentElement.style.setProperty('--font-size-base', `${px}px`)
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function hexToRgba(hex: string, alpha: number): string {
  // Handle non-hex (e.g. already rgb/hsl)
  if (!hex.startsWith('#')) return `rgba(124,92,252,${alpha})`
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

// ─── Persistence helpers (call from client) ───────────────────────────────────

export async function saveThemePreference(themeId: string): Promise<void> {
  if (typeof window === 'undefined') return
  const { openDB } = await import('idb')
  const db = await openDB('cipherlink-db', 2)
  await db.put('settings', { id: 'theme', value: themeId })
}

export async function loadThemePreference(): Promise<string> {
  if (typeof window === 'undefined') return 'midnight-cyber'
  try {
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    const rec = await db.get('settings', 'theme') as { id: string; value: string } | undefined
    return rec?.value ?? 'midnight-cyber'
  } catch {
    return 'midnight-cyber'
  }
}

export async function saveFontPreference(fontId: string): Promise<void> {
  if (typeof window === 'undefined') return
  const { openDB } = await import('idb')
  const db = await openDB('cipherlink-db', 2)
  await db.put('settings', { id: 'font', value: fontId })
}

export async function loadFontPreference(): Promise<string> {
  if (typeof window === 'undefined') return 'syne-dm'
  try {
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    const rec = await db.get('settings', 'font') as { id: string; value: string } | undefined
    return rec?.value ?? 'syne-dm'
  } catch {
    return 'syne-dm'
  }
}

export async function saveBubbleStylePreference(styleId: string): Promise<void> {
  if (typeof window === 'undefined') return
  const { openDB } = await import('idb')
  const db = await openDB('cipherlink-db', 2)
  await db.put('settings', { id: 'bubbleStyle', value: styleId })
}

export async function saveFontSizePreference(px: number): Promise<void> {
  if (typeof window === 'undefined') return
  const { openDB } = await import('idb')
  const db = await openDB('cipherlink-db', 2)
  await db.put('settings', { id: 'fontSize', value: String(px) })
}

export async function saveWallpaperPreference(wp: string): Promise<void> {
  if (typeof window === 'undefined') return
  const { openDB } = await import('idb')
  const db = await openDB('cipherlink-db', 2)
  await db.put('settings', { id: 'wallpaper', value: wp })
}

export async function loadAllPreferences(): Promise<{
  themeId: string
  fontId: string
  bubbleStyleId: string
  fontSize: number
  wallpaper: string
}> {
  if (typeof window === 'undefined') {
    return { themeId: 'midnight-cyber', fontId: 'syne-dm', bubbleStyleId: 'rounded', fontSize: 15, wallpaper: 'none' }
  }
  try {
    const { openDB } = await import('idb')
    const db = await openDB('cipherlink-db', 2)
    const get = async (key: string) => {
      const rec = await db.get('settings', key) as { id: string; value: string } | undefined
      return rec?.value
    }
    const [theme, font, bubble, size, wallpaper] = await Promise.all([
      get('theme'), get('font'), get('bubbleStyle'), get('fontSize'), get('wallpaper'),
    ])
    return {
      themeId:      theme   ?? 'midnight-cyber',
      fontId:       font    ?? 'syne-dm',
      bubbleStyleId: bubble ?? 'rounded',
      fontSize:     size    ? parseInt(size) : 15,
      wallpaper:    wallpaper ?? 'none',
    }
  } catch {
    return { themeId: 'midnight-cyber', fontId: 'syne-dm', bubbleStyleId: 'rounded', fontSize: 15, wallpaper: 'none' }
  }
}
