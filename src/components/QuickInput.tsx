import { useState } from 'react'

import dirUB from '../assets/R2_08_ub.png'
import dirU from '../assets/R2_07_u.png'
import dirUF from '../assets/R2_06_uf.png'
import dirB from '../assets/R2_01_b.png'
import dirN from '../assets/R2_09_n.png'
import dirF from '../assets/R2_05_f.png'
import dirDB from '../assets/R2_02_db.png'
import dirD from '../assets/R2_03_d.png'
import dirDF from '../assets/R2_04_df.png'

import dirUBH from '../assets/R3_08_ub_H.png'
import dirUH from '../assets/R3_07_u_H.png'
import dirUFH from '../assets/R3_06_uf_H.png'
import dirBH from '../assets/R3_01_b_H.png'
import dirFH from '../assets/R3_05_f_H.png'
import dirDBH from '../assets/R3_02_db_H.png'
import dirDH from '../assets/R3_03_d_H.png'
import dirDFH from '../assets/R3_04_df_H.png'

import btn1 from '../assets/R1_01_0001.png'
import btn2 from '../assets/R1_01_0002.png'
import btn3 from '../assets/R1_01_0003.png'
import btn4 from '../assets/R1_01_0004.png'
import btn12 from '../assets/R1_02_0012.png'
import btn13 from '../assets/R1_03_0013.png'
import btn14 from '../assets/R1_04_0014.png'
import btn23 from '../assets/R1_04_0023.png'
import btn24 from '../assets/R1_03_0024.png'
import btn34 from '../assets/R1_02_0034.png'
import btn123 from '../assets/R1_05_0123.png'
import btn124 from '../assets/R1_05_0124.png'
import btn134 from '../assets/R1_05_0134.png'
import btn234 from '../assets/R1_05_0234.png'
import btn1234 from '../assets/R1_06_1234.png'

import stateWS from '../assets/R5_03_WS.png'
import stateWR from '../assets/R5_03_WR.png'
import stateFC from '../assets/R5_02_FC.png'
import stateBT from '../assets/R5_02_BT.png'
import stateSS from '../assets/R5_05_SS.png'
import stateSSL from '../assets/R5_05_SSL.png'
import stateSSR from '../assets/R5_05_SSR.png'
import stateCH from '../assets/R7_60_CH.png'
import stateIWS from '../assets/R5_04_iWS.png'
import stateCC from '../assets/R5_03_CC.png'
import stateHeat from '../assets/R5_01_HEAT.png'
import stateRage from '../assets/R5_01_RAGE.png'
import stateTOR from '../assets/R9_TOR.png'

import nextR from '../assets/R4_02_next_R.png'
import modJF from '../assets/R6_19_JF.png'

interface QuickInputProps {
  onAppend: (value: string) => void
}

type Tab = 'directions' | 'attacks' | 'states' | 'modifiers'

const DIRECTION_LABELS: Record<string, string> = {
  'ub': 'Up-back',
  'u': 'Up',
  'uf': 'Up-forward',
  'b': 'Back',
  'n': 'Neutral',
  'f': 'Forward',
  'db': 'Down-back',
  'd': 'Down',
  'df': 'Down-forward',
  'UB': 'Hold up-back',
  'U': 'Hold up',
  'UF': 'Hold up-forward',
  'B': 'Hold back',
  'F': 'Hold forward',
  'DB': 'Hold down-back',
  'D': 'Hold down',
  'DF': 'Hold down-forward',
}

const STATE_LABELS: Record<string, string> = {
  'WS': 'While Standing',
  'WR': 'While Running',
  'FC': 'Full Crouch',
  'BT': 'Back Turned',
  'SS': 'Sidestep',
  'SSL': 'Sidestep Left',
  'SSR': 'Sidestep Right',
  'CH': 'Counter Hit',
  'iWS': 'Instant While Standing',
  'CC': 'Crouch Cancel',
  'HEAT': 'Heat State',
  'RAGE': 'Rage State',
  'TOR': 'Tornado',
}

export function QuickInput({ onAppend }: QuickInputProps) {
  const [activeTab, setActiveTab] = useState<Tab>('directions')

  const tabs: { id: Tab; label: string }[] = [
    { id: 'directions', label: 'Directions' },
    { id: 'attacks', label: 'Attacks' },
    { id: 'states', label: 'States' },
    { id: 'modifiers', label: 'Modifiers' },
  ]

  return (
    <div className="card p-4 space-y-4">
      <div className="flex gap-1 p-1 bg-white/[0.03] rounded-xl" role="tablist" aria-label="Input categories">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={activeTab === tab.id ? 'tab-btn-active' : 'tab-btn-inactive'}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-[140px] flex items-center justify-center py-2">
        <div id="panel-directions" role="tabpanel" aria-label="Directions" hidden={activeTab !== 'directions'}>
          {activeTab === 'directions' && <DirectionsPanel onAppend={onAppend} />}
        </div>
        <div id="panel-attacks" role="tabpanel" aria-label="Attacks" hidden={activeTab !== 'attacks'}>
          {activeTab === 'attacks' && <AttacksPanel onAppend={onAppend} />}
        </div>
        <div id="panel-states" role="tabpanel" aria-label="States" hidden={activeTab !== 'states'}>
          {activeTab === 'states' && <StatesPanel onAppend={onAppend} />}
        </div>
        <div id="panel-modifiers" role="tabpanel" aria-label="Modifiers" hidden={activeTab !== 'modifiers'}>
          {activeTab === 'modifiers' && <ModifiersPanel onAppend={onAppend} />}
        </div>
      </div>
    </div>
  )
}

function DirectionsPanel({ onAppend }: { onAppend: (v: string) => void }) {
  const directions = [
    [{ value: 'ub', icon: dirUB }, { value: 'u', icon: dirU }, { value: 'uf', icon: dirUF }],
    [{ value: 'b', icon: dirB }, { value: 'n', icon: dirN }, { value: 'f', icon: dirF }],
    [{ value: 'db', icon: dirDB }, { value: 'd', icon: dirD }, { value: 'df', icon: dirDF }],
  ]

  const heldDirections = [
    [{ value: 'UB', icon: dirUBH }, { value: 'U', icon: dirUH }, { value: 'UF', icon: dirUFH }],
    [{ value: 'B', icon: dirBH }, null, { value: 'F', icon: dirFH }],
    [{ value: 'DB', icon: dirDBH }, { value: 'D', icon: dirDH }, { value: 'DF', icon: dirDFH }],
  ]

  return (
    <div className="flex gap-6" role="group" aria-label="Directional inputs">
      <div>
        <div className="text-xs text-zinc-500 text-center mb-2">Tap</div>
        <div className="inline-grid grid-cols-3 gap-1.5">
          {directions.flat().map((dir) => (
            <button
              key={dir.value}
              onClick={() => onAppend(dir.value)}
              className="quick-btn w-14 h-14"
              aria-label={DIRECTION_LABELS[dir.value]}
            >
              <img src={dir.icon} alt="" className="w-9 h-9 object-contain" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="text-xs text-zinc-500 text-center mb-2">Hold</div>
        <div className="inline-grid grid-cols-3 gap-1.5">
          {heldDirections.flat().map((dir, idx) => (
            dir ? (
              <button
                key={dir.value}
                onClick={() => onAppend(dir.value)}
                className="quick-btn w-14 h-14"
                aria-label={DIRECTION_LABELS[dir.value]}
              >
                <img src={dir.icon} alt="" className="w-9 h-9 object-contain" aria-hidden="true" />
              </button>
            ) : (
              <div key={`empty-${idx}`} className="w-14 h-14" />
            )
          ))}
        </div>
      </div>
    </div>
  )
}

function AttacksPanel({ onAppend }: { onAppend: (v: string) => void }) {
  const buttons = [
    { value: '1', icon: btn1, label: 'Left punch' },
    { value: '2', icon: btn2, label: 'Right punch' },
    { value: '3', icon: btn3, label: 'Left kick' },
    { value: '4', icon: btn4, label: 'Right kick' },
  ]

  const combos = [
    { value: '1+2', icon: btn12 },
    { value: '3+4', icon: btn34 },
    { value: '1+3', icon: btn13 },
    { value: '2+4', icon: btn24 },
    { value: '1+4', icon: btn14 },
    { value: '2+3', icon: btn23 },
    { value: '1+2+3', icon: btn123 },
    { value: '1+2+4', icon: btn124 },
    { value: '1+3+4', icon: btn134 },
    { value: '2+3+4', icon: btn234 },
    { value: '1+2+3+4', icon: btn1234 },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-center">
        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Attack buttons">
          {buttons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => onAppend(btn.value)}
              className="quick-btn w-16 h-16"
              aria-label={`Button ${btn.value}: ${btn.label}`}
            >
              <img src={btn.icon} alt="" className="w-11 h-11 object-contain" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-1.5 max-w-md" role="group" aria-label="Button combinations">
        {combos.map((combo) => (
          <button
            key={combo.value}
            onClick={() => onAppend(combo.value)}
            className="quick-btn h-11 px-2"
            aria-label={`Button combination ${combo.value}`}
          >
            <img src={combo.icon} alt="" className="h-7 object-contain" aria-hidden="true" />
          </button>
        ))}
      </div>
    </div>
  )
}

function StatesPanel({ onAppend }: { onAppend: (v: string) => void }) {
  const states = [
    { value: 'WS', icon: stateWS },
    { value: 'WR', icon: stateWR },
    { value: 'FC', icon: stateFC },
    { value: 'BT', icon: stateBT },
    { value: 'SS', icon: stateSS },
    { value: 'SSL', icon: stateSSL },
    { value: 'SSR', icon: stateSSR },
    { value: 'CH', icon: stateCH },
    { value: 'iWS', icon: stateIWS },
    { value: 'CC', icon: stateCC },
    { value: 'HEAT', icon: stateHeat },
    { value: 'RAGE', icon: stateRage },
    { value: 'TOR', icon: stateTOR },
  ]

  return (
    <div className="flex flex-wrap justify-center gap-1.5 max-w-lg" role="group" aria-label="State modifiers">
      {states.map((state) => (
        <button
          key={state.value}
          onClick={() => onAppend(state.value)}
          className="quick-btn h-12 px-2"
          aria-label={STATE_LABELS[state.value] || state.value}
        >
          <img src={state.icon} alt="" className="h-8 object-contain" aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}

function ModifiersPanel({ onAppend }: { onAppend: (v: string) => void }) {
  return (
    <div className="flex justify-center gap-2" role="group" aria-label="Modifiers">
      <button
        onClick={() => onAppend(' ')}
        className="quick-btn h-14 px-4"
        aria-label="Sequence separator"
      >
        <img src={nextR} alt="" className="h-9 object-contain" aria-hidden="true" />
      </button>
      <button
        onClick={() => onAppend(':')}
        className="quick-btn h-14 px-4"
        aria-label="Just frame"
      >
        <img src={modJF} alt="" className="h-9 object-contain" aria-hidden="true" />
      </button>
      <button
        onClick={() => onAppend('+')}
        className="quick-btn w-14 h-14 text-zinc-400 text-2xl font-semibold"
        aria-label="Plus: simultaneous inputs"
      >
        +
      </button>
      <button
        onClick={() => onAppend('~')}
        className="quick-btn w-14 h-14 text-zinc-400 text-2xl font-semibold"
        aria-label="Tilde: slide input"
      >
        ~
      </button>
    </div>
  )
}
