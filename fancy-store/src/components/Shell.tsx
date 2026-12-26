import { useEffect, useState } from 'react'
import { BUDGETS } from '../data/products'
import { STORE, hoursText, status } from '../data/store'
import { useBag } from '../lib/bag'
import { isMuted, play, setMuted } from '../lib/sound'

const NAV = [['collection', 'Collection'], ['bangle-bar', 'Bangle Bar'], ['saree-match', 'Saree Match'], ['visit', 'Visit']]

export function Header({ page }: { page: string }) {
  const bag = useBag(), [quiet, setQuiet] = useState(isMuted), [menu, setMenu] = useState(false)
  useEffect(() => {
    if (!menu) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [menu])
  return (
    <header className="top">
      <a className="logo" href="#home" aria-label={`${STORE.name}, home`}>{STORE.name}</a>
      <nav id="nav" className={menu ? 'open' : ''} aria-label="Main">{NAV.map(([to, text]) => (
        <a key={to} href={`#${to}`} aria-current={page === to || (page === 'item' && to === 'collection') ? 'page' : undefined} onClick={() => setMenu(false)}>{text}</a>))}
      </nav>
      <div className="tools">
        <button type="button" aria-pressed={!quiet} onClick={() => { setMuted(!quiet); setQuiet(!quiet); if (quiet) play('glass') }}>{quiet ? 'Sound off' : 'Sound on'}</button>
        <button type="button" className="bag-btn" onClick={() => bag.setOpen(true)}>Bag <b key={bag.count}>{bag.count}</b></button>
        <button type="button" className="menu-btn" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>{menu ? 'Close' : 'Menu'}</button>
      </div>
    </header>
  )
}

export function Footer() {
  const now = status()
  return (
    <footer>
      <div className="wrap foot">
        <div><p className="big">{STORE.name}</p><p>{STORE.address}</p><p>{now.text}</p></div>
        <nav aria-label="Shop"><h2>Shop</h2><a href="#collection">Whole collection</a>{BUDGETS.map((b) => <a key={b} href={`#under-${b}`}>Under ₹{b}</a>)}</nav>
        <nav aria-label="Make it yours"><h2>Make it yours</h2><a href="#bangle-bar">Bangle Bar</a><a href="#saree-match">Saree Match</a><a href="#visit">Visit the store</a></nav>
        <nav aria-label="Shop owner"><h2>Shop owner</h2><a href="#admin">Stock and admin</a><p>Today: {hoursText(now.day)}</p></nav>
      </div>
      <p className="wrap demo">Demo website. The shop name, products, stock, prices and hours are samples. Photos from Adobe Stock.</p>
    </footer>
  )
}
