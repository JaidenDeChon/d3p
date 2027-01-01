import assert from 'node:assert/strict'
import { test } from 'node:test'
import { citedIn, plainText, readAnswer } from '../shared/answer.ts'
import { split } from '../src/marks.ts'
import { layOut } from '../src/web.ts'

const TEXT = '**Boil it.**\n1. Bring it to a boil. [2, 3]\n2) Let it cool. [2]\nWarning: Steam burns. [4]\nNext: How long does it keep? | What about bleach?'

test('reads steps, warnings, sources and what to ask next', () => {
  const { lines, next } = readAnswer(TEXT)
  assert.deepEqual(lines, [
    { kind: 'text', text: 'Boil it.', cites: [] },
    { kind: 'step', text: 'Bring it to a boil.', cites: [2, 3] },
    { kind: 'step', text: 'Let it cool.', cites: [2] },
    { kind: 'warn', text: 'Steam burns.', cites: [4] },
  ])
  assert.deepEqual(next, ['How long does it keep?', 'What about bleach?'])
  assert.deepEqual(citedIn(TEXT), [2, 3, 4])
})

test('copying leaves out the source numbers and the questions', () => {
  assert.equal(plainText(readAnswer(TEXT)), 'Boil it.\n1. Bring it to a boil.\n2. Let it cool.\nWarning: Steam burns.')
})

test('marks the words searched for, whatever they hold', () => {
  assert.deepEqual(split('Burn care for burns', 'burn').filter(p => p.hit).map(p => p.text), ['Burn', 'burn'])
  assert.deepEqual(split('Crème brûlée', 'crème').filter(p => p.hit).map(p => p.text), ['Crème'])
  assert.deepEqual(split('a (b) c', '(').map(p => p.text), ['a (b) c'])
})

test('the links around a page stay inside the room, beside their parents', () => {
  const card = (id: string, step: 0 | 1 | 2, parent?: string) => ({ id, title: id, collection: '', shelf: 'medicine' as const, kind: 'reference' as const, step, parent })
  const { spots, lines } = layOut({ spots: [card('a', 0), card('b', 1), card('c', 1), card('d', 2, 'b'), card('e', 2, 'b')], lines: [['a', 'b'], ['b', 'd'], ['b', 'gone']] })
  assert.equal(spots.length, 5)
  assert.equal(lines.length, 2)
  assert(spots.every(s => s.x > 0 && s.x < 1 && s.y > 0 && s.y < 1))
})
