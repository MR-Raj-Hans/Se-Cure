import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

// ─────────────────────────────────────────────────────────────────────────────
//  POST /api/ai/moderate
//  Body: { message: string, categories: string[] }
//  Returns: { flagged, category, confidence }
// ─────────────────────────────────────────────────────────────────────────────

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ flagged: false, category: null, confidence: 0 })
  }

  try {
    const { message, categories } = await req.json() as {
      message:    string
      categories: string[]
    }

    if (!message || !categories || categories.length === 0) {
      return NextResponse.json({ flagged: false, category: null, confidence: 0 })
    }

    const prompt = `You are a content safety classifier. Analyze this message and determine if it contains any of these categories: ${categories.join(', ')}.

Message: "${message}"

Respond ONLY with valid JSON (no markdown, no explanation):
{"flagged": boolean, "category": "category_name_or_null", "confidence": 0.0-1.0}`

    const response = await client.messages.create({
      model:      'claude-sonnet-4-20250514',
      max_tokens: 100,
      messages:   [{ role: 'user', content: prompt }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON in response')

    return NextResponse.json(JSON.parse(jsonMatch[0]))
  } catch {
    return NextResponse.json({ flagged: false, category: null, confidence: 0 })
  }
}
