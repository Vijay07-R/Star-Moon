import { useEffect, useRef, useState } from 'react'
import { LetterView } from '../three/lettering'
import { stage } from '../three/stage'

/** A heading whose letters are solid. The real text stays underneath for reading, search and wrapping. */
export function Heading3D({ as: Tag = 'h2', children, face = '#0f4a4b', side = '#f3a3bd', className = '' }: { as?: 'h1' | 'h2' | 'h3' | 'span'; children: string; face?: string; side?: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), text = useRef<HTMLSpanElement>(null), [on, setOn] = useState(false)
  useEffect(() => {
    if (!stage().ok) return
    let v: LetterView | null = null, dead = false
    void document.fonts.load('800 40px "Anek Tamil Variable"', children).then(() => {
      if (dead || !canvas.current || !text.current) return
      v = new LetterView(canvas.current, text.current, face, side); setOn(true)
    })
    return () => { dead = true; v?.dispose() }
  }, [children, face, side])
  return <Tag className={`h3d ${on ? 'on' : ''} ${className}`} style={{ color: face }}><span ref={text}>{children}</span><canvas ref={canvas} aria-hidden="true" /></Tag>
}
