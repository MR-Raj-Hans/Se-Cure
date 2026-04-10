import { NextRequest, NextResponse } from 'next/server'

// ─────────────────────────────────────────────────────────────────────────────
//  POST /api/ai/suggest
//  Body: { emotion: string }
//  Returns: { joke: string }  (fetches from jokeapi.dev — free, no key)
// ─────────────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const { emotion } = await req.json() as { emotion: string }

    // For sad/stressed/anxious emotions, return a wholesome joke
    if (['sad', 'anxious', 'stressed', 'angry', 'grief'].includes(emotion)) {
      try {
        const res = await fetch(
          'https://v2.jokeapi.dev/joke/Pun,Miscellaneous?blacklistFlags=nsfw,racist,sexist,explicit&type=single',
          { next: { revalidate: 0 } }
        )
        if (res.ok) {
          const data = await res.json() as { joke: string; setup?: string; delivery?: string }
          const joke = data.joke ?? `${data.setup} ... ${data.delivery}`
          return NextResponse.json({ joke })
        }
      } catch { /* fallback below */ }
    }

    // Fallback joke
    const fallbacks = [
      "Why don't scientists trust atoms? Because they make up everything! 😄",
      "I told my computer I needed a break. Now it won't stop sending me Kit-Kat ads. 🍫",
      "Why did the scarecrow win an award? Because he was outstanding in his field! 🌾",
      "What do you call a fake noodle? An impasta! 🍝",
      "Why couldn't the bicycle stand up by itself? It was two-tired! 🚲",
    ]
    const joke = fallbacks[Math.floor(Math.random() * fallbacks.length)]
    return NextResponse.json({ joke })
  } catch {
    return NextResponse.json({ joke: "Here's a smile just for you! 😊" })
  }
}
