import { describe, it, expect } from 'vitest'
import { parse, validateNotation, tokensToString } from './parser'

describe('Parser', () => {
  describe('Basic Parsing', () => {
    it('should parse single direction', () => {
      const result = parse('f')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].type).toBe('direction')
      expect(result.tokens[0].value).toBe('f')
      expect(result.errors).toHaveLength(0)
    })

    it('should parse held directions (uppercase)', () => {
      const result = parse('F')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].type).toBe('direction')
      expect(result.tokens[0].value).toBe('F')
      expect(result.errors).toHaveLength(0)
    })

    it('should parse held diagonal directions', () => {
      const result = parse('DF')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].type).toBe('direction')
      expect(result.tokens[0].value).toBe('DF')
    })

    it('should parse DF+2 (held direction with button)', () => {
      const result = parse('DF+2')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].type).toBe('direction')
      expect(result.tokens[0].value).toBe('DF')
      expect(result.tokens[1].type).toBe('modifier')
      expect(result.tokens[1].value).toBe('+')
      expect(result.tokens[2].type).toBe('button')
      expect(result.tokens[2].value).toBe('2')
    })

    it('should parse single button', () => {
      const result = parse('1')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].type).toBe('button')
      expect(result.tokens[0].value).toBe('1')
    })

    it('should parse single state', () => {
      const result = parse('WS')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].type).toBe('state')
      expect(result.tokens[0].value).toBe('WS')
    })
  })

  describe('Combo Button Parsing', () => {
    it('should parse 1+2 as combo button', () => {
      const result = parse('1+2')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].type).toBe('combo_button')
      expect(result.tokens[0].value).toBe('1+2')
    })

    it('should parse 3+4 as combo button', () => {
      const result = parse('3+4')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].type).toBe('combo_button')
      expect(result.tokens[0].value).toBe('3+4')
    })

    it('should parse all two-button combos', () => {
      const combos = ['1+2', '1+3', '1+4', '2+3', '2+4', '3+4']
      combos.forEach(combo => {
        const result = parse(combo)
        expect(result.tokens).toHaveLength(1)
        expect(result.tokens[0].type).toBe('combo_button')
      })
    })

    it('should parse three-button combos', () => {
      const combos = ['1+2+3', '1+2+4', '1+3+4', '2+3+4']
      combos.forEach(combo => {
        const result = parse(combo)
        expect(result.tokens).toHaveLength(1)
        expect(result.tokens[0].type).toBe('combo_button')
      })
    })

    it('should parse 1+2+3+4 as combo button', () => {
      const result = parse('1+2+3+4')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].type).toBe('combo_button')
      expect(result.tokens[0].value).toBe('1+2+3+4')
    })

    it('should normalize button order (2+1 becomes 1+2)', () => {
      const result = parse('2+1')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].value).toBe('1+2')
    })

    it('should normalize 4+3+2+1 to 1+2+3+4', () => {
      const result = parse('4+3+2+1')
      expect(result.tokens[0].value).toBe('1+2+3+4')
    })
  })

  describe('Direction + Button Combinations', () => {
    it('should parse df+2 (launcher)', () => {
      const result = parse('df+2')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].type).toBe('direction')
      expect(result.tokens[0].value).toBe('df')
      expect(result.tokens[1].type).toBe('modifier')
      expect(result.tokens[1].value).toBe('+')
      expect(result.tokens[2].type).toBe('button')
      expect(result.tokens[2].value).toBe('2')
    })

    it('should parse b+1+2 correctly', () => {
      const result = parse('b+1+2')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].value).toBe('b')
      expect(result.tokens[1].value).toBe('+')
      expect(result.tokens[2].type).toBe('combo_button')
      expect(result.tokens[2].value).toBe('1+2')
    })

    it('should parse f+3+4 correctly', () => {
      const result = parse('f+3+4')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].value).toBe('f')
      expect(result.tokens[1].value).toBe('+')
      expect(result.tokens[2].value).toBe('3+4')
    })
  })

  describe('Sequence Parsing (with spaces)', () => {
    it('should parse f f (forward dash)', () => {
      const result = parse('f f')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].value).toBe('f')
      expect(result.tokens[1].type).toBe('separator')
      expect(result.tokens[2].value).toBe('f')
    })

    it('should parse f f+2 (dash punch)', () => {
      const result = parse('f f+2')
      expect(result.tokens).toHaveLength(5)
      expect(result.tokens.map(t => t.value)).toEqual(['f', ',', 'f', '+', '2'])
    })

    it('should parse multi-hit combo', () => {
      const result = parse('df+2 4 1 2')
      expect(result.tokens.filter(t => t.type === 'separator')).toHaveLength(3)
    })
  })

  describe('State + Move Combinations', () => {
    it('should parse WS+4 (while standing 4)', () => {
      const result = parse('WS+4')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].value).toBe('WS')
      expect(result.tokens[1].value).toBe('+')
      expect(result.tokens[2].value).toBe('4')
    })

    it('should parse FC df+2', () => {
      const result = parse('FC df+2')
      expect(result.tokens).toHaveLength(5)
      expect(result.tokens[0].value).toBe('FC')
      expect(result.tokens[2].value).toBe('df')
    })

    it('should parse CH df+2 (counter hit launcher)', () => {
      const result = parse('CH df+2')
      expect(result.tokens).toHaveLength(5)
      expect(result.tokens[0].value).toBe('CH')
    })

    it('should parse BT 2 2 (back turned combo)', () => {
      const result = parse('BT 2 2')
      expect(result.tokens).toHaveLength(5)
      expect(result.tokens[0].value).toBe('BT')
    })
  })

  describe('Character Stance Moves', () => {
    it('should parse HMS+4 (Lee Hitman Stance)', () => {
      const result = parse('HMS+4')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].type).toBe('state')
      expect(result.tokens[0].value).toBe('HMS')
    })

    it('should parse RFF b+4 (Hwoarang)', () => {
      const result = parse('RFF b+4')
      expect(result.tokens).toHaveLength(5)
      expect(result.tokens[0].value).toBe('RFF')
    })

    it('should parse AOP d+1+2 (Xiaoyu)', () => {
      const result = parse('AOP d+1+2')
      expect(result.tokens).toHaveLength(5)
      expect(result.tokens[0].value).toBe('AOP')
      expect(result.tokens[4].value).toBe('1+2')
    })

    it('should parse ZEN 1 2 (Jin)', () => {
      const result = parse('ZEN 1 2')
      expect(result.tokens).toHaveLength(5)
      expect(result.tokens[0].value).toBe('ZEN')
    })

    it('should parse DCK+1 (Steve)', () => {
      const result = parse('DCK+1')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].value).toBe('DCK')
    })
  })

  describe('Special Input Notation', () => {
    it('should parse 4~3 (slide input) as single bracketed group', () => {
      const result = parse('4~3')
      expect(result.tokens).toHaveLength(4)
      expect(result.tokens[0].value).toBe('[')
      expect(result.tokens[1].value).toBe('4')
      expect(result.tokens[2].value).toBe('3')
      expect(result.tokens[3].value).toBe(']')
    })

    it('should parse RFF 3~4 (Hwoarang Backlash)', () => {
      const result = parse('RFF 3~4')
      expect(result.tokens).toHaveLength(6)
      expect(result.tokens[0].value).toBe('RFF')
      expect(result.tokens[2].value).toBe('[')
      expect(result.tokens[3].value).toBe('3')
      expect(result.tokens[4].value).toBe('4')
      expect(result.tokens[5].value).toBe(']')
    })

    it('should parse EWGF (standalone notation)', () => {
      const result = parse('EWGF')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].value).toBe('EWGF')
    })

    it('should parse CD+1 (Crouch Dash 1)', () => {
      const result = parse('CD+1')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].value).toBe('CD')
    })
  })

  describe('Just Frame Notation', () => {
    it('should parse d+3:4 (just frame)', () => {
      const result = parse('d+3:4')
      expect(result.tokens).toHaveLength(5)
      expect(result.tokens[2].value).toBe('3')
      expect(result.tokens[3].type).toBe('modifier')
      expect(result.tokens[3].value).toBe(':')
      expect(result.tokens[4].value).toBe('4')
    })
  })

  describe('Hold Notation', () => {
    it('should parse [4] (held button)', () => {
      const result = parse('[4]')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].type).toBe('hold')
      expect(result.tokens[0].value).toBe('[')
      expect(result.tokens[1].value).toBe('4')
      expect(result.tokens[2].type).toBe('hold')
      expect(result.tokens[2].value).toBe(']')
    })

    it('should parse [df]+2 (held direction)', () => {
      const result = parse('[df]+2')
      expect(result.tokens).toHaveLength(5)
      expect(result.tokens[0].value).toBe('[')
      expect(result.tokens[1].value).toBe('df')
      expect(result.tokens[2].value).toBe(']')
    })
  })

  describe('Tekken 8 Specific', () => {
    it('should parse HEAT state', () => {
      const result = parse('HEAT')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].value).toBe('HEAT')
    })

    it('should parse RAGE state', () => {
      const result = parse('RAGE')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].value).toBe('RAGE')
    })

    it('should parse Heat Burst 2+3', () => {
      const result = parse('2+3')
      expect(result.tokens).toHaveLength(1)
      expect(result.tokens[0].type).toBe('combo_button')
      expect(result.tokens[0].value).toBe('2+3')
    })
  })

  describe('Comma Handling', () => {
    it('should treat comma as a sequence separator (d,f is two directions)', () => {
      const result = parse('d,f')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].value).toBe('d')
      expect(result.tokens[1].type).toBe('separator')
      expect(result.tokens[2].value).toBe('f')
    })

    it('should parse d,f+2 as d then f+2', () => {
      const result = parse('d,f+2')
      expect(result.tokens).toHaveLength(5)
      expect(result.tokens[0].value).toBe('d')
      expect(result.tokens[1].type).toBe('separator')
      expect(result.tokens[2].value).toBe('f')
      expect(result.tokens[3].value).toBe('+')
      expect(result.tokens[4].value).toBe('2')
    })

    it('should render hit strings like df+1,2 with a separator', () => {
      const result = parse('df+1,2')
      expect(result.tokens.map(t => t.type)).toEqual([
        'direction', 'modifier', 'button', 'separator', 'button',
      ])
    })

    it('should collapse comma followed by space into one separator', () => {
      const result = parse('1, 2')
      expect(result.tokens.filter(t => t.type === 'separator')).toHaveLength(1)
    })
  })

  describe('Slide Marker Preservation', () => {
    it('should keep ~ between directions (b~db backdash cancel)', () => {
      const result = parse('b~db')
      expect(result.tokens).toHaveLength(3)
      expect(result.tokens[0].value).toBe('b')
      expect(result.tokens[1]).toMatchObject({ type: 'modifier', value: '~' })
      expect(result.tokens[2].value).toBe('db')
    })

    it('should keep ~ after a state (SS~b)', () => {
      const result = parse('SS~b')
      expect(result.tokens.map(t => t.value)).toEqual(['SS', '~', 'b'])
    })
  })

  describe('Error Handling', () => {
    it('should report unknown characters', () => {
      const result = parse('f+@+2')
      expect(result.errors).toHaveLength(1)
      expect(result.errors[0].message).toContain('Unknown character')
    })

    it('should still parse valid tokens around errors', () => {
      const result = parse('f@2')
      expect(result.tokens.some(t => t.value === 'f')).toBe(true)
      expect(result.tokens.some(t => t.value === '2')).toBe(true)
    })
  })

  describe('Post-Processing', () => {
    it('should remove leading separators', () => {
      const result = parse(' f')
      expect(result.tokens[0].value).toBe('f')
    })

    it('should remove trailing separators', () => {
      const result = parse('f ')
      expect(result.tokens[result.tokens.length - 1].value).toBe('f')
    })

    it('should collapse consecutive separators', () => {
      const result = parse('f  2')
      const separators = result.tokens.filter(t => t.type === 'separator')
      expect(separators).toHaveLength(1)
    })
  })

  describe('Real Combo Examples', () => {
    it('should parse Kazuya EWGF combo: EWGF df+1 4 f+3', () => {
      const result = parse('EWGF df+1 4 f+3')
      expect(result.errors).toHaveLength(0)
      expect(result.tokens.length).toBeGreaterThan(0)
    })

    it('should parse Jin combo: CH df+2 b f+2 1 2', () => {
      const result = parse('CH df+2 b f+2 1 2')
      expect(result.errors).toHaveLength(0)
      expect(result.tokens.some(t => t.value === 'CH')).toBe(true)
    })

    it('should parse King combo: WS+4 1 db+2 2 3', () => {
      const result = parse('WS+4 1 db+2 2 3')
      expect(result.errors).toHaveLength(0)
      expect(result.tokens.some(t => t.value === 'WS')).toBe(true)
    })

    it('should parse Hwoarang combo: RFF 3~4 f+4 LFS+3', () => {
      const result = parse('RFF 3~4 f+4 LFS+3')
      expect(result.errors).toHaveLength(0)
      expect(result.tokens.some(t => t.value === 'RFF')).toBe(true)
      expect(result.tokens.some(t => t.value === 'LFS')).toBe(true)
    })

    it('should parse Lee combo: HMS+4 f+4 3 HMS+4', () => {
      const result = parse('HMS+4 f+4 3 HMS+4')
      expect(result.errors).toHaveLength(0)
      const hmsTokens = result.tokens.filter(t => t.value === 'HMS')
      expect(hmsTokens).toHaveLength(2)
    })
  })
})

describe('validateNotation', () => {
  it('should return valid for correct notation', () => {
    expect(validateNotation('df+2').valid).toBe(true)
    expect(validateNotation('WS+4').valid).toBe(true)
    expect(validateNotation('f f+2').valid).toBe(true)
  })

  it('should return invalid for notation with errors', () => {
    expect(validateNotation('f+@+2').valid).toBe(false)
    expect(validateNotation('invalid@char').valid).toBe(false)
  })
})

describe('tokensToString', () => {
  it('should convert tokens back to string', () => {
    const { tokens } = parse('df+2')
    const str = tokensToString(tokens)
    expect(str).toContain('df')
    expect(str).toContain('+')
    expect(str).toContain('2')
  })
})
