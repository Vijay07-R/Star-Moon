import { useEffect, useRef } from 'react'
import type { PointerEvent, ReactNode } from 'react'

const GLASS = [['#4f8a6b', '#0d3223', '#cfe6d8'], ['#d8bf9a', '#8a6a45', '#fff6e4'], ['#c98f62', '#7a4a28', '#ffe6cf']]
const FRONT = 'M15 3A12 36.4 0 0 0 15 75.8', BACK = 'M15 3A12 36.4 0 0 1 15 75.8'

function Ring({ n, half }: { n: number; half: 'front' | 'back' }) {
  const [main, dark, light] = GLASS[n], style = { '--n': n } as React.CSSProperties
  return (
    <svg className={half} style={style} viewBox="0 0 30 78.8" fill="none" strokeLinecap="round" aria-hidden="true">
      <path d={half === 'front' ? FRONT : BACK} stroke={half === 'front' ? main : dark} strokeWidth="5.4" />
      {half === 'front' && <path d={FRONT} stroke={dark} strokeWidth="1.6" transform="translate(1.7 0)" opacity=".75" />}
      {half === 'front' && <path d={FRONT} stroke={light} strokeWidth="1.5" transform="translate(-1 0)" strokeDasharray="16 6 34 9 3 60" />}
    </svg>
  )
}

interface Props { children: string; href?: string; onClick?: () => void; external?: boolean; small?: boolean; submit?: boolean; disabled?: boolean; icon?: ReactNode }

/** The shop's one button: bangles slide along it and flip each letter they pass. */
export function BangleButton({ children, href, onClick, external, small, submit, disabled }: Props) {
  const ref = useRef<HTMLElement>(null), timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const on = () => { const el = ref.current; el?.classList.add('on') }
  const off = () => ref.current?.classList.remove('on')
  const events = {
    onPointerEnter: (e: PointerEvent) => { if (e.pointerType === 'mouse' && !disabled) on() },
    onPointerLeave: (e: PointerEvent) => { if (e.pointerType === 'mouse') off() },
    onPointerDown: (e: PointerEvent) => { if (e.pointerType === 'mouse' || disabled) return; clearTimeout(timer.current); on(); timer.current = window.setTimeout(off, 1500) },
    onFocus: () => { if (ref.current?.matches(':focus-visible') && !disabled) on() }, onBlur: off,
  }
  const rings = small ? [1] : [0, 1, 2]
  const inner = (
    <>
      {rings.map((n) => <Ring key={`b${n}`} n={n} half="back" />)}
      <span className="face"><span className="sr">{children}</span>{[...children].map((ch, i) => <span key={i} className="l" aria-hidden="true" style={{ '--i': i } as React.CSSProperties}>{ch}</span>)}</span>
      {rings.map((n) => <Ring key={`f${n}`} n={n} half="front" />)}
    </>
  )
  const cls = `bangle-btn${small ? ' small' : ''}`
  if (href) return <a ref={ref as React.RefObject<HTMLAnchorElement>} className={cls} href={href} onClick={onClick} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...events}>{inner}</a>
  return <button ref={ref as React.RefObject<HTMLButtonElement>} type={submit ? 'submit' : 'button'} className={cls} onClick={onClick} disabled={disabled} {...events}>{inner}</button>
}
