/** Reads what the model wrote. It is plain text with [1] for sources, numbered steps, "Warning:" lines and a last "Next:" line. */
export interface Line { kind: 'step' | 'text' | 'warn', text: string, cites: number[] }
export interface Answer { lines: Line[], next: string[] }

const CITE = /\s*\[(\d+(?:\s*,\s*\d+)*)\]/g
const STEP = /^(?:\d+[.)]|[-*•])\s+/
const WARNING = /^warning:\s*/i
const NEXT = /^next:\s*/i

const numbers = (text: string) => [...text.matchAll(CITE)].flatMap(m => m[1].split(',').map(Number))
export const citedIn = (text: string) => [...new Set(numbers(text))]

export function readAnswer(text: string): Answer {
  const rows = text.split('\n').map(row => row.replaceAll('**', '').replace(/^#+\s*/, '').trim()).filter(Boolean)
  const next = rows.filter(r => NEXT.test(r)).flatMap(r => r.replace(NEXT, '').split('|')).map(q => q.trim()).filter(Boolean)
  const lines = rows.filter(r => !NEXT.test(r)).map((row): Line => {
    const bare = row.replace(STEP, '')
    const kind = WARNING.test(bare) ? 'warn' : STEP.test(row) ? 'step' : 'text'
    return { kind, text: bare.replace(WARNING, '').replace(CITE, '').trim(), cites: [...new Set(numbers(row))] }
  })
  return { lines, next }
}

/** What Copy and Play use. */
export function plainText({ lines }: Answer): string {
  let step = 0
  return lines.map(l => (l.kind === 'step' ? `${++step}. ${l.text}` : l.kind === 'warn' ? `Warning: ${l.text}` : l.text)).join('\n')
}
