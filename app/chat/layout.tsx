'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import StatusBar from '@/components/StatusBar'
import Sidebar from '@/components/Sidebar'
import { getContacts, type ContactRecord } from '@/lib/storage'

// ─────────────────────────────────────────────────────────────────────────────
//  Chat Layout — Shell with StatusBar + Sidebar + children outlet
// ─────────────────────────────────────────────────────────────────────────────

export default function ChatLayout({ children }: { children: React.ReactNode }) {
  const pathname  = usePathname()
  const [contacts, setContacts] = useState<ContactRecord[]>([])

  // Extract active address from route
  const segments     = pathname.split('/')
  const activeAddress = segments.length >= 3 ? segments[2] : undefined

  useEffect(() => {
    const load = async () => {
      const c = await getContacts()
      setContacts(c)
    }
    load()

    // Refresh every 30s
    const interval = setInterval(load, 30_000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ background: 'var(--bg-base)' }}>
      <StatusBar isXmtpConnected={false} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar contacts={contacts} activeAddress={activeAddress} />
        <main id="chat-main-area" className="flex-1 flex flex-col overflow-hidden" style={{ background: 'var(--bg-base)' }}>
          {children}
        </main>
      </div>
    </div>
  )
}
