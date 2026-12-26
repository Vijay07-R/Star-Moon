import { useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading } from '../components/Heading'
import { DAYS, STORE, hoursText, status, whatsapp } from '../data/store'

const ABOUT = ['A product', 'My order', 'Bridal jewellery', 'Gifts in bulk', 'Something else']
export function Contact() {
  const now = status(), [name, setName] = useState(''), [about, setAbout] = useState(ABOUT[0]), [text, setText] = useState('')
  const message = [`Hello ${STORE.name}!`, name && `Name: ${name}`, `About: ${about}`, text].filter(Boolean).join('\n')
  return (
    <>
      <section className="module tint"><div className="wrap pair"><div><Heading as="h1">Contact us</Heading><p>Ask about a colour, a size or an order. Write it here and it opens in WhatsApp, ready to send.</p>
        <dl className="ways-in"><div><dt>Address</dt><dd><address>{STORE.address}</address><a href={STORE.map} target="_blank" rel="noopener noreferrer">Get directions</a></dd></div>
          {STORE.phone && <div><dt>Phone</dt><dd><a href={`tel:${STORE.phone}`}>{STORE.phone}</a></dd></div>}{STORE.email && <div><dt>Email</dt><dd><a href={`mailto:${STORE.email}`}>{STORE.email}</a></dd></div>}
          <div><dt>Today</dt><dd>{now.text}</dd></div></dl></div>
        <div className="form"><label><span>Your name</span><input value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} /></label><label><span>What is it about?</span><select value={about} onChange={(e) => setAbout(e.target.value)}>{ABOUT.map((a) => <option key={a}>{a}</option>)}</select></label><label><span>Your message</span><textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} /></label>
          <BangleButton external href={whatsapp(message)}>Send on WhatsApp</BangleButton></div></div></section>
      <section className="module"><div className="wrap pair hours"><h2>Opening hours</h2><dl>{DAYS.map((d, i) => <div key={d} className={i === now.day ? 'today' : ''}><dt>{d}{i === now.day && ' (today)'}</dt><dd>{hoursText(i)}</dd></div>)}</dl></div></section>
    </>
  )
}
