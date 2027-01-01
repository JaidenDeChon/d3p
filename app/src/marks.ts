/** Splits text around the words searched for, so they can be marked. */
export interface Piece { text: string, hit: boolean }

const wordsOf = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)

export function split(text: string, query: string): Piece[] {
  const words = wordsOf(query)
  if (!words.length) return [{ text, hit: false }]
  // With one group to capture, every second part is a match.
  const parts = text.split(new RegExp(`(?<![\\p{L}\\p{N}])(${words.join('|')})`, 'giu'))
  return parts.map((part, i) => ({ text: part, hit: i % 2 === 1 })).filter(p => p.text)
}
