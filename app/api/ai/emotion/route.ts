import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

// ─────────────────────────────────────────────────────────────────────────────
//  POST /api/ai/emotion
//  Body: { messages: string[], userName: string }
//  Returns: { emotion, intensity, suggestion, action }
// ─────────────────────────────────────────────────────────────────────────────

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ emotion: 'neutral', intensity: 0, suggestion: '', action: 'none' })
  }

  try {
    const { messages, userName = 'the user' } = await req.json() as {
      messages: string[]
      userName?: string
    }

    if (!messages || messages.length === 0) {
      return NextResponse.json({ emotion: 'neutral', intensity: 0, suggestion: '', action: 'none' })
    }

    const prompt = `You are an empathetic emotional wellness assistant in a private chat app.
Analyze the emotional tone of these recent messages from ${userName}:

${messages.map((m, i) => `Message ${i + 1}: "${m}"`).join('\n')}

Detect the emotional state and respond ONLY with valid JSON (no markdown, no explanation):
{
  "emotion": "one of: happy, sad, angry, anxious, stressed, neutral, excited, grief",
  "intensity": 0.0 to 1.0,
  "suggestion": "a warm, brief, supportive message (max 2 sentences)",
  "action": "none if intensity < 0.4, suggest if 0.4-0.7, alert if 0.7-0.9, emergency if > 0.9"
}

Be warm and human. Never be clinical or alarming. Focus on gentle support.`

    const response = await client.messages.create({
      model:      'claude-sonnet-4-20250514',
      max_tokens: 300,
      messages:   [{ role: 'user', content: prompt }],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON in response')

    const result = JSON.parse(jsonMatch[0])
    return NextResponse.json(result)
  } catch {
    return NextResponse.json({ emotion: 'neutral', intensity: 0, suggestion: '', action: 'none' })
  }
}
