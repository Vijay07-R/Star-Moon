import { useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading3D } from '../components/Heading3D'
import { DAYS, STORE, hoursText, status } from '../data/store'
import { photo } from '../lib/photos'
import { play } from '../lib/sound'

/** The shopfront, behind a rolling shutter that lifts as the page opens. */
function Shopfront() {
  const [shut, setShut] = useState(false)
  return (
    <div className={`shopfront ${shut ? 'shut' : ''}`}>
      <div className="sign"><span lang="ta">மினுக்கு</span><small>Fancy Store</small></div>
      <img src={photo('shop')} alt="Glass bangles in every colour hanging on the shop wall" />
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
      <section className="visit"><Shopfront /></section>
      <section className="where"><div className="wrap">
        <div><Heading3D as="h1">Come and see us</Heading3D><p className="price">{now.text}</p><address>{STORE.address}</address><p>The nearest railway station is Mambalam. T. Nagar bus terminus is close by.</p><BangleButton href={STORE.map} external>Get directions</BangleButton></div>
        <div className="hours"><h2>Opening hours</h2><dl>{DAYS.map((d, i) => <div key={d} className={i === now.day ? 'today' : ''}><dt>{d}{i === now.day && ' (today)'}</dt><dd>{hoursText(i)}</dd></div>)}</dl></div></div>
      </section>
      <section className="come tint"><div className="wrap split"><div><Heading3D>Order before you come</Heading3D><p>Fill your bag here and send the list on WhatsApp. We keep it ready at the counter.</p></div><BangleButton href="#collection">Fill my bag</BangleButton></div></section>
    </>
  )
}
