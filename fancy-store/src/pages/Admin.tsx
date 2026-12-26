import { OUTFITS, wearOf } from '../data/outfits'
import { useEffect, useRef, useState } from 'react'
import { BangleButton } from '../components/BangleButton'
import { Heading } from '../components/Heading'
import { Pic, Stock } from '../components/Photo'
import { KINDS, LOW, left, totals } from '../data/products'
import type { Colour, Product } from '../data/products'
import { rupees } from '../data/store'
import { photo, shrink } from '../lib/photos'
import { useShop } from '../lib/shop'

type Draft = Omit<Product, 'price'> & { price: string }
const blank = (): Draft => ({ id: `p${Date.now().toString(36)}`, name: '', design: '', kind: 'Bangles', price: '', unit: 'single piece', photo: '', story: '', made: '', size: '', care: '', colours: [{ name: '', hex: '#d98aa4', got: 0, sold: 0 }] })
const whole = (s: string) => Math.max(0, Math.floor(+s) || 0)

/** Reads the colour under a tap, averaged over a few pixels so one bright speck does not decide it. */
async function pick(src: string, x: number, y: number) {
  const img = new Image(); img.src = src; await img.decode()
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight
  const g = c.getContext('2d')!; g.drawImage(img, 0, 0)
  // The preview shows the middle square of the photo.
  const s = Math.min(c.width, c.height), px = (c.width - s) / 2 + x * s, py = (c.height - s) / 2 + y * s, d = g.getImageData(Math.max(0, Math.min(c.width - 9, px - 4)), Math.max(0, Math.min(c.height - 9, py - 4)), 9, 9).data
  const sum = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += d[i + k]
  return `#${sum.map((t) => Math.round((t * 4) / d.length).toString(16).padStart(2, '0')).join('')}`
}

function Upload({ label, onPhoto }: { label: string; onPhoto: (src: string) => void }) {
  const [say, setSay] = useState('')
  const take = async (f?: File | null) => {
    if (!f) return
    setSay('Adding photo…')
    try { onPhoto(await shrink(f)); setSay('') } catch { setSay('That file could not be read as a photo. Try a JPG or PNG.') }
  }
  return (
    <label className="upload" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void take(e.dataTransfer.files[0]) }}>
      <input type="file" accept="image/*" onChange={(e) => { void take(e.target.files?.[0]); e.target.value = '' }} /><span>{label}</span>{say && <small role="status">{say}</small>}
    </label>
  )
}

function Editor({ start, isNew, close }: { start: Draft; isNew: boolean; close: () => void }) {
  const shop = useShop(), ref = useRef<HTMLDialogElement>(null), [d, setD] = useState(start), [aim, setAim] = useState(0), [errors, setErrors] = useState<string[]>([]), [sure, setSure] = useState(false)
  useEffect(() => { ref.current!.showModal() }, [])
  const wear = wearOf({ ...d, price: 0 })
  const set = (x: Partial<Draft>) => setD((o) => ({ ...o, ...x }))
  const colour = (i: number, x: Partial<Colour>) => setD((o) => ({ ...o, colours: o.colours.map((c, k) => (k === i ? { ...c, ...x } : c)) }))
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const names = d.colours.map((c) => c.name.trim().toLowerCase()), bad = [
      !d.photo && 'Add a photo.', !d.name.trim() && 'Enter the product name.', !(+d.price > 0) && 'Enter a price above ₹0.',
      names.some((n) => !n) && 'Give every colour a name.', new Set(names).size < names.length && 'Two colours have the same name.',
      d.colours.some((c) => c.sold > c.got) && 'Sold cannot be more than received.'].filter((x): x is string => !!x)
    setErrors(bad); if (bad.length) return
    shop.save({ ...d, name: d.name.trim(), design: d.design.trim(), price: Math.round(+d.price), colours: d.colours.map((c) => ({ ...c, name: c.name.trim() })) }); close()
  }
  const text = (k: 'name' | 'design' | 'unit' | 'made' | 'size' | 'care', label: string, hint = '') => <label><span>{label}</span><input value={d[k]} placeholder={hint} onChange={(e) => set({ [k]: e.target.value })} /></label>
  return (
    <dialog ref={ref} className="editor" aria-label={isNew ? 'Add product' : `Edit ${start.name}`} onClose={close}>
      <form onSubmit={submit} noValidate>
        <div className="head"><h2>{isNew ? 'Add product' : 'Edit product'}</h2><button type="button" onClick={close}>Close</button></div>
        <div className="cols">
          <div className="shot">
            {d.photo ? <button type="button" className="preview" aria-label="Tap the photo to take a colour from it" onClick={(e) => { if (!e.detail) return; const r = e.currentTarget.getBoundingClientRect(); void pick(photo(d.photo), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height).then((hex) => colour(Math.min(aim, d.colours.length - 1), { hex })) }}><img src={photo(d.photo)} alt="" /></button> : <div className="preview blank">No photo yet</div>}
            <Upload label={d.photo ? 'Change photo' : 'Upload photo'} onPhoto={(src) => set({ photo: src, dye: undefined })} />
            {d.photo && <p className="hint">Tap the photo to take a colour for “{d.colours[Math.min(aim, d.colours.length - 1)]?.name || `colour ${aim + 1}`}”.</p>}
          </div>
          <div className="fields">
            {text('name', 'Product name', 'Jhumka earrings')}{text('design', 'Design name', 'Temple Bell')}
            <label><span>Type</span><select value={d.kind} onChange={(e) => set({ kind: e.target.value as Product['kind'] })}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></label>
            <label><span>Price in ₹</span><input inputMode="numeric" value={d.price} onChange={(e) => set({ price: e.target.value.replace(/\D/g, '') })} /></label>
            {text('unit', 'Sold as', 'pair, set of 12')}{text('size', 'Size', '2.4, 2.6')}
            <label className="wide"><span>Description</span><textarea rows={3} value={d.story} onChange={(e) => set({ story: e.target.value })} /></label>
            {text('made', 'Made of', 'Brass, cut glass')}{text('care', 'Care', 'Keep dry')}
          </div>
        </div>
        <fieldset className="colours"><legend>Colours and stock</legend>
          {d.colours.map((c, i) => (
            <div key={i} className={`crow ${i === aim ? 'aim' : ''}`} onFocus={() => setAim(i)}>
              <input type="color" aria-label={`Colour ${i + 1}`} value={c.hex} onChange={(e) => colour(i, { hex: e.target.value })} />
              <label><span>Colour name</span><input value={c.name} placeholder="Rani pink" onChange={(e) => colour(i, { name: e.target.value })} /></label>
              <label><span>Received</span><input inputMode="numeric" value={c.got || ''} placeholder="0" onChange={(e) => colour(i, { got: whole(e.target.value) })} /></label>
              <label><span>Sold</span><input inputMode="numeric" value={c.sold || ''} placeholder="0" onChange={(e) => colour(i, { sold: whole(e.target.value) })} /></label>
              <p><span>Left</span><b>{left(c)}</b></p>
              {c.photo ? <button type="button" className="mini" aria-label={`Remove the ${c.name} photo`} title="Remove photo" onClick={() => colour(i, { photo: undefined })}><img src={photo(c.photo)} alt="" /></button> : <Upload label="Own photo" onPhoto={(src) => colour(i, { photo: src })} />}
              <button type="button" className="link" disabled={d.colours.length === 1} onClick={() => { set({ colours: d.colours.filter((_, k) => k !== i) }); setAim(0) }}>Remove</button>
            </div>))}
          <button type="button" className="chip" onClick={() => { setAim(d.colours.length); set({ colours: [...d.colours, { name: '', hex: '#d98aa4', got: 0, sold: 0 }] }) }}>Add colour</button>
        </fieldset>
        {d.kind !== 'Bridal' && <fieldset className="goes"><legend>Suggest it with</legend>{OUTFITS.map((o) => <label key={o.id} className="tick"><input type="checkbox" checked={wear.includes(o.id)} onChange={(e) => set({ wear: e.target.checked ? [...wear, o.id] : wear.filter((x) => x !== o.id) })} /> {o.name}</label>)}</fieldset>}
        <label className="tick"><input type="checkbox" checked={!d.hidden} onChange={(e) => set({ hidden: !e.target.checked })} /> Show in the shop</label>
        {errors.length > 0 && <ul className="errors" role="alert">{errors.map((x) => <li key={x}>{x}</li>)}</ul>}
        <div className="split foot-row"><BangleButton submit>{isNew ? 'Add to shop' : 'Save changes'}</BangleButton>
          {!isNew && (sure ? <span className="tabs">Delete for good? <button type="button" className="chip" onClick={() => { shop.remove(d.id); close() }}>Delete product</button><button type="button" className="chip" onClick={() => setSure(false)}>Keep it</button></span> : <button type="button" className="link" onClick={() => setSure(true)}>Delete product</button>)}</div>
      </form>
    </dialog>
  )
}

function Row({ p, edit }: { p: Product; edit: () => void }) {
  const shop = useShop(), t = totals(p)
  return (
    <article className="stockrow">
      <button type="button" className="who" onClick={edit} aria-label={`Edit ${p.design || p.name}`}><Pic p={p} i={0} alt="" /><span><b>{p.design || p.name}</b><small>{p.name}, {rupees(p.price)}</small>{p.hidden && <small>Hidden from the shop</small>}</span></button>
      <div className="lines">{p.colours.map((c, i) => (
        <div key={c.name} className="line"><i style={{ background: c.hex }} /><span className="cname">{c.name}</span>
          <span className="num"><small>Received</small>{c.got}</span><span className="num"><small>Sold</small>{c.sold}</span><span className="num"><small>Left</small><b>{left(c)}</b></span>
          <span className="bar-left" aria-hidden="true"><i style={{ width: `${c.got ? (left(c) / c.got) * 100 : 0}%` }} /></span><Stock n={left(c)} />
          <span className="acts"><button type="button" className="chip" disabled={!left(c)} onClick={() => shop.count(p.id, i, { sold: 1 })} aria-label={`Sold one ${c.name} ${p.name}`}>Sold 1</button><button type="button" className="chip" disabled={!c.sold} onClick={() => shop.count(p.id, i, { sold: -1 })} aria-label={`Undo one sale of ${c.name} ${p.name}`}>Undo</button><button type="button" className="chip" onClick={() => shop.count(p.id, i, { got: 10 })} aria-label={`Receive ten ${c.name} ${p.name}`}>+10</button></span>
        </div>))}
        {p.colours.length > 1 && <p className="all">All colours: received {t.got}, sold {t.sold}, <b>{t.left} left</b></p>}</div>
    </article>
  )
}

const FILTERS = ['All', 'Running low', 'Sold out', 'Hidden'] as const
export function Admin() {
  const shop = useShop(), [open, setOpen] = useState<{ d: Draft; isNew: boolean } | null>(null), [filter, setFilter] = useState<(typeof FILTERS)[number]>('All'), [find, setFind] = useState(''), [sure, setSure] = useState(false)
  const all = shop.products.flatMap((p) => p.colours.map((c) => ({ p, c }))), sum = (f: (x: (typeof all)[number]) => number) => all.reduce((n, x) => n + f(x), 0)
  const low = all.filter(({ c }) => left(c) > 0 && left(c) <= LOW).length, out = all.filter(({ c }) => !left(c)).length, fresh = shop.orders.filter((o) => o.state === 'new').length
  const q = find.trim().toLowerCase()
  const list = shop.products.filter((p) => (!q || `${p.name} ${p.design} ${p.kind} ${p.colours.map((c) => c.name).join(' ')}`.toLowerCase().includes(q)) && (filter === 'All' || (filter === 'Hidden' ? p.hidden : p.colours.some((c) => (filter === 'Sold out' ? !left(c) : left(c) > 0 && left(c) <= LOW)))))
  const short = (o: (typeof shop.orders)[number]) => o.lines.filter((l) => l.id && shop.leftOf(l.id, l.colour) < l.qty)
  return (
    <div className="admin">
      <section className="tint"><div className="wrap split"><div><Heading as="h1">Shop admin</Heading><p>Add products, upload photos and colours, and keep the stock right.</p></div><BangleButton onClick={() => setOpen({ d: blank(), isNew: true })}>Add product</BangleButton></div>
        <p className="wrap note">{shop.kept ? 'Demo: there is no login yet, and changes are saved in this browser only.' : 'Demo: this browser is blocking storage, so changes will be lost when you close the page.'}</p>
        <dl className="wrap totals"><div><dt>Pieces left</dt><dd>{sum(({ c }) => left(c)).toLocaleString('en-IN')}</dd></div><div><dt>Pieces sold</dt><dd>{sum(({ c }) => c.sold).toLocaleString('en-IN')}</dd></div><div><dt>Sales value</dt><dd>{rupees(sum(({ p, c }) => c.sold * p.price))}</dd></div><div><dt>Colours running low</dt><dd>{low}</dd></div><div><dt>Colours sold out</dt><dd>{out}</dd></div></dl>
      </section>
      <section className="wrap orders"><h2>Orders{fresh > 0 && ` (${fresh} new)`}</h2>
        {!shop.orders.length && <p>No orders yet. When someone taps “Order on WhatsApp”, the list appears here.</p>}
        <ul>{shop.orders.map((o) => { const missing = short(o); return (
          <li key={o.id}><div><b>{o.id}</b><small>{new Date(o.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></div>
            <div>{o.lines.map((l) => <p key={l.key}>{l.qty} x {l.name} ({l.colour ?? l.detail})</p>)}{o.to && <p>{o.to}</p>}{o.state === 'new' && missing.length > 0 && <p className="stock out">Not enough left: {missing.map((l) => l.name).join(', ')}</p>}</div><strong>{rupees(o.total)}</strong>
            <div className="tabs">{o.state === 'new' ? <><button type="button" className="chip solid" disabled={missing.length > 0} onClick={() => shop.settle(o.id, 'sold')}>Mark as sold</button><button type="button" className="chip" onClick={() => shop.settle(o.id, 'cancelled')}>Cancel</button></> : <>{o.state === 'sold' ? 'Sold, stock updated' : 'Cancelled'}<button type="button" className="chip" onClick={() => shop.settle(o.id, 'new')}>Undo</button></>}</div></li>) })}</ul>
      </section>
      <section className="wrap stocklist"><div className="split"><h2>Stock</h2><input type="search" aria-label="Find a product" placeholder="Find a product" value={find} onChange={(e) => setFind(e.target.value)} /></div>
        <div className="tabs" role="group" aria-label="Show">{FILTERS.map((f) => <button key={f} type="button" className="chip" aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>)}</div>
        {list.map((p) => <Row key={p.id} p={p} edit={() => setOpen({ d: { ...structuredClone(p), price: String(p.price) }, isNew: false })} />)}
        {!list.length && <p className="none">No products match.</p>}
        <p className="reset">{sure ? <span className="tabs">This removes your changes, photos and orders. <button type="button" className="chip" onClick={() => { shop.reset(); setSure(false) }}>Reset demo</button><button type="button" className="chip" onClick={() => setSure(false)}>Keep my changes</button></span> : <button type="button" className="link" onClick={() => setSure(true)}>Reset to the sample stock</button>}</p>
      </section>
      {open && <Editor start={open.d} isNew={open.isNew} close={() => setOpen(null)} />}
    </div>
  )
}
