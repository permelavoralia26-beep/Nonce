# Non C'è — landing (demo)

Spazio culturale e teatrale a Torino. React + TanStack Router + Tailwind + shadcn/ui, hero 3D con three.js / @react-three/fiber / GSAP ScrollTrigger.

**Tutti i dati del locale stanno in `src/lib/config.ts`.**

```bash
npm install
npm run dev            # sviluppo
npm run build          # controllo tipi + build in dist/
npm run build:netlify  # build + netlify-dist/ (con _redirects e _headers)
npm run test:e2e       # test Playwright (390×844 e 1440×900)
node scripts/hero-shots.mjs http://localhost:4173/ screenshots  # screenshot dell'animazione
```

Il sito è una demo: `noindex` attivo (meta, `robots.txt` e header `X-Robots-Tag`).
Prima di andare online con dati veri, togli `noindex` da `index.html`, `public/robots.txt` e `scripts/netlify-dist.mjs`.
