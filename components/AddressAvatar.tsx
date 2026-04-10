'use client'

import { useMemo } from 'react'

// ─────────────────────────────────────────────────────────────────────────────
//  AddressAvatar — Deterministic gradient avatar from wallet address
// ─────────────────────────────────────────────────────────────────────────────

interface AddressAvatarProps {
  address: string
  size?:   'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const SIZE_MAP = {
  sm: 32,
  md: 40,
  lg: 64,
  xl: 96,
}

const FONT_SIZE_MAP = {
  sm: '11px',
  md: '13px',
  lg: '20px',
  xl: '28px',
}

function addressToColors(address: string): [string, string, string] {
  const clean = address.toLowerCase().replace('0x', '')

  const h1 = parseInt(clean.slice(0, 3), 16) % 360
  const h2 = (parseInt(clean.slice(3, 6), 16) % 360)
  const h3 = (parseInt(clean.slice(6, 9), 16) % 360)

  return [
    `hsl(${h1}, 80%, 60%)`,
    `hsl(${h2}, 75%, 55%)`,
    `hsl(${h3}, 85%, 65%)`,
  ]
}

function addressToInitials(address: string): string {
  return address.slice(2, 4).toUpperCase()
}

export default function AddressAvatar({ address, size = 'md', className = '' }: AddressAvatarProps) {
  const px = SIZE_MAP[size]
  const fontSize = FONT_SIZE_MAP[size]

  const [c1, c2] = useMemo(() => addressToColors(address), [address])
  const initials = useMemo(() => addressToInitials(address), [address])

  return (
    <div
      className={`flex-shrink-0 flex items-center justify-center font-mono font-bold select-none ${className}`}
      style={{
        width:        px,
        height:       px,
        borderRadius: '50%',
        background:   `linear-gradient(135deg, ${c1}, ${c2})`,
        fontSize,
        color:        'rgba(255,255,255,0.95)',
        boxShadow:    `0 0 12px ${c1}40`,
        letterSpacing: '0.05em',
      }}
      title={address}
    >
      {initials}
    </div>
  )
}
