import { useEffect, useRef } from 'react'
import { STORE, rupees, whatsapp } from '../data/store'
import { useBag } from '../lib/bag'
import { BangleButton } from './BangleButton'

export function BagDrawer() {
  const bag = useBag(), ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (bag.open && !d.open) d.showModal(); else if (!bag.open && d.open) d.close() }, [bag.open])
  const close = () => bag.setOpen(false)
  const message = [`Hello ${STORE.name}! I would like to order:`, '', ...bag.lines.map((l) => `${l.qty} x ${l.name} (${l.detail}): ${rupees(l.price * l.qty)}`), '', `Total: ${rupees(bag.total)}`, 'Is everything in stock?'].join('\n')
  return (
    <dialog ref={ref} className="drawer" aria-label="Your bag" onClose={close} onClick={(e) => e.target === ref.current && close()}>
      <div className="inner">
        <div className="head"><h2>Your bag</h2><button type="button" onClick={close}>Close</button></div>
        {bag.lines.length === 0 ? <div className="empty"><p>Your bag is empty. The bindis start at ₹29.</p><BangleButton href="#under-99" onClick={close}>Shop under ₹99</BangleButton></div> : <>
          <ul>{bag.lines.map((l) => (
            <li key={l.key}>
              <span className="sw" aria-hidden="true">{l.swatches.slice(0, 12).map((s, i) => <i key={i} style={{ background: s }} />)}</span>
              <div><b>{l.name}</b><small>{l.detail}</small></div>
              <div className="qty"><button type="button" aria-label={`One less ${l.name}`} onClick={() => bag.qty(l.key, l.qty - 1)}>−</button><output>{l.qty}</output><button type="button" aria-label={`One more ${l.name}`} onClick={() => bag.qty(l.key, l.qty + 1)}>+</button></div>
              <b>{rupees(l.price * l.qty)}</b>
            </li>))}</ul>
          <div className="pay"><p><span>Total</span><b>{rupees(bag.total)}</b></p>
            <BangleButton href={whatsapp(message)} external>Order on WhatsApp</BangleButton>
            <small>Opens WhatsApp with this list written out. {STORE.whatsapp ? 'Nothing is charged until the store confirms.' : 'This demo has no shop number yet, so WhatsApp asks who to send it to.'}</small></div></>}
      </div>
    </dialog>
  )
}
