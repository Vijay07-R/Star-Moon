import { useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading3D } from '../components/three'
import { DAYS, STORE, hoursText, status } from '../data/store'
import { play } from '../lib/sound'

const HANG = ['#e01b6a', '#f6c21c', '#0fb5a6', '#d11f2c', '#7a1fa2', '#1fa845', '#ff7a1a', '#2456d6']
/** The shopfront, behind a rolling shutter that lifts as the page opens. */
function Shopfront() {
  const [shut, setShut] = useState(false)
  return (
    <div className={`shopfront ${shut ? 'shut' : ''}`}>
      <div className="sign"><span lang="ta">மினுக்கு</span><small>Fancy Store</small></div>
      <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe27a" /><stop offset="1" stopColor="#f2a33a" /></linearGradient></defs>
        <rect width="1440" height="420" fill="url(#wall)" />
        {[60, 170, 280].map((y) => <g key={y}><rect x="0" y={y + 72} width="1440" height="10" fill="#8d0641" /><rect x="0" y={y + 82} width="1440" height="8" fill="#5c002a" opacity=".35" /></g>)}
        {Array.from({ length: 35 }, (_, i) => <g key={i} transform={`translate(${24 + i * 41} 78)`}>{Array.from({ length: 5 }, (_, k) => <ellipse key={k} cx="0" cy={16 + k * 9} rx="15" ry="5.5" fill="none" stroke={HANG[(i + k * (i % 3)) % 8]} strokeWidth="4" />)}</g>)}
        {Array.from({ length: 24 }, (_, i) => { const x = 30 + i * 60, c = HANG[(i * 3) % 8]; return i % 3 === 0 ? <g key={i}><path d={`M${x - 16} 242v-26q0-12 8-16v-10h16v10q8 4 8 16v26z`} fill={c} /><rect x={x - 7} y="180" width="14" height="12" fill="#ffc64f" /><path d={`M${x - 11} 238v-20q0-8 4-12`} stroke="#fff" strokeWidth="3" fill="none" opacity=".6" /></g>
          : i % 3 === 1 ? <g key={i}><circle cx={x} cy="204" r="20" fill="#dff3f5" stroke="#ffc64f" strokeWidth="6" /><rect x={x - 4} y="224" width="8" height="18" fill={c} /></g>
          : <g key={i}><path d={`M${x - 20} 242q-6-30 14-40h12q20 10 14 40z`} fill={c} /><path d={`M${x - 14} 200l4-14 6 8 6-8 6 8 6-8 2 14z`} fill="#ffc64f" /></g> })}
        {Array.from({ length: 19 }, (_, i) => <g key={i} transform={`translate(${38 + i * 75} 300)`}><rect x="-26" y="0" width="52" height="52" rx="5" fill={HANG[(i * 5 + 2) % 8]} />{Array.from({ length: 9 }, (_, k) => <circle key={k} cx={-15 + (k % 3) * 15} cy={11 + Math.floor(k / 3) * 15} r="4.5" fill={i % 2 ? '#fff7fb' : '#f4e648'} />)}</g>)}
        <rect y="362" width="1440" height="58" fill="#c4105e" /><rect y="362" width="1440" height="7" fill="#ffc64f" />
        {Array.from({ length: 36 }, (_, i) => <path key={i} d={`M${i * 40} 420v-22a20 20 0 0 1 40 0v22z`} fill="#8d0641" />)}
      </svg>
      <div className="garland" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div>
      <div className="shutter" aria-hidden="true"><b /></div>
      <button type="button" className="chip pull" aria-pressed={shut} onClick={() => { setShut(!shut); for (let i = 0; i < 7; i++) play('metal', 0.35, i * 0.09) }}>{shut ? 'Lift the shutter' : 'Pull the shutter down'}</button>
    </div>
  )
}
export function Visit() {
  const now = status()
  return (
    <>
      <section className="visit rani"><Shopfront /></section>
      <section className="where peacock"><div className="wrap">
        <div><Heading3D as="h1" side="#c4105e">Come and see us</Heading3D><p className="price">{now.text}</p><address>{STORE.address}</address><p>The nearest railway station is Mambalam. T. Nagar bus terminus is close by.</p><BangleButton href={STORE.map} external>Get directions</BangleButton></div>
        <div className="hours"><h2>Opening hours</h2><dl>{DAYS.map((d, i) => <div key={d} className={i === now.day ? 'today' : ''}><dt>{d}{i === now.day && ' (today)'}</dt><dd>{hoursText(i)}</dd></div>)}</dl></div></div>
      </section>
      <section className="come lemon"><div className="wrap split"><div><Heading3D face="#c4105e" side="#04383d">Order before you come</Heading3D><p>Fill your bag here and send the list on WhatsApp. We keep it ready at the counter.</p></div><BangleButton href="#collection">Fill my bag</BangleButton></div></section>
    </>
  )
}
