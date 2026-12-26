import { useState } from 'react'
import { go } from '../lib/router'

export function Search({ start = '' }: { start?: string }) {
  const [q, setQ] = useState(start)
  return (
    <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); const t = q.trim(); go(t ? `search-${encodeURIComponent(t)}` : 'collection') }}>
      <input type="search" aria-label="Search the shop" placeholder="Search jhumka, clips, red…" value={q} onChange={(e) => setQ(e.target.value)} /><button type="submit">Search</button>
    </form>
  )
}
