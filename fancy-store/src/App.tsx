import { useEffect } from 'react'
import { BackBar } from './components/BackBar'
import { BagDrawer } from './components/BagDrawer'
import { Footer, Header } from './components/Shell'
import { STORE } from './data/store'
import { BagProvider } from './lib/bag'
import { ShopProvider, useShop } from './lib/shop'
import { useRoute } from './lib/router'
import { Admin } from './pages/Admin'
import { BangleBar } from './pages/BangleBar'
import { Collection } from './pages/Collection'
import { Home } from './pages/Home'
import { Item } from './pages/Item'
import { SareeMatch } from './pages/SareeMatch'
import { Visit } from './pages/Visit'

export default function App() { return <ShopProvider><Site /></ShopProvider> }

function Site() {
  const { route, phase } = useRoute(), { shown } = useShop()
  const item = route.page === 'item' ? shown.find((p) => p.id === route.id) : undefined
  const name = { home: 'Home', 'bangle-bar': 'Bangle Bar', 'saree-match': 'Saree Match', visit: 'Visit', admin: 'Shop admin', collection: 'Collection', item: item?.name ?? 'Collection' }[route.page]
  useEffect(() => { document.title = route.page === 'home' ? `${STORE.name} fancy store` : `${name} | ${STORE.name}` }, [name, route.page])
  return (
    <BagProvider>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <Header page={route.page} />
      <main id="main" tabIndex={-1} key={route.page === 'item' ? route.id : route.page} className={route.page === 'home' ? '' : 'deeper'}>
        {route.page !== 'home' && <BackBar item={item} />}
        {route.page === 'home' && <Home />}
        {route.page === 'collection' && <Collection under={route.under} type={route.kind} find={route.find} />}
        {route.page === 'item' && (item ? <Item item={item} /> : <Collection under={null} />)}
        {route.page === 'bangle-bar' && <BangleBar />}
        {route.page === 'saree-match' && <SareeMatch />}
        {route.page === 'visit' && <Visit />}
        {route.page === 'admin' && <Admin />}
      </main>
      <Footer />
      <BagDrawer />
      <div className={`iris ${phase}`} aria-hidden="true"><i /><i /><i /><b /></div>
    </BagProvider>
  )
}
