# LLUMEN

> *See the real cost of every prompt.*

A browser-based tool that shows the real cost of AI prompts. Count tokens with a real tokenizer or import your actual API usage, and LLumen works out the **exact API cost** and an **estimated energy, CO₂ and water footprint** (with an uncertainty range), then shows what the same tokens would cost on every other model. Built with React, Vite, Tailwind and Supabase.

**[▶ Try it live](https://YOUR-APP.vercel.app)**

<!-- Add screenshots here, e.g.:
![Home](docs/screenshots/home.png)
![Calculator](docs/screenshots/calculator.png)
![Dashboard](docs/screenshots/dashboard.png)
-->

## Features

- **Real tokenizer**: prompts are counted with OpenAI's public `o200k_base` tokenizer (via `js-tiktoken`), not a characters ÷ 4 guess.
- **Real usage import (exact)**: paste API responses (JSON) or a CSV and LLumen uses the token counts your provider actually billed, including cached input, Anthropic cache reads/writes and reasoning tokens.
- **Exact cost**: tokens × listed per-million prices, with cached-input and long-context rates applied where they exist. Every price has a source link and a "last checked" date.
- **Sourced footprint estimate**: energy, CO₂ and water anchored to published figures from Google, Epoch AI and Microsoft Research, shown as a range, with the method explained in the app.
- **Same tokens, every model**: cost and estimated energy side by side, with one-click switch logging.
- **Custom models**: enter your own prices for any model not in the catalog.
- **Dashboard and history**: charts of your usage and a log of saved prompts and imported API calls (private per user).
- **Accounts**: sign up and log in with Supabase Auth.
- **Contact form**: submissions are stored in Supabase.

## Tech stack

- React 18 and Vite
- React Router (client-side routing, protected routes)
- Tailwind CSS
- `js-tiktoken` for token counting
- Recharts and lucide-react
- Supabase: Auth and Postgres with Row Level Security

## Running locally

1. Clone the repo and install dependencies:

   ```bash
   git clone https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
   cd YOUR-REPO-NAME
   npm install
   ```

2. Create a project at [supabase.com](https://supabase.com), open **SQL Editor → New query**, paste in `supabase/schema.sql` and run it. (If you set up an earlier version, run `supabase/migration_exact_usage.sql` instead.)

3. Add your keys (Supabase dashboard → **Project Settings → API**):

   ```bash
   cp .env.example .env
   ```

   ```
   VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_public_key
   ```

4. Start the dev server:

   ```bash
   npm run dev
   ```

Only use the **anon/public** key. Never put the `service_role` key in a `VITE_` variable, as it would be exposed in the browser.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Deployment

Hosted on Vercel (Netlify works the same way).

1. Push the repo to GitHub. `.env` is git-ignored, so keys stay out of the repo.
2. In Vercel: **Add New → Project**, import the repo. Build command `npm run build`, output directory `dist`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Environment Variables**, then deploy.
4. In Supabase, go to **Authentication → URL Configuration**. Set **Site URL** to your live URL and add it (plus `http://localhost:5173`) to **Redirect URLs**, so confirmation emails point to the right place.

`vercel.json` and `public/_redirects` rewrite all routes to `index.html`, so refreshing on `/dashboard` doesn't 404.

## Project structure

```
├── index.html
├── vercel.json           SPA rewrite for Vercel
├── public/               static assets (+ _redirects for Netlify)
├── supabase/
│   ├── schema.sql                  tables and RLS policies
│   └── migration_exact_usage.sql   upgrade for existing projects
└── src/
    ├── main.jsx          entry point
    ├── App.jsx           routes and layout
    ├── lib/              Supabase client
    ├── context/          AuthContext (session, auth modal state)
    ├── pages/            Home, Calculator, Dashboard, History, About, Contact
    ├── components/       calculator, comparison table, charts, navbar, auth modal...
    └── utils/
        ├── models.js        model catalog: prices, source links, check dates
        ├── impact.js        cost and energy/CO₂/water model, with all constants and sources
        ├── tokenizer.js     token counting (o200k_base)
        ├── usageImport.js   parses real API usage (JSON/CSV)
        ├── classifier.js    labels a prompt's task type for history
        └── equivalents.js   real-world comparisons
```

## How it works

1. **Tokens**: in *Estimate* mode your prompt is tokenized with `o200k_base`, and you set the expected response length. In *Real usage* mode, token counts come straight from the API `usage` data you paste in, so they are exact.
2. **Cost (exact)**: `input × input price + output × output price`, plus cached-input pricing, Anthropic cache-write pricing and long-context rates where a model has them.
3. **Energy (estimate)**: `class multiplier × (0.0002 Wh × input tokens + 0.0004 Wh × output tokens)`. The coefficients are calibrated so a 500-in/500-out query is 0.30 Wh, matching published estimates for a typical text query (Google: 0.24 Wh median Gemini prompt; Epoch AI: about 0.3 Wh for GPT-4o; Microsoft Research: median 0.31 Wh, interquartile range 0.16–0.60 Wh). The range shown is that interquartile spread.
4. **CO₂ and water**: Google's reported ratios per 0.24 Wh: 0.09 g CO₂e (location-based) or 0.03 g (market-based), and 0.26 mL water.
5. **Efficiency Score**: how much less energy the model uses than the largest size class for the same tokens. It is relative, not absolute.
6. **Saving results**: logged-in users can save each calculation, or every call from an imported usage file, to `prompt_logs`. Row Level Security means users only see their own rows.

All constants and their sources live in `src/utils/impact.js`.

## Updating prices and adding a model

Edit `src/utils/models.js`. Each entry needs the per-million input and output price, a size class (`small`, `mid` or `large`), a source link and a `checked` date. Provider prices change often, so re-check the source link whenever you edit a row. Models not in the catalog can be used right away via **Custom model** in the calculator.

## Limitations

- **Energy, CO₂ and water are estimates.** No provider has published per-model energy for the models in the catalog. The size classes (small ×0.25, mid ×1, large ×2) are an assumption, so differences between models are indicative only. Replace them if a provider publishes measurements.
- **The energy model is linear in prompt length** and under-estimates very long prompts (Epoch AI estimates about 40 Wh at 100k input tokens).
- **Exact tokens need real usage.** Anthropic and Google tokenizers are not available offline, and the OpenAI tokenizer is only confirmed for GPT-4o-era models. Estimate mode is a good approximation; the Real usage tab is exact.
- **Reasoning tokens** are billed as output, so Estimate mode under-counts them unless you raise the expected response length.
- **Prices were checked on 2026-11-29** from provider pages and launch coverage. Verify against the provider's pricing page before relying on them for budgeting.

## Roadmap

- Add Google, Meta and Mistral models once their prices are verified
- Per-model energy measurements when providers publish them
- A superlinear long-context energy term
- Fetch live prices from a maintained pricing source
- Export history as CSV

## Credits

- Energy methodology: [Google, "Measuring the environmental impact of delivering AI at Google scale"](https://arxiv.org/abs/2508.15734), [Epoch AI](https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use), [Microsoft Research](https://www.microsoft.com/en-us/research/?p=1170806)
- Tokenizer: [js-tiktoken](https://github.com/dqbd/tiktoken)
- Icons: [Lucide](https://lucide.dev) · Charts: [Recharts](https://recharts.org) · Backend: [Supabase](https://supabase.com)
