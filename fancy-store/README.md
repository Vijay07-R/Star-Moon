# Minukku: fancy store demo

Demo website for a Chennai fancy store, with a stock and admin page. React, TypeScript, Vite; Three.js draws only the 3D headings.

```bash
npm install
npm run dev      # http://localhost:5173, admin at /#admin
npm run build    # static site in dist/, works on any host
```

## Admin (`#admin`)
Add and edit products, upload photos (one main photo, plus an optional one per colour), take a colour from a photo, set received and sold counts, and turn WhatsApp orders into sales.

**Demo limits:** there is no login, and data lives in the visitor's own browser (IndexedDB). A live shop needs a server for login, shared stock and photo storage: replace `read` and `write` in `src/lib/shop.tsx`.

## Change before going live
- `src/data/store.ts`: shop name, address, hours and WhatsApp number (left empty, WhatsApp asks who to send to)
- `src/data/products.ts`: the starting products and stock. All of these are samples.
- `src/pages/BangleBar.tsx`: price per bangle and the ready sets. These bangles are not counted in stock.
- `src/pages/Visit.tsx`: Tamil shop sign

## Photos
`src/photos` holds the sample photos: Adobe Stock, free collection, licensed through the project owner's Adobe account and cropped for the web. They are for this site only, not for reuse. `src/photos/cut` holds cut-outs; files ending in `-tint` are grey so the site can colour them.

Adobe Stock IDs: 94991381, 185108305, 362975478, 363190748, 387492437, 388093350, 390822125, 464312301, 475748596, 494497192, 501911816, 502455616, 517621839, 520517287, 520872778, 524798952, 532671622, 657469882, 773475804, 859394600, 1153159264, 1664140422, 2219209444.

## Where things are
- `src/lib/shop.tsx`: products, stock and orders
- `src/lib/photos.ts`: finds, shrinks and recolours photos
- `src/pages/Home.tsx`: search, category pictures (`TILES`), price links, then one row of products per category
- `src/lib/roll.ts`: the Bangle Bar photo. `src/photos/roll/light.webp` is the picture (with and without gold flecks) and `map.png` marks which bangle each point belongs to
- `src/components/BackBar.tsx`, `src/lib/router.ts`: Back returns to the same scroll position and filters
- `src/components/Display.tsx`: the hanging pieces on the home page
- `src/components/BangleButton.tsx`: the button used across the site
- `src/three/`: 3D headings; `npm run lettering` rebuilds the letter outlines
