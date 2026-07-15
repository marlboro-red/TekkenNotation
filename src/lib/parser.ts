import { Token, createToken, COMBO_BUTTONS } from '../data/notation'
import { tokenize, RawToken } from './tokenizer'

export interface ParseResult {
  tokens: Token[]
  errors: ParseError[]
}

export interface ParseError {
  message: string
  position: number
}

export function parse(input: string): ParseResult {
  const rawTokens = tokenize(input)
  const tokens: Token[] = []
  const errors: ParseError[] = []

  let i = 0

  while (i < rawTokens.length) {
    const token = rawTokens[i]

    switch (token.type) {
      case 'DIRECTION':
        tokens.push(createToken('direction', token.value))
        i++
        break

      case 'HELD_DIRECTION':
        tokens.push(createToken('direction', token.value))
        i++
        break

      case 'BUTTON': {
        const comboResult = tryParseComboButton(rawTokens, i)
        if (comboResult) {
          tokens.push(comboResult.token)
          i = comboResult.nextIndex
        } else {
          tokens.push(createToken('button', token.value))
          i++
        }
        break
      }

      case 'STATE': {
        const motionExpansion = expandMotionShortcut(token.value)
        if (motionExpansion) {
          for (const dir of motionExpansion) {
            tokens.push(createToken('direction', dir))
          }
        } else {
          tokens.push(createToken('state', token.value))
        }
        i++
        break
      }

      case 'PLUS':
        tokens.push(createToken('modifier', '+'))
        i++
        break

      case 'TILDE':
        tokens.push(createToken('modifier', '~'))
        i++
        break

      case 'COLON':
        tokens.push(createToken('modifier', ':'))
        i++
        break

      case 'SPACE':
      case 'COMMA':
        tokens.push(createToken('separator', ','))
        i++
        break

      case 'HOLD_OPEN':
        tokens.push(createToken('hold', '['))
        i++
        break

      case 'HOLD_CLOSE':
        tokens.push(createToken('hold', ']'))
        i++
        break

      case 'UNKNOWN':
        errors.push({
          message: `Unknown character: ${token.value}`,
          position: token.position,
        })
        i++
        break

      default:
        i++
    }
  }

  const cleanedTokens = postProcessTokens(tokens)

  return { tokens: cleanedTokens, errors }
}

function expandMotionShortcut(value: string): string[] | null {
  const motionMap: Record<string, string[]> = {
    'qcf': ['d', 'df', 'f'],
    'qcb': ['d', 'db', 'b'],
    'hcf': ['b', 'db', 'd', 'df', 'f'],
    'hcb': ['f', 'df', 'd', 'db', 'b'],
  }
  return motionMap[value] ?? null
}

function tryParseComboButton(
  tokens: RawToken[],
  startIndex: number
): { token: Token; nextIndex: number } | null {
  const buttons: string[] = []
  let i = startIndex

  while (i < tokens.length) {
    const current = tokens[i]

    if (current.type === 'BUTTON') {
      buttons.push(current.value)
      i++

      if (i < tokens.length && tokens[i].type === 'PLUS') {
        const nextToken = tokens[i + 1]
        if (nextToken && nextToken.type === 'BUTTON') {
          i++
          continue
        }
      }
      break
    } else {
      break
    }
  }

  if (buttons.length > 1) {
    const sortedButtons = buttons.sort((a, b) => parseInt(a) - parseInt(b))
    const comboValue = sortedButtons.join('+')

    if (COMBO_BUTTONS.includes(comboValue as typeof COMBO_BUTTONS[number])) {
      return {
        token: createToken('combo_button', comboValue),
        nextIndex: i,
      }
    }
  }

  return null
}

function postProcessTokens(tokens: Token[]): Token[] {
  const expanded: Token[] = []

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]

    if (token.type === 'modifier' && token.value === '~') {
      const prevToken = expanded[expanded.length - 1]
      const nextToken = tokens[i + 1]

      if (prevToken && (prevToken.type === 'button' || prevToken.type === 'combo_button') &&
          nextToken && (nextToken.type === 'button' || nextToken.type === 'combo_button')) {
        expanded.pop()
        expanded.push(createToken('hold', '['))
        expanded.push(prevToken)
        expanded.push(createToken(nextToken.type, nextToken.value))
        expanded.push(createToken('hold', ']'))
        i++
        continue
      }
      // Not a button piano input (e.g. b~db, SS~b): keep the slide marker
      // visible instead of silently dropping it.
    }

    expanded.push(token)
  }

  const result: Token[] = []

  for (let i = 0; i < expanded.length; i++) {
    const token = expanded[i]
    const prevToken = result[result.length - 1]

    if (token.type === 'separator' && prevToken?.type === 'separator') {
      continue
    }

    if (token.type === 'separator' && result.length === 0) {
      continue
    }

    result.push(token)
  }

  if (result.length > 0 && result[result.length - 1].type === 'separator') {
    result.pop()
  }

  return result
}

export function tokensToString(tokens: Token[]): string {
  return tokens.map(t => t.display).join('')
}

export function validateNotation(input: string): { valid: boolean; errors: ParseError[] } {
  const { errors } = parse(input)
  return {
    valid: errors.length === 0,
    errors,
  }
}
