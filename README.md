# Tessl Learn — Platform PoC

Static learning platform for the Tessl Agent Skills Curriculum. Mirrors the [tessl-patterns](https://tessl-patterns.vercel.app/) visual style.

Five core-track modules, localStorage progress tracking, no auth.

## Build

```bash
npm install
npm run build
# output → dist/
```

## Local preview

```bash
npx serve dist
# or: python3 -m http.server 8000 --directory dist
```

## Deploy to Cloudflare Pages

1. Push this repo to GitHub (e.g. `github.com/popey/tessl-learn`)
2. In the Cloudflare dashboard → Pages → Create project → Connect to Git
3. Settings:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Node.js version:** 20

## Updating content

Module source files live in `content/modules/`. These are copies of the Hugo `_index.md` files from `learn.tessl.io`. To sync:

```bash
for d in 01-skills-in-30-minutes 02-writing-your-first-skill 03-evals 04-skills-library 05-rolling-out-to-a-team; do
  cp ../content/learn/modules/$d/_index.md content/modules/$d/
done
npm run build
```
