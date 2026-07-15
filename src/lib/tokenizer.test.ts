import { describe, it, expect } from 'vitest'
import { tokenize } from './tokenizer'

describe('Tokenizer', () => {
  describe('Direction Inputs', () => {
    it('should tokenize single directions', () => {
      expect(tokenize('f')).toEqual([{ type: 'DIRECTION', value: 'f', position: 0 }])
      expect(tokenize('b')).toEqual([{ type: 'DIRECTION', value: 'b', position: 0 }])
      expect(tokenize('d')).toEqual([{ type: 'DIRECTION', value: 'd', position: 0 }])
      expect(tokenize('u')).toEqual([{ type: 'DIRECTION', value: 'u', position: 0 }])
      expect(tokenize('n')).toEqual([{ type: 'DIRECTION', value: 'n', position: 0 }])
    })

    it('should tokenize held directions (uppercase)', () => {
      expect(tokenize('F')).toEqual([{ type: 'HELD_DIRECTION', value: 'F', position: 0 }])
      expect(tokenize('B')).toEqual([{ type: 'HELD_DIRECTION', value: 'B', position: 0 }])
      expect(tokenize('D')).toEqual([{ type: 'HELD_DIRECTION', value: 'D', position: 0 }])
      expect(tokenize('U')).toEqual([{ type: 'HELD_DIRECTION', value: 'U', position: 0 }])
    })

    it('should tokenize held diagonal directions (uppercase)', () => {
      expect(tokenize('DF')).toEqual([{ type: 'HELD_DIRECTION', value: 'DF', position: 0 }])
      expect(tokenize('DB')).toEqual([{ type: 'HELD_DIRECTION', value: 'DB', position: 0 }])
      expect(tokenize('UF')).toEqual([{ type: 'HELD_DIRECTION', value: 'UF', position: 0 }])
      expect(tokenize('UB')).toEqual([{ type: 'HELD_DIRECTION', value: 'UB', position: 0 }])
    })

    it('should tokenize diagonal directions', () => {
      expect(tokenize('df')).toEqual([{ type: 'DIRECTION', value: 'df', position: 0 }])
      expect(tokenize('db')).toEqual([{ type: 'DIRECTION', value: 'db', position: 0 }])
      expect(tokenize('uf')).toEqual([{ type: 'DIRECTION', value: 'uf', position: 0 }])
      expect(tokenize('ub')).toEqual([{ type: 'DIRECTION', value: 'ub', position: 0 }])
    })

    it('should tokenize d,f as separate directions (not diagonal)', () => {
      const result = tokenize('d,f')
      expect(result).toHaveLength(3)
      expect(result[0]).toEqual({ type: 'DIRECTION', value: 'd', position: 0 })
      expect(result[1]).toEqual({ type: 'COMMA', value: ',', position: 1 })
      expect(result[2]).toEqual({ type: 'DIRECTION', value: 'f', position: 2 })
    })

    it('should distinguish between held and tap directions by case', () => {
      expect(tokenize('F')[0].type).toBe('HELD_DIRECTION')
      expect(tokenize('F')[0].value).toBe('F')
      expect(tokenize('f')[0].type).toBe('DIRECTION')
      expect(tokenize('f')[0].value).toBe('f')
      expect(tokenize('DF')[0].type).toBe('HELD_DIRECTION')
      expect(tokenize('DF')[0].value).toBe('DF')
      expect(tokenize('df')[0].type).toBe('DIRECTION')
      expect(tokenize('df')[0].value).toBe('df')
    })

    it('should tokenize direction sequences with spaces', () => {
      const result = tokenize('f f')
      expect(result).toHaveLength(3)
      expect(result[0]).toEqual({ type: 'DIRECTION', value: 'f', position: 0 })
      expect(result[1]).toEqual({ type: 'SPACE', value: ' ', position: 1 })
      expect(result[2]).toEqual({ type: 'DIRECTION', value: 'f', position: 2 })
    })
  })

  describe('Button Inputs', () => {
    it('should tokenize single buttons', () => {
      expect(tokenize('1')).toEqual([{ type: 'BUTTON', value: '1', position: 0 }])
      expect(tokenize('2')).toEqual([{ type: 'BUTTON', value: '2', position: 0 }])
      expect(tokenize('3')).toEqual([{ type: 'BUTTON', value: '3', position: 0 }])
      expect(tokenize('4')).toEqual([{ type: 'BUTTON', value: '4', position: 0 }])
    })

    it('should tokenize button combinations with plus', () => {
      const result = tokenize('1+2')
      expect(result).toHaveLength(3)
      expect(result[0]).toEqual({ type: 'BUTTON', value: '1', position: 0 })
      expect(result[1]).toEqual({ type: 'PLUS', value: '+', position: 1 })
      expect(result[2]).toEqual({ type: 'BUTTON', value: '2', position: 2 })
    })
  })

  describe('State Inputs', () => {
    it('should tokenize common states', () => {
      expect(tokenize('WS')[0]).toEqual({ type: 'STATE', value: 'WS', position: 0 })
      expect(tokenize('WR')[0]).toEqual({ type: 'STATE', value: 'WR', position: 0 })
      expect(tokenize('FC')[0]).toEqual({ type: 'STATE', value: 'FC', position: 0 })
      expect(tokenize('BT')[0]).toEqual({ type: 'STATE', value: 'BT', position: 0 })
      expect(tokenize('CH')[0]).toEqual({ type: 'STATE', value: 'CH', position: 0 })
    })

    it('should tokenize sidestep states', () => {
      expect(tokenize('SS')[0]).toEqual({ type: 'STATE', value: 'SS', position: 0 })
      expect(tokenize('SSL')[0]).toEqual({ type: 'STATE', value: 'SSL', position: 0 })
      expect(tokenize('SSR')[0]).toEqual({ type: 'STATE', value: 'SSR', position: 0 })
    })

    it('should be case insensitive for states', () => {
      expect(tokenize('ws')[0].value).toBe('WS')
      expect(tokenize('fc')[0].value).toBe('FC')
      expect(tokenize('ch')[0].value).toBe('CH')
    })

    it('should tokenize iWS (instant while standing)', () => {
      expect(tokenize('iWS')[0].value).toBe('iWS')
      expect(tokenize('iws')[0].value).toBe('iWS')
    })

    it('should tokenize Tekken 8 specific states', () => {
      expect(tokenize('HEAT')[0].value).toBe('HEAT')
      expect(tokenize('RAGE')[0].value).toBe('RAGE')
      expect(tokenize('CC')[0].value).toBe('CC')
    })

    it('should tokenize shorthand state notations', () => {
      expect(tokenize('R')[0]).toEqual({ type: 'STATE', value: 'RAGE', position: 0 })
      expect(tokenize('H')[0]).toEqual({ type: 'STATE', value: 'HEAT', position: 0 })
      expect(tokenize('T!')[0]).toEqual({ type: 'STATE', value: 'TOR', position: 0 })
    })

    it('should not match R shorthand when followed by letters', () => {
      expect(tokenize('RFF')[0].value).toBe('RFF')
      expect(tokenize('RFS')[0].value).toBe('RFS')
    })

    it('should not match H shorthand when followed by letters', () => {
      expect(tokenize('HMS')[0].value).toBe('HMS')
      expect(tokenize('HYP')[0].value).toBe('HYP')
    })
  })

  describe('Character Stances', () => {
    describe('Mishima Family', () => {
      it('should tokenize crouch dash (CD)', () => {
        expect(tokenize('CD')[0].value).toBe('CD')
      })

      it('should tokenize EWGF and WGF', () => {
        expect(tokenize('EWGF')[0].value).toBe('EWGF')
        expect(tokenize('WGF')[0].value).toBe('WGF')
      })
    })

    describe('Hwoarang Stances', () => {
      it('should tokenize foot forward stances', () => {
        expect(tokenize('LFF')[0].value).toBe('LFF')
        expect(tokenize('RFF')[0].value).toBe('RFF')
        expect(tokenize('LFS')[0].value).toBe('LFS')
        expect(tokenize('RFS')[0].value).toBe('RFS')
      })
    })

    describe('Steve Fox Stances', () => {
      it('should tokenize Steve stances', () => {
        expect(tokenize('DCK')[0].value).toBe('DCK')
        expect(tokenize('FLK')[0].value).toBe('FLK')
        expect(tokenize('PKB')[0].value).toBe('PKB')
        expect(tokenize('SWA')[0].value).toBe('SWA')
        expect(tokenize('SWY')[0].value).toBe('SWY')
      })
    })

    describe('Ling Xiaoyu Stances', () => {
      it('should tokenize Xiaoyu stances', () => {
        expect(tokenize('AOP')[0].value).toBe('AOP')
        expect(tokenize('HYP')[0].value).toBe('HYP')
      })
    })

    describe('Jin Kazama Stances', () => {
      it('should tokenize Jin stances', () => {
        expect(tokenize('ZEN')[0].value).toBe('ZEN')
        expect(tokenize('CDS')[0]).toBeDefined()
      })
    })

    describe('Lee/Violet Stances', () => {
      it('should tokenize Hitman Stance', () => {
        expect(tokenize('HMS')[0].value).toBe('HMS')
        expect(tokenize('MS')[0].value).toBe('MS')
      })
    })

    describe('Lei Wulong Stances', () => {
      it('should tokenize Lei animal stances', () => {
        expect(tokenize('DGF')[0].value).toBe('DGF')
        expect(tokenize('PHX')[0].value).toBe('PHX')
        expect(tokenize('TRT')[0].value).toBe('TRT')
        expect(tokenize('SNK')[0].value).toBe('SNK')
      })
    })

    describe('King/Armor King Stances', () => {
      it('should tokenize grappling stances', () => {
        expect(tokenize('GRF')[0].value).toBe('GRF')
        expect(tokenize('JGR')[0].value).toBe('JGR')
        expect(tokenize('JGS')[0].value).toBe('JGS')
      })
    })

    describe('Yoshimitsu Stances', () => {
      it('should tokenize Yoshimitsu stances', () => {
        expect(tokenize('MED')[0].value).toBe('MED')
        expect(tokenize('FLE')[0].value).toBe('FLE')
        expect(tokenize('NSS')[0].value).toBe('NSS')
        expect(tokenize('IND')[0].value).toBe('IND')
      })
    })

    describe('Bryan Fury Stances', () => {
      it('should tokenize Bryan stances', () => {
        expect(tokenize('SWY')[0].value).toBe('SWY')
        expect(tokenize('SLS')[0].value).toBe('SLS')
      })
    })

    describe('Alisa Stances', () => {
      it('should tokenize Alisa stances', () => {
        expect(tokenize('DES')[0].value).toBe('DES')
        expect(tokenize('BOT')[0].value).toBe('BOT')
      })
    })
  })

  describe('Modifiers', () => {
    it('should tokenize plus modifier', () => {
      expect(tokenize('+')[0]).toEqual({ type: 'PLUS', value: '+', position: 0 })
    })

    it('should tokenize tilde (slide input)', () => {
      expect(tokenize('~')[0]).toEqual({ type: 'TILDE', value: '~', position: 0 })
    })

    it('should tokenize colon (just frame)', () => {
      expect(tokenize(':')[0]).toEqual({ type: 'COLON', value: ':', position: 0 })
    })

    it('should tokenize space (sequence)', () => {
      expect(tokenize(' ')[0]).toEqual({ type: 'SPACE', value: ' ', position: 0 })
    })
  })

  describe('Hold Brackets', () => {
    it('should tokenize hold brackets', () => {
      expect(tokenize('[')[0]).toEqual({ type: 'HOLD_OPEN', value: '[', position: 0 })
      expect(tokenize(']')[0]).toEqual({ type: 'HOLD_CLOSE', value: ']', position: 0 })
    })
  })

  describe('Complex Notation Strings', () => {
    it('should tokenize df+2 (common launcher)', () => {
      const result = tokenize('df+2')
      expect(result).toHaveLength(3)
      expect(result[0].value).toBe('df')
      expect(result[1].value).toBe('+')
      expect(result[2].value).toBe('2')
    })

    it('should tokenize WS+4 (while standing 4)', () => {
      const result = tokenize('WS+4')
      expect(result).toHaveLength(3)
      expect(result[0].value).toBe('WS')
      expect(result[1].value).toBe('+')
      expect(result[2].value).toBe('4')
    })

    it('should tokenize f f+2 (dash punch)', () => {
      const result = tokenize('f f+2')
      expect(result).toHaveLength(5)
      expect(result[0].value).toBe('f')
      expect(result[1].type).toBe('SPACE')
      expect(result[2].value).toBe('f')
      expect(result[3].value).toBe('+')
      expect(result[4].value).toBe('2')
    })

    it('should tokenize b+1+2 (back plus double punch)', () => {
      const result = tokenize('b+1+2')
      expect(result).toHaveLength(5)
      expect(result[0].value).toBe('b')
      expect(result[1].value).toBe('+')
      expect(result[2].value).toBe('1')
      expect(result[3].value).toBe('+')
      expect(result[4].value).toBe('2')
    })

    it('should tokenize CH df+2 (counter hit launcher)', () => {
      const result = tokenize('CH df+2')
      expect(result).toHaveLength(5)
      expect(result[0].value).toBe('CH')
      expect(result[1].type).toBe('SPACE')
      expect(result[2].value).toBe('df')
      expect(result[3].value).toBe('+')
      expect(result[4].value).toBe('2')
    })

    it('should tokenize EWGF notation (f n d,f+2)', () => {
      const result = tokenize('f n d,f+2')
      expect(result.filter(t => t.type === 'DIRECTION').map(t => t.value)).toEqual(['f', 'n', 'd', 'f'])
    })

    it('should tokenize 4~3 (piano input)', () => {
      const result = tokenize('4~3')
      expect(result).toHaveLength(3)
      expect(result[0].value).toBe('4')
      expect(result[1].value).toBe('~')
      expect(result[2].value).toBe('3')
    })

    it('should tokenize HMS+4 (Hitman Stance 4)', () => {
      const result = tokenize('HMS+4')
      expect(result).toHaveLength(3)
      expect(result[0].value).toBe('HMS')
      expect(result[1].value).toBe('+')
      expect(result[2].value).toBe('4')
    })

    it('should tokenize RFF b+4 (Right Foot Forward back 4)', () => {
      const result = tokenize('RFF b+4')
      expect(result).toHaveLength(5)
      expect(result[0].value).toBe('RFF')
      expect(result[1].type).toBe('SPACE')
      expect(result[2].value).toBe('b')
      expect(result[3].value).toBe('+')
      expect(result[4].value).toBe('4')
    })

    it('should tokenize [4] (held 4)', () => {
      const result = tokenize('[4]')
      expect(result).toHaveLength(3)
      expect(result[0].type).toBe('HOLD_OPEN')
      expect(result[1].value).toBe('4')
      expect(result[2].type).toBe('HOLD_CLOSE')
    })
  })

  describe('Comma Handling', () => {
    it('should emit a COMMA token (d,f is not df)', () => {
      const result = tokenize('d,f')
      expect(result).toHaveLength(3)
      expect(result[0].value).toBe('d')
      expect(result[1].type).toBe('COMMA')
      expect(result[2].value).toBe('f')
    })

    it('should allow d,f+2 notation', () => {
      const result = tokenize('d,f+2')
      expect(result).toHaveLength(5)
      expect(result[0].value).toBe('d')
      expect(result[1].type).toBe('COMMA')
      expect(result[2].value).toBe('f')
      expect(result[3].value).toBe('+')
      expect(result[4].value).toBe('2')
    })
  })

  describe('Pattern Shadowing Regressions', () => {
    it('should tokenize stances that start with a direction digraph', () => {
      expect(tokenize('DBT')).toEqual([{ type: 'STATE', value: 'DBT', position: 0 }])
      expect(tokenize('dbt')).toEqual([{ type: 'STATE', value: 'DBT', position: 0 }])
      expect(tokenize('DFG')).toEqual([{ type: 'STATE', value: 'DFG', position: 0 }])
      expect(tokenize('dfg')).toEqual([{ type: 'STATE', value: 'DFG', position: 0 }])
    })

    it('should tokenize SWL/SWR (not SW + leftover)', () => {
      expect(tokenize('SWL')).toEqual([{ type: 'STATE', value: 'SWL', position: 0 }])
      expect(tokenize('SWR')).toEqual([{ type: 'STATE', value: 'SWR', position: 0 }])
      expect(tokenize('swl')).toEqual([{ type: 'STATE', value: 'SWL', position: 0 }])
      expect(tokenize('swr')).toEqual([{ type: 'STATE', value: 'SWR', position: 0 }])
    })

    it('should accept lowercase r/h shorthands', () => {
      expect(tokenize('r')[0]).toEqual({ type: 'STATE', value: 'RAGE', position: 0 })
      expect(tokenize('h')[0]).toEqual({ type: 'STATE', value: 'HEAT', position: 0 })
    })

    it('should round-trip every named stance and state in both cases', async () => {
      const { STANCES, STATES } = await import('../data/notation')
      for (const name of [...STANCES, ...STATES]) {
        for (const variant of [name, name.toLowerCase(), name.toUpperCase()]) {
          const result = tokenize(variant)
          expect(result, `tokenize(${JSON.stringify(variant)})`).toEqual([
            { type: 'STATE', value: name, position: 0 },
          ])
        }
      }
    })
  })

  describe('Unknown Characters', () => {
    it('should mark unknown characters', () => {
      const result = tokenize('@')
      expect(result[0].type).toBe('UNKNOWN')
    })

    it('should continue tokenizing after unknown characters', () => {
      const result = tokenize('1@2')
      expect(result).toHaveLength(3)
      expect(result[0].value).toBe('1')
      expect(result[1].type).toBe('UNKNOWN')
      expect(result[2].value).toBe('2')
    })
  })
})
