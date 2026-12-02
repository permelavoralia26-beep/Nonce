// Copia dist/ in netlify-dist/ e aggiunge _redirects e _headers per Netlify.
import { cpSync, rmSync, writeFileSync } from "node:fs";

rmSync("netlify-dist", { recursive: true, force: true });
cpSync("dist", "netlify-dist", { recursive: true });

writeFileSync("netlify-dist/_redirects", "/*    /index.html   200\n");
writeFileSync(
  "netlify-dist/_headers",
  `/*
  X-Robots-Tag: noindex, nofollow
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN

/assets/*
  Cache-Control: public, max-age=31536000, immutable
`,
);
console.log("netlify-dist pronta");
