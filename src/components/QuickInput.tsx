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
      <div className="flex gap-1 p-1 bg-white/[0.03] rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={activeTab === tab.id ? 'tab-btn-active' : 'tab-btn-inactive'}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-[140px] flex items-center justify-center py-2">
        {activeTab === 'directions' && <DirectionsPanel onAppend={onAppend} />}
        {activeTab === 'attacks' && <AttacksPanel onAppend={onAppend} />}
        {activeTab === 'states' && <StatesPanel onAppend={onAppend} />}
        {activeTab === 'modifiers' && <ModifiersPanel onAppend={onAppend} />}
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

  return (
    <div className="inline-grid grid-cols-3 gap-1.5">
      {directions.flat().map((dir) => (
        <button
          key={dir.value}
          onClick={() => onAppend(dir.value)}
          className="quick-btn w-14 h-14"
          title={dir.value}
        >
          <img src={dir.icon} alt={dir.value} className="w-9 h-9 object-contain" />
        </button>
      ))}
    </div>
  )
}

function AttacksPanel({ onAppend }: { onAppend: (v: string) => void }) {
  const buttons = [
    { value: '1', icon: btn1 },
    { value: '2', icon: btn2 },
    { value: '3', icon: btn3 },
    { value: '4', icon: btn4 },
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
        <div className="grid grid-cols-2 gap-1.5">
          {buttons.map((btn) => (
            <button
              key={btn.value}
              onClick={() => onAppend(btn.value)}
              className="quick-btn w-16 h-16"
              title={btn.value}
            >
              <img src={btn.icon} alt={btn.value} className="w-11 h-11 object-contain" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-1.5 max-w-md">
        {combos.map((combo) => (
          <button
            key={combo.value}
            onClick={() => onAppend(combo.value)}
            className="quick-btn h-11 px-2"
            title={combo.value}
          >
            <img src={combo.icon} alt={combo.value} className="h-7 object-contain" />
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
    <div className="flex flex-wrap justify-center gap-1.5 max-w-lg">
      {states.map((state) => (
        <button
          key={state.value}
          onClick={() => onAppend(state.value)}
          className="quick-btn h-12 px-2"
          title={state.value}
        >
          <img src={state.icon} alt={state.value} className="h-8 object-contain" />
        </button>
      ))}
    </div>
  )
}

function ModifiersPanel({ onAppend }: { onAppend: (v: string) => void }) {
  const modifiers = [
    { value: ',', icon: nextR, label: 'Sequence' },
    { value: ':', icon: modJF, label: 'Just Frame' },
  ]

  const textModifiers = [
    { value: '+', label: '+', desc: 'Simultaneous' },
    { value: '~', label: '~', desc: 'Slide' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex justify-center gap-2">
        {modifiers.map((mod) => (
          <button
            key={mod.value}
            onClick={() => onAppend(mod.value)}
            className="quick-btn h-14 px-4"
            title={mod.label}
          >
            <img src={mod.icon} alt={mod.label} className="h-9 object-contain" />
          </button>
        ))}
      </div>

      <div className="flex justify-center gap-2">
        {textModifiers.map((mod) => (
          <button
            key={mod.value}
            onClick={() => onAppend(mod.value)}
            className="quick-btn w-14 h-14 text-zinc-400 text-2xl font-semibold"
            title={mod.desc}
          >
            {mod.label}
          </button>
        ))}
      </div>

      <div className="text-center text-xs text-zinc-600 space-x-3">
        <span><span className="text-zinc-500">+</span> simultaneous</span>
        <span><span className="text-zinc-500">~</span> slide</span>
        <span><span className="text-zinc-500">,</span> sequence</span>
        <span><span className="text-blue-400/70">:</span> just frame</span>
      </div>
    </div>
  )
}
