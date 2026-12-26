# Minukku: fancy store demo

Demo website for a Chennai fancy store. React, TypeScript, Vite and Three.js. No image or audio files: every product, letter and sound is made in code.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/, works on any host
```

## Change before going live
- `src/data/store.ts`: shop name, address, hours and WhatsApp number (left empty, WhatsApp asks who to send to)
- `src/data/products.ts`: names, prices, materials and colours. All of these are samples.
- `src/pages/BangleBar.tsx`: price per bangle and the ready sets
- `src/pages/Visit.tsx`: Tamil shop sign

## Where things are
- `src/three/stage.ts`: one shared WebGL renderer that draws every 3D view, and lowers its resolution on slow devices
- `src/three/models.ts`: the 12 products; each has named parts and an `explode` function
- `src/three/lettering.ts`: 3D headings laid over real text
- `src/components/BangleButton.tsx`: the button used across the site
- `scripts/build_lettering.py`: rebuilds letter outlines (`npm run lettering`) if you need new characters
- `design/buttons/`: the four button styles compared before choosing this one
