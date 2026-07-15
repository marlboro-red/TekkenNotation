import { STANCES, STATES } from '../data/notation'

export type RawTokenType =
  | 'DIRECTION'
  | 'HELD_DIRECTION'
  | 'BUTTON'
  | 'STATE'
  | 'PLUS'
  | 'TILDE'
  | 'COLON'
  | 'COMMA'
  | 'SPACE'
  | 'HOLD_OPEN'
  | 'HOLD_CLOSE'
  | 'UNKNOWN'

export interface RawToken {
  type: RawTokenType
  value: string
  position: number
}

// All named states/stances, matched case-insensitively. Sorted longest-first so
// names sharing a prefix always resolve to the longest match (SSL before SS,
// SWL/SWR before SW, FLEA before FLE, PEWGF before EWGF, ...).
const NAMED_STATES: string[] = [...new Set<string>([...STANCES, ...STATES])].sort(
  (a, b) => b.length - a.length
)

// Regex alternation tries branches left to right, so the longest-first sort
// above guarantees longest-match semantics.
const STATE_PATTERN = new RegExp(`^(?:${NAMED_STATES.join('|')})`, 'i')

// Lowercased input -> canonical display name (preserves iWS, hFC, qcf, ...).
const STATE_CANONICAL: Record<string, string> = Object.fromEntries(
  NAMED_STATES.map((name) => [name.toLowerCase(), name])
)
// Shorthands that normalize to a different canonical name.
Object.assign(STATE_CANONICAL, { r: 'RAGE', h: 'HEAT', 't!': 'TOR' })

const TOKEN_PATTERNS: [RegExp, RawTokenType][] = [
  [/^T!/i, 'STATE'],
  // R/H shorthands only apply when not part of a longer name (RFF, HMS, ...)
  [/^R(?![A-Za-z])/i, 'STATE'],
  [/^H(?![A-Za-z])/i, 'STATE'],
  // Held directions are written in uppercase
  [/^DF(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^DB(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^UF(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^UB(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^F(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^B(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^D(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^U(?![A-Za-z])/, 'HELD_DIRECTION'],
  // Named states must be tried before directions so DFG/DBT don't tokenize as df/db
  [STATE_PATTERN, 'STATE'],
  [/^df/i, 'DIRECTION'],
  [/^db/i, 'DIRECTION'],
  [/^uf/i, 'DIRECTION'],
  [/^ub/i, 'DIRECTION'],
  [/^[fbdun]/i, 'DIRECTION'],
  [/^[1-4]/, 'BUTTON'],
  [/^\+/, 'PLUS'],
  [/^~/, 'TILDE'],
  [/^:/, 'COLON'],
  [/^,/, 'COMMA'],
  [/^\[/, 'HOLD_OPEN'],
  [/^\]/, 'HOLD_CLOSE'],
  [/^\s+/, 'SPACE'],
]

export function tokenize(input: string): RawToken[] {
  const tokens: RawToken[] = []
  let position = 0
  let remaining = input

  while (remaining.length > 0) {
    let matched = false

    for (const [pattern, type] of TOKEN_PATTERNS) {
      const match = remaining.match(pattern)
      if (match) {
        const value = match[0]
        tokens.push({
          type,
          value: normalizeValue(type, value),
          position,
        })
        position += value.length
        remaining = remaining.slice(value.length)
        matched = true
        break
      }
    }

    if (!matched) {
      tokens.push({
        type: 'UNKNOWN',
        value: remaining[0],
        position,
      })
      position += 1
      remaining = remaining.slice(1)
    }
  }

  return tokens
}

function normalizeValue(type: RawTokenType, value: string): string {
  switch (type) {
    case 'DIRECTION':
      return value.toLowerCase()
    case 'HELD_DIRECTION':
      return value.toUpperCase()
    case 'STATE':
      return STATE_CANONICAL[value.toLowerCase()] ?? value.toUpperCase()
    default:
      return value
  }
}
