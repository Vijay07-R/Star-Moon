import { useEffect, useRef, useState } from 'react'
import { STORE, rupees, whatsapp } from '../data/store'
import { useBag } from '../lib/bag'
import { photo } from '../lib/photos'
import { useShop } from '../lib/shop'
import { BangleButton } from './BangleButton'

export function BagDrawer() {
  const bag = useBag(), shop = useShop(), ref = useRef<HTMLDialogElement>(null), [send, setSend] = useState(false), [name, setName] = useState(''), [address, setAddress] = useState('')
  const to = [send ? `Deliver to: ${address.trim() || 'I will send the address here'}` : 'I will collect it from the shop', name.trim() && `Name: ${name.trim()}`].filter(Boolean).join('. ')
  useEffect(() => { const d = ref.current!; if (bag.open && !d.open) d.showModal(); else if (!bag.open && d.open) d.close() }, [bag.open])
  const close = () => bag.setOpen(false)
  const message = [`Hello ${STORE.name}! I would like to order:`, '', ...bag.lines.map((l) => `${l.qty} x ${l.name} (${l.detail}): ${rupees(l.price * l.qty)}`), '', `Total: ${rupees(bag.total)}`, to, 'Is everything in stock?'].join('\n')
  return (
    <dialog ref={ref} className="drawer" aria-label="Your cart" onClose={close} onClick={(e) => e.target === ref.current && close()}>
      <div className="inner">
        <div className="head"><h2>Your cart</h2><button type="button" onClick={close}>Close</button></div>
        {bag.lines.length === 0 ? <div className="empty"><p>Your cart is empty. Scrunchies start at ₹49.</p><BangleButton href="#under-99" onClick={close}>Shop under ₹99</BangleButton></div> : <>
          <ul>{bag.lines.map((l) => (
            <li key={l.key}>
              {l.photo ? <img className="sw" src={photo(l.photo)} alt="" /> : <span className="sw" aria-hidden="true">{l.swatches.slice(0, 12).map((s, i) => <i key={i} style={{ background: s }} />)}</span>}
              <div><b>{l.name}</b><small>{l.detail}</small></div>
              <div className="qty"><button type="button" aria-label={`One less ${l.name}`} onClick={() => bag.qty(l.key, l.qty - 1)}>−</button><output>{l.qty}</output><button type="button" aria-label={`One more ${l.name}`} disabled={!!l.id && bag.lines.filter((x) => x.id === l.id && x.colour === l.colour).reduce((n, x) => n + x.qty, 0) >= shop.leftOf(l.id, l.colour)} onClick={() => bag.qty(l.key, l.qty + 1)}>+</button></div>
              <b>{rupees(l.price * l.qty)}</b>
            </li>))}</ul>
          <div className="pay"><div className="tabs" role="group" aria-label="How do you want it?"><button type="button" className="chip" aria-pressed={!send} onClick={() => setSend(false)}>Collect at shop</button><button type="button" className="chip" aria-pressed={send} onClick={() => setSend(true)}>Deliver to me</button></div>
            <div className="form one"><label><span>Your name</span><input value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} /></label>{send && <label><span>Delivery address</span><textarea rows={2} value={address} autoComplete="street-address" onChange={(e) => setAddress(e.target.value)} /></label>}</div>
            <p><span>Total</span><b>{rupees(bag.total)}</b></p>
            <BangleButton href={whatsapp(message)} external onClick={() => shop.order(bag.lines, bag.total, to)}>Order on WhatsApp</BangleButton>
            <small>Opens WhatsApp with this list written out. {send && 'The shop confirms the delivery charge there. '}{STORE.whatsapp ? 'Nothing is charged until the store confirms.' : 'This demo has no shop number yet, so WhatsApp asks who to send it to.'}</small></div></>}
      </div>
    </dialog>
  )
}
