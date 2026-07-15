import { useRef, useState } from 'react'

import dirUB from '../assets/ub.png'
import dirU from '../assets/u.png'
import dirUF from '../assets/uf.png'
import dirB from '../assets/b.png'
import dirN from '../assets/n.png'
import dirF from '../assets/f.png'
import dirDB from '../assets/db.png'
import dirD from '../assets/d.png'
import dirDF from '../assets/df.png'

import dirUBH from '../assets/ub_hold.png'
import dirUH from '../assets/u_hold.png'
import dirUFH from '../assets/uf_hold.png'
import dirBH from '../assets/b_hold.png'
import dirFH from '../assets/f_hold.png'
import dirDBH from '../assets/db_hold.png'
import dirDH from '../assets/d_hold.png'
import dirDFH from '../assets/df_hold.png'

import btn1 from '../assets/1.png'
import btn2 from '../assets/2.png'
import btn3 from '../assets/3.png'
import btn4 from '../assets/4.png'
import btn12 from '../assets/1+2.png'
import btn13 from '../assets/1+3.png'
import btn14 from '../assets/1+4.png'
import btn23 from '../assets/2+3.png'
import btn24 from '../assets/2+4.png'
import btn34 from '../assets/3+4.png'
import btn123 from '../assets/1+2+3.png'
import btn124 from '../assets/1+2+4.png'
import btn134 from '../assets/1+3+4.png'
import btn234 from '../assets/2+3+4.png'
import btn1234 from '../assets/1+2+3+4.png'

import stateWS from '../assets/WS.png'
import stateWR from '../assets/WR.png'
import stateBT from '../assets/bt.png'
import stateSS from '../assets/ss.png'
import stateSSL from '../assets/ssl.png'
import stateSSR from '../assets/ssr.png'
import stateCH from '../assets/ch.png'
import stateHeat from '../assets/heat.png'
import stateRage from '../assets/rage.png'
import stateTOR from '../assets/TOR.png'

import nextR from '../assets/next.png'
import modJF from '../assets/jf.png'

interface QuickInputProps {
  onAppend: (value: string) => void
  onBackspace: () => void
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
  'BT': 'Back Turned',
  'SS': 'Sidestep',
  'SSL': 'Sidestep Left',
  'SSR': 'Sidestep Right',
  'CH': 'Counter Hit',
  'HEAT': 'Heat State',
  'RAGE': 'Rage State',
  'TOR': 'Tornado',
}

export function QuickInput({ onAppend, onBackspace }: QuickInputProps) {
  const [activeTab, setActiveTab] = useState<Tab>('directions')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const tabs: { id: Tab; label: string }[] = [
    { id: 'directions', label: 'Directions' },
    { id: 'attacks', label: 'Attacks' },
    { id: 'states', label: 'States' },
    { id: 'modifiers', label: 'Modifiers' },
  ]

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = tabs.length - 1

    if (next !== null) {
      e.preventDefault()
      setActiveTab(tabs[next].id)
      tabRefs.current[next]?.focus()
    }
  }

  return (
    <div className="panel p-5 space-y-5">
      <div className="flex items-center gap-3">
        <div
          className="flex flex-1 min-w-0 gap-1 border-b border-white/[0.06]"
          role="tablist"
          aria-label="Input categories"
        >
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={(el) => { tabRefs.current[index] = el }}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={activeTab === tab.id ? 'tab-btn-active' : 'tab-btn-inactive'}
              role="tab"
              tabIndex={activeTab === tab.id ? 0 : -1}
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          onClick={onBackspace}
          className="btn-icon shrink-0"
          aria-label="Delete last input"
          title="Delete last input"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
          </svg>
        </button>
      </div>

      <div className="min-h-[150px] flex items-center justify-center py-2">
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
    <div className="flex flex-wrap justify-center gap-8" role="group" aria-label="Directional inputs">
      <div>
        <span className="pad-group-label">Tap</span>
        <div className="inline-grid grid-cols-3 gap-2">
          {directions.flat().map((dir) => (
            <button
              key={dir.value}
              onClick={() => onAppend(dir.value)}
              className="quick-btn-round w-14 h-14"
              aria-label={DIRECTION_LABELS[dir.value]}
            >
              <img src={dir.icon} alt="" className="w-9 h-9 object-contain" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div>
        <span className="pad-group-label pad-group-label-accent">Hold</span>
        <div className="inline-grid grid-cols-3 gap-2">
          {heldDirections.flat().map((dir, idx) => (
            dir ? (
              <button
                key={dir.value}
                onClick={() => onAppend(dir.value)}
                className="quick-btn-round w-14 h-14"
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
    <div className="space-y-5">
      <div className="flex justify-center">
        <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Attack buttons">
          {buttons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => onAppend(btn.value)}
              className="quick-btn-round w-16 h-16"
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
            className="quick-btn h-11 px-2.5"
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
    { value: 'BT', icon: stateBT },
    { value: 'SS', icon: stateSS },
    { value: 'SSL', icon: stateSSL },
    { value: 'SSR', icon: stateSSR },
    { value: 'CH', icon: stateCH },
    { value: 'HEAT', icon: stateHeat },
    { value: 'RAGE', icon: stateRage },
    { value: 'TOR', icon: stateTOR },
  ]

  return (
    <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="State modifiers">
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
