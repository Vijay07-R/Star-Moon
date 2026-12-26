/** A serif heading. In a page title of two words or more, the last word is set in burgundy italics. */
export function Heading({ as: Tag = 'h2', children, className = '' }: { as?: 'h1' | 'h2' | 'h3'; children: string; className?: string }) {
  const cut = Tag === 'h1' ? children.lastIndexOf(' ') : -1
  return <Tag className={`title ${className}`}>{cut > 0 ? <>{children.slice(0, cut)} <em>{children.slice(cut + 1)}</em></> : children}</Tag>
}
