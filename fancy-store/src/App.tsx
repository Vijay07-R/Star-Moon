import { useEffect } from 'react'
import { BagDrawer } from './components/BagDrawer'
import { Footer, Header } from './components/Shell'
import { STORE } from './data/store'
import { BagProvider } from './lib/bag'
import { ShopProvider, useShop } from './lib/shop'
import { useRoute } from './lib/router'
import { Admin } from './pages/Admin'
import { Bridal } from './pages/Bridal'
import { BangleBar } from './pages/BangleBar'
import { Contact } from './pages/Contact'
import { Gifts } from './pages/Gifts'
import { Home } from './pages/Home'
import { Item } from './pages/Item'
import { OutfitMatch } from './pages/OutfitMatch'
import { Shop } from './pages/Shop'

export default function App() { return <ShopProvider><Site /></ShopProvider> }

function Site() {
  const route = useRoute(), { shown } = useShop()
  const item = route.page === 'item' ? shown.find((p) => p.id === route.id) : undefined
  const name = { home: 'Home', 'bangle-bar': 'Bangle Bar', 'outfit-match': 'Outfit Match', bridal: 'Bridal', gifts: 'Gifts', contact: 'Contact', admin: 'Shop admin', shop: 'Shop', item: item?.name ?? 'Shop' }[route.page]
  useEffect(() => { document.title = route.page === 'home' ? `${STORE.name} fancy store` : `${name} | ${STORE.name}` }, [name, route.page])
  return (
    <BagProvider>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <Header page={route.page} />
      <main id="main" tabIndex={-1} key={route.page === 'item' ? route.id : route.page}>
        {route.page === 'home' && <Home />}
        {route.page === 'shop' && <Shop under={route.under} type={route.kind} find={route.find} />}
        {route.page === 'item' && (item ? <Item item={item} /> : <Shop under={null} />)}
        {route.page === 'bangle-bar' && <BangleBar />}
        {route.page === 'outfit-match' && <OutfitMatch outfit={route.outfit} />}
        {route.page === 'bridal' && <Bridal />}
        {route.page === 'gifts' && <Gifts />}
        {route.page === 'contact' && <Contact />}
        {route.page === 'admin' && <Admin />}
      </main>
      <Footer />
      <BagDrawer />
    </BagProvider>
  )
}
