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

const TOKEN_PATTERNS: [RegExp, RawTokenType][] = [
  [/^T!/i, 'STATE'],
  [/^R(?![A-Za-z])/, 'STATE'],
  [/^H(?![A-Za-z])/, 'STATE'],
  [/^DF(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^DB(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^UF(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^UB(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^F(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^B(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^D(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^U(?![A-Za-z])/, 'HELD_DIRECTION'],
  [/^df/i, 'DIRECTION'],
  [/^db/i, 'DIRECTION'],
  [/^uf/i, 'DIRECTION'],
  [/^ub/i, 'DIRECTION'],
  // Longer patterns must come before shorter ones they contain
  [/^PEWGF/i, 'STATE'],
  [/^EWGF/i, 'STATE'],
  [/^FLEA/i, 'STATE'],
  [/^JFSR/i, 'STATE'],
  [/^ROLL/i, 'STATE'],
  [/^HEAT/i, 'STATE'],
  [/^RAGE/i, 'STATE'],
  [/^ALB/i, 'STATE'],
  [/^AOP/i, 'STATE'],
  [/^BAD/i, 'STATE'],
  [/^BAO/i, 'STATE'],
  [/^BHT/i, 'STATE'],
  [/^BKP/i, 'STATE'],
  [/^BOK/i, 'STATE'],
  [/^BOT/i, 'STATE'],
  [/^CAT/i, 'STATE'],
  [/^CJM/i, 'STATE'],
  [/^CRO/i, 'STATE'],
  [/^DBT/i, 'STATE'],
  [/^DCK/i, 'STATE'],
  [/^DEN/i, 'STATE'],
  [/^DES/i, 'STATE'],
  [/^DEW/i, 'STATE'],
  [/^DFG/i, 'STATE'],
  [/^DGF/i, 'STATE'],
  [/^DKC/i, 'STATE'],
  [/^DPD/i, 'STATE'],
  [/^DSS/i, 'STATE'],
  [/^DVK/i, 'STATE'],
  [/^EXT/i, 'STATE'],
  [/^EXD/i, 'STATE'],
  [/^FLE/i, 'STATE'],
  [/^FLK/i, 'STATE'],
  [/^FLY/i, 'STATE'],
  [/^FUJ/i, 'STATE'],
  [/^FYR/i, 'STATE'],
  [/^GEN/i, 'STATE'],
  [/^GMC/i, 'STATE'],
  [/^GMH/i, 'STATE'],
  [/^GRF/i, 'STATE'],
  [/^HAE/i, 'STATE'],
  [/^HAM/i, 'STATE'],
  [/^HBS/i, 'STATE'],
  [/^HCS/i, 'STATE'],
  [/^HMS/i, 'STATE'],
  [/^HPF/i, 'STATE'],
  [/^HRM/i, 'STATE'],
  [/^HRS/i, 'STATE'],
  [/^HSP/i, 'STATE'],
  [/^HYP/i, 'STATE'],
  [/^IAI/i, 'STATE'],
  [/^IND/i, 'STATE'],
  [/^IZU/i, 'STATE'],
  [/^JAG/i, 'STATE'],
  [/^JGR/i, 'STATE'],
  [/^JGS/i, 'STATE'],
  [/^KIN/i, 'STATE'],
  [/^KND/i, 'STATE'],
  [/^KNK/i, 'STATE'],
  [/^KNP/i, 'STATE'],
  [/^LCT/i, 'STATE'],
  [/^LEN/i, 'STATE'],
  [/^LFF/i, 'STATE'],
  [/^LFS/i, 'STATE'],
  [/^LIB/i, 'STATE'],
  [/^LNH/i, 'STATE'],
  [/^LWV/i, 'STATE'],
  [/^MCR/i, 'STATE'],
  [/^MD1/i, 'STATE'],
  [/^MD2/i, 'STATE'],
  [/^MED/i, 'STATE'],
  [/^MIA/i, 'STATE'],
  [/^MND/i, 'STATE'],
  [/^MNT/i, 'STATE'],
  [/^MOR/i, 'STATE'],
  [/^NIM/i, 'STATE'],
  [/^NSS/i, 'STATE'],
  [/^PAB/i, 'STATE'],
  [/^PGR/i, 'STATE'],
  [/^PHX/i, 'STATE'],
  [/^PKB/i, 'STATE'],
  [/^PRF/i, 'STATE'],
  [/^PTS/i, 'STATE'],
  [/^RAB/i, 'STATE'],
  [/^RAI/i, 'STATE'],
  [/^RAM/i, 'STATE'],
  [/^RDS/i, 'STATE'],
  [/^RFF/i, 'STATE'],
  [/^RFS/i, 'STATE'],
  [/^RLX/i, 'STATE'],
  [/^RMS/i, 'STATE'],
  [/^ROL/i, 'STATE'],
  [/^RWV/i, 'STATE'],
  [/^SCR/i, 'STATE'],
  [/^SEN/i, 'STATE'],
  [/^SIT/i, 'STATE'],
  [/^SLS/i, 'STATE'],
  [/^SNE/i, 'STATE'],
  [/^SNK/i, 'STATE'],
  [/^SSH/i, 'STATE'],
  [/^STB/i, 'STATE'],
  [/^STC/i, 'STATE'],
  [/^SWA/i, 'STATE'],
  [/^SWY/i, 'STATE'],
  [/^SZN/i, 'STATE'],
  [/^TOM/i, 'STATE'],
  [/^TOR/i, 'STATE'],
  [/^TRT/i, 'STATE'],
  [/^UNS/i, 'STATE'],
  [/^WAR/i, 'STATE'],
  [/^WDS/i, 'STATE'],
  [/^WGF/i, 'STATE'],
  [/^WGS/i, 'STATE'],
  [/^WLF/i, 'STATE'],
  [/^WOL/i, 'STATE'],
  [/^WRA/i, 'STATE'],
  [/^ZAN/i, 'STATE'],
  [/^ZEN/i, 'STATE'],
  [/^GS/i, 'STATE'],
  [/^NW/i, 'STATE'],
  [/^SE/i, 'STATE'],
  [/^SW/i, 'STATE'],
  [/^hFC/i, 'STATE'],
  [/^CD/i, 'STATE'],
  [/^CS/i, 'STATE'],
  [/^MS/i, 'STATE'],
  [/^SWL/i, 'STATE'],
  [/^SWR/i, 'STATE'],
  [/^SSL/i, 'STATE'],
  [/^SSR/i, 'STATE'],
  [/^iWS/i, 'STATE'],
  [/^WS/i, 'STATE'],
  [/^WR/i, 'STATE'],
  [/^FC/i, 'STATE'],
  [/^SS/i, 'STATE'],
  [/^BT/i, 'STATE'],
  [/^CH/i, 'STATE'],
  [/^CC/i, 'STATE'],
  [/^qcf/i, 'STATE'],
  [/^qcb/i, 'STATE'],
  [/^hcf/i, 'STATE'],
  [/^hcb/i, 'STATE'],
  [/^f/i, 'DIRECTION'],
  [/^b/i, 'DIRECTION'],
  [/^d/i, 'DIRECTION'],
  [/^u/i, 'DIRECTION'],
  [/^n/i, 'DIRECTION'],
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
        if (type !== 'COMMA') {
          tokens.push({
            type,
            value: normalizeValue(type, value),
            position,
          })
        }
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
    case 'STATE': {
      const lower = value.toLowerCase()
      const stateMap: Record<string, string> = {
        'r': 'RAGE',
        'h': 'HEAT',
        't!': 'TOR',
        'ws': 'WS',
        'wr': 'WR',
        'fc': 'FC',
        'hfc': 'hFC',
        'ss': 'SS',
        'ssl': 'SSL',
        'ssr': 'SSR',
        'swl': 'SWL',
        'swr': 'SWR',
        'bt': 'BT',
        'ch': 'CH',
        'cc': 'CC',
        'iws': 'iWS',
        'qcf': 'qcf',
        'qcb': 'qcb',
        'hcf': 'hcf',
        'hcb': 'hcb',
        'heat': 'HEAT',
        'rage': 'RAGE',
        'knd': 'KND',
        'alb': 'ALB', 'aop': 'AOP', 'bad': 'BAD', 'bao': 'BAO', 'bht': 'BHT',
        'bkp': 'BKP', 'bok': 'BOK', 'bot': 'BOT', 'cat': 'CAT', 'cd': 'CD',
        'cjm': 'CJM', 'cro': 'CRO', 'cs': 'CS', 'dbt': 'DBT', 'dck': 'DCK',
        'den': 'DEN', 'des': 'DES', 'dew': 'DEW', 'dfg': 'DFG', 'dgf': 'DGF',
        'dkc': 'DKC', 'dpd': 'DPD', 'dss': 'DSS', 'dvk': 'DVK', 'ewgf': 'EWGF',
        'exd': 'EXD', 'ext': 'EXT', 'fle': 'FLE', 'flea': 'FLEA', 'flk': 'FLK',
        'fly': 'FLY', 'fuj': 'FUJ', 'fyr': 'FYR', 'gen': 'GEN', 'gmc': 'GMC',
        'gmh': 'GMH', 'grf': 'GRF', 'gs': 'GS', 'hae': 'HAE', 'ham': 'HAM',
        'hbs': 'HBS', 'hcs': 'HCS', 'hms': 'HMS', 'hpf': 'HPF', 'hrm': 'HRM',
        'hrs': 'HRS', 'hsp': 'HSP', 'hyp': 'HYP', 'iai': 'IAI', 'ind': 'IND',
        'izu': 'IZU', 'jag': 'JAG', 'jfsr': 'JFSR', 'jgr': 'JGR', 'jgs': 'JGS',
        'kin': 'KIN', 'knk': 'KNK', 'knp': 'KNP', 'lct': 'LCT', 'len': 'LEN',
        'lff': 'LFF', 'lfs': 'LFS', 'lib': 'LIB', 'lnh': 'LNH', 'lwv': 'LWV',
        'mcr': 'MCR', 'md1': 'MD1', 'md2': 'MD2', 'med': 'MED', 'mia': 'MIA',
        'mnd': 'MND', 'mnt': 'MNT', 'mor': 'MOR', 'ms': 'MS', 'nim': 'NIM',
        'nss': 'NSS', 'nw': 'NW', 'pab': 'PAB', 'pewgf': 'PEWGF', 'pgr': 'PGR',
        'phx': 'PHX', 'pkb': 'PKB', 'prf': 'PRF', 'pts': 'PTS', 'rab': 'RAB',
        'rai': 'RAI', 'ram': 'RAM', 'rds': 'RDS', 'rff': 'RFF', 'rfs': 'RFS',
        'rlx': 'RLX', 'rms': 'RMS', 'rol': 'ROL', 'roll': 'ROLL', 'rwv': 'RWV',
        'scr': 'SCR', 'se': 'SE', 'sen': 'SEN', 'sit': 'SIT', 'sls': 'SLS',
        'sne': 'SNE', 'snk': 'SNK', 'ssh': 'SSH', 'stb': 'STB', 'stc': 'STC',
        'sw': 'SW', 'swa': 'SWA', 'swy': 'SWY', 'szn': 'SZN', 'tom': 'TOM',
        'tor': 'TOR', 'trt': 'TRT', 'uns': 'UNS', 'war': 'WAR', 'wds': 'WDS',
        'wgf': 'WGF', 'wgs': 'WGS', 'wlf': 'WLF', 'wol': 'WOL', 'wra': 'WRA',
        'zan': 'ZAN', 'zen': 'ZEN',
      }
      return stateMap[lower] ?? value.toUpperCase()
    }
    default:
      return value
  }
}
