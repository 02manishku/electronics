# Garg Electricals website

Static site built with Astro. The output is plain HTML, CSS and one small script bundle, so it can be hosted anywhere (Vercel, Netlify, any static host).

## Run

```
npm install
npm run dev       # local development
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Where things live

- `src/data/products.ts`: every product (name, specs, price, description, image) and the shop's phone, address and social links. Edit prices here.
- `src/pages/index.astro`: home page.
- `src/pages/lighting/index.astro`: product catalogue with category filter.
- `src/pages/products/[slug].astro`: one page per product, generated from the data file.
- `src/layouts/Base.astro`: head tags, SEO, navigation, phone menu, footer, the order list drawer and the phone order bar.
- `src/scripts/site.js`: motion (GSAP, Lenis), the order list, filters, phone menu.
- `src/styles/site.css`: all styles.
- `src/assets/`: source photographs; `src/assets/tiles/` holds the product cut-outs on grey. Astro resizes and converts them at build time.
- `public/media/`: the film clip and its poster.

## The order list

Visitors add products with quantities, optionally give a name and delivery city, and send the list to the shop's WhatsApp as one pre-written message. The list is kept in the browser (localStorage); nothing is sent to a server. The WhatsApp number is `shop.whatsapp` in `src/data/products.ts`.

## Adding a product

1. Put a square cut-out on a flat `#ededed` background in `src/assets/tiles/`.
2. Import it at the top of `src/data/products.ts` and add an entry to `products`.
3. Rebuild. The tile, product page, order-list entry and sitemap entry are created automatically.

## Before launch

- Set the real domain in `astro.config.mjs` (`site`).
- Confirm prices, guarantees and opening hours with the showroom.
- The room scenes, the film clip and the product cut-outs are AI-generated from the shop's own photos and reels; get the client's sign-off or replace them with real photography.
