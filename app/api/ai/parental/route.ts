import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

// ─────────────────────────────────────────────────────────────────────────────
//  POST /api/ai/parental
//  Body: { message: string }
//  Returns: { safe: boolean, reason: string }
// ─────────────────────────────────────────────────────────────────────────────

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ safe: true, reason: '' })
  }

  try {
    const { message } = await req.json() as { message: string }

    if (!message || message.trim().length < 2) {
      return NextResponse.json({ safe: true, reason: '' })
    }

    const prompt = `You are a parental content classifier. Determine if this message is safe for children (under 18).
Check for: explicit sexual content, graphic violence, profanity, adult themes, drug references.

Message: "${message}"

Respond ONLY with valid JSON:
{"safe": boolean, "reason": "brief reason if unsafe, empty string if safe"}`

    const response = await client.messages.create({
      model:      'claude-sonnet-4-20250514',
      max_tokens: 100,
      messages:   [{ role: 'user', content: prompt }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON')

    return NextResponse.json(JSON.parse(jsonMatch[0]))
  } catch {
    return NextResponse.json({ safe: true, reason: '' })
  }
}
