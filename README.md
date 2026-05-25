# Probability Quest — Deployment Guide

A gamified Grade-11 probability tutor (React + Vite + Tailwind). This guide walks you from a fresh laptop to a live site at **probability.math.yoursite.com**.

> Wherever you see `yoursite.com`, replace it with your real domain.

---

## 0. What you need

- A computer with [Node.js 18+](https://nodejs.org) installed
- A free [GitHub](https://github.com) account
- A free [Cloudflare](https://dash.cloudflare.com) account (your domain's nameservers are already on Cloudflare ✅)
- _(Optional alternative host:)_ a free [Vercel](https://vercel.com) account

> **Recommended path: Cloudflare Pages.** Because your domain's DNS is already on Cloudflare, attaching the `probability.math` subdomain is essentially one click — Cloudflare creates the DNS record and issues HTTPS for you. The Vercel instructions are kept further down as an alternative.

---

## 1. Run it locally first

Open a terminal in the `probability-quest-app` folder and run:

```bash
npm install
npm run dev
```

Visit the URL it prints (typically `http://localhost:5173`). You should see the app. Press `Ctrl+C` to stop.

To produce the production bundle:

```bash
npm run build
```

This creates a `dist/` folder with static files. You could upload `dist/` to any web host directly — but the steps below let Vercel rebuild automatically every time you push a change.

---

## 2. Push the code to GitHub

1. Create a new GitHub repo (private or public — Vercel works with both). Don't add a README or .gitignore on GitHub; this folder already has them.
2. In a terminal inside `probability-quest-app/`:

   ```bash
   git init
   git add .
   git commit -m "Initial commit: Probability Quest"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/probability-quest.git
   git push -u origin main
   ```

---

## 3. Deploy on Cloudflare Pages (recommended)

1. Go to the [Cloudflare dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** tab → **Connect to Git**.
2. Authorize GitHub if prompted, then select the `probability-quest` repository → **Begin setup**.
3. On the build-settings screen, enter:

   | Setting | Value |
   |---------|-------|
   | Project name | `probability-quest` (this becomes `probability-quest.pages.dev`) |
   | Production branch | `main` |
   | Framework preset | **Vite** (or "None" — either works) |
   | Build command | `npm run build` |
   | Build output directory | `dist` |

4. Click **Save and Deploy**. After ~1 minute you get a live URL like `https://probability-quest.pages.dev`. The app is live.

From now on, **every `git push` to `main` redeploys automatically.**

> **Note on `wrangler.jsonc`:** Cloudflare's newer Workers import path runs `npx wrangler deploy` and tries to auto-configure a framework, which fails with *"update Vite to at least 6.0.0"*. The included `wrangler.jsonc` sidesteps that entirely — it tells Cloudflare to simply serve the built `dist/` folder as static files (an "assets-only" Worker), with any unknown path falling back to `index.html`. Keep this file in the repo. No Vite upgrade needed.

---

## 4. Connect your subdomain (the one-click part)

Because your nameservers are already on Cloudflare, this is trivial:

1. In your Pages project → **Custom domains** tab → **Set up a custom domain**.
2. Type `probability.math.yoursite.com` → **Continue** → **Activate domain**.

That's it. Cloudflare automatically creates the required CNAME record in your DNS and issues a free HTTPS certificate. Within a minute or two, **https://probability.math.yoursite.com** is live. No record copying, no waiting on a separate DNS panel.

> If for some reason Cloudflare doesn't auto-create the record, add it manually under **DNS → Records**: Type `CNAME`, Name `probability.math`, Target `probability-quest.pages.dev`, Proxy status **Proxied** (orange cloud). TTL Auto.

---

## 5. Updating the app later

```bash
# make your changes
npm run dev          # test locally
git add .
git commit -m "Add lesson on Bayes' theorem"
git push
```

Cloudflare rebuilds and redeploys within ~1 minute. No FTP, no manual upload.

---

## Alternative host: Vercel

If you'd rather use Vercel instead of Cloudflare Pages, the steps are nearly identical:

1. Go to [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → choose `probability-quest`.
2. Vercel auto-detects Vite (Build Command `npm run build`, Output Directory `dist`). Leave defaults → **Deploy**. You get a `*.vercel.app` URL.
3. Project → **Settings → Domains** → add `probability.math.yoursite.com`. Vercel shows a CNAME target (e.g. `cname.vercel-dns.com`).
4. Since your DNS is on Cloudflare: dashboard → **DNS → Records → Add record**: Type `CNAME`, Name `probability.math`, Target `cname.vercel-dns.com`. **Important:** set Proxy status to **DNS only** (grey cloud) for Vercel-hosted domains, otherwise Vercel's certificate check can fail.

### Other options

- **Netlify** — `netlify.com/start` → import from GitHub. Add a CNAME to the target Netlify shows.
- **GitHub Pages** — works but needs `base: '/repo-name/'` in `vite.config.js` plus a deploy action; the two options above are easier.

---

## If you change your mind and want a subdirectory deploy instead

Edit `vite.config.js`:

```js
base: "/probability/",
```

and serve the built `dist/` folder behind your main site at `yoursite.com/probability/`. This requires your main site's web server to route `/probability/*` to these files — feasible only if you control that server. The subdomain approach above avoids the headache entirely.

---

## File structure reference

```
probability-quest-app/
├── package.json          # dependencies & scripts
├── vite.config.js        # Vite config (set base path here)
├── tailwind.config.js    # Tailwind content paths
├── postcss.config.js     # PostCSS plugins
├── index.html            # HTML shell
├── .gitignore
├── README.md             # this file
└── src/
    ├── main.jsx          # React entry point
    ├── App.jsx           # the entire app component
    └── index.css         # Tailwind directives
```
