# LLUMEN

> *See the real cost of every prompt.*

A browser-based tool that prices AI prompts exactly. Paste your API usage to get the true cost of every call, or paste a prompt to count its tokens, then see what the same tokens would cost on every other model. Prices come straight from the providers' pricing pages. Built with React, Vite, Tailwind and Supabase.

**[▶ Try it live](https://YOUR-APP.vercel.app)**

<!-- Add screenshots here, e.g.:
![Home](docs/screenshots/home.png)
![Calculator](docs/screenshots/calculator.png)
![Dashboard](docs/screenshots/dashboard.png)
-->

## Features

- **Real usage import (exact)**: paste API responses (JSON) or a CSV and LLumen uses the token counts your provider actually billed, including cached input, Anthropic cache reads and writes (5-minute and 1-hour) and reasoning tokens.
- **Exact cost**: tokens × listed per-million prices, with cached-input rates and long-context tiers applied where the provider lists them. Every model shows its source link and the date its price was last checked.
- **Estimate a prompt**: counts tokens with OpenAI's public `o200k_base` tokenizer (via `js-tiktoken`). This matches GPT-4o models and is labelled as an approximation for everything else.
- **Pricing modes**: standard, Batch API (50% off) or US-only inference (+10%).
- **Same tokens, every model**: cost side by side, with one-click switch logging for exact savings.
- **Custom models**: enter your own prices (including a cached-input price) for any model not in the catalog.
- **Dashboard and history**: spend, tokens and savings over time, with CSV export (private per user).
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
        ├── cost.js          exact cost arithmetic (cache, long-context, pricing modes)
        ├── tokenizer.js     token counting for the Estimate tab (o200k_base)
        └── usageImport.js   parses real API usage (JSON/CSV)
```

## How it works

1. **Tokens**: on the *Real usage* tab, token counts come straight from the API `usage` data you paste in, so they are exact. On the *Estimate* tab your prompt is tokenized with `o200k_base` and you set the expected response length, so the result is an approximation unless the model uses that tokenizer.
2. **Cost**: `input × input price + output × output price + cached × cached price + cache writes × write price`. If a prompt exceeds a model's long-context threshold (100K tokens for Claude Haiku 5.5, 272K for the OpenAI GPT-6 models), the higher long-context rates apply to the whole request, as the providers specify.
3. **Usage formats**: OpenAI's `prompt_tokens` includes cached tokens, so cached tokens are subtracted before pricing. Anthropic's `input_tokens` excludes cache reads and writes, so they are priced separately.
4. **Comparison**: the same token counts are priced on every catalog model.
5. **Saving results**: logged-in users can save each calculation, or every call from an imported usage file, to `prompt_logs`, and log a switch to `model_switches` (the saving is the exact price difference). Row Level Security means users only see their own rows.

## Updating prices and adding a model

Edit `src/utils/models.js`. Each entry needs the per-million input and output prices, the cached-input price if the provider lists one, any long-context tier, a source link and a `checked` date. Copy prices from the provider's own pricing page ([Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), [OpenAI](https://developers.openai.com/api/docs/pricing)) and update `checked`. Model names in imported usage are matched exactly (date suffixes are ignored), so a name that isn't in the catalog is flagged rather than guessed. Models not in the catalog can be priced right away via **Custom model** in the calculator.

## Limitations

- **Estimate-tab token counts are approximate** except for GPT-4o models. Anthropic and Google tokenizers aren't available offline, and Anthropic documents that its newer models produce about 30% more tokens than older ones for the same text. Use the Real usage tab for exact numbers.
- **Response length is a guess** on the Estimate tab, and reasoning tokens (billed as output) are only captured when you import real usage.
- **Standard pricing only.** Fast-mode and other premium rates, tool and web-search charges, regional uplifts other than the +10% option, and negotiated discounts are not modelled.
- **The comparison table holds token counts fixed.** A different model may tokenize the same text differently and may need a different amount of output, and cheaper does not mean equal quality.
- **Prices were checked on 2026-11-30.** They change often, so confirm on the provider's page before relying on them for budgeting.
- **No energy, carbon or water figures.** Providers haven't published per-model measurements for current models, and published estimates for similar queries differ by an order of magnitude, so LLumen doesn't show per-prompt numbers it can't stand behind.

## Roadmap

- Add Google, Meta and Mistral models once their prices are verified from official pages
- Fetch live prices from a maintained pricing source
- Accept Anthropic and OpenAI usage-export files directly
- Per-prompt environmental figures, if providers publish per-model measurements

## Credits

- Pricing: [Anthropic](https://platform.claude.com/docs/en/about-claude/pricing) and [OpenAI](https://developers.openai.com/api/docs/pricing) pricing pages
- Tokenizer: [js-tiktoken](https://github.com/dqbd/tiktoken)
- Icons: [Lucide](https://lucide.dev) · Charts: [Recharts](https://recharts.org) · Backend: [Supabase](https://supabase.com)
