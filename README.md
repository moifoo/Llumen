# LLUMEN

> *See the real cost of every prompt.*

A browser-based tool that shows the hidden cost of AI. Paste a prompt, pick a model, and LLumen estimates the **cost, energy, CO₂ and water** it uses, scores how well the model fits the task, and suggests a cheaper, greener alternative when you're overpaying. Built with React, Vite, Tailwind and Supabase.

**[▶ Try it live](https://llumen.vercel.app)**


![Home](docs/screenshots/home.png)
![Calculator](docs/screenshots/calculator.png)
![Dashboard](docs/screenshots/dashboard.png)


## Features

- **Prompt calculator**: estimates input and output tokens, auto-detects the task type and computes cost and environmental impact for any of 28 models.
- **Efficiency Score (0–100)**: rates the model's footprint *and* how well it matches the task. A heavy model on a simple task scores low.
- **Model recommender**: suggests the cheapest model in the right capability tier and shows what you'd save by switching.
- **Switch table and model comparison chart**: side-by-side view of the original vs recommended model.
- **ROI calculator**: annual cost, energy and CO₂ savings at your monthly query volume.
- **Real-world equivalents**: translates energy, CO₂ and water into everyday comparisons.
- **Dashboard and history**: charts of your usage and a log of past prompts and model switches, with delete.
- **Accounts**: sign up and log in with Supabase Auth; your data is private to you.
- **Contact form**: submissions are stored in Supabase.
- **28 models** from OpenAI, Anthropic, Google, Meta, Mistral, Cohere, Databricks, xAI and Microsoft.

## Tech stack

- React 18 and Vite
- React Router (client-side routing, protected routes)
- Tailwind CSS
- Recharts and lucide-react
- Supabase: Auth and Postgres with Row Level Security

## Running locally

1. Clone the repo and install dependencies:

   ```bash
   git clone https://github.com/YOUR-USERNAME/YOUR-REPO-NAME.git
   cd YOUR-REPO-NAME
   npm install
   ```

2. Create a project at [supabase.com](https://supabase.com), open **SQL Editor → New query**, paste in `supabase/schema.sql` and run it. This creates the tables, security policies and seeds the model data.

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
│   └── schema.sql        tables, RLS policies, model seed data
└── src/
    ├── main.jsx          entry point
    ├── App.jsx           routes and layout
    ├── lib/              Supabase client
    ├── context/          AuthContext (session, auth modal state)
    ├── pages/            Home, Calculator, Dashboard, History, About, Contact
    ├── components/       calculator, charts, tables, navbar, auth modal...
    └── utils/
        ├── calculator.js   cost, impact and efficiency score
        ├── classifier.js   prompt → task type
        ├── recommender.js  picks the model to switch to
        ├── roi.js          savings at scale
        ├── equivalents.js  real-world comparisons
        └── models.js       built-in fallback model data
```

## How it works

1. **Tokens**: input tokens are estimated as prompt length ÷ 4. Output tokens are estimated by multiplying input tokens by a factor for the task type (for example 0.5× for summarization, 3× for coding, 4× for creative writing).
2. **Task type**: `classifier.js` matches keywords in the prompt to one of `simple_qa`, `coding`, `creative`, `reasoning`, `summarization` or `other`.
3. **Impact**: total tokens ÷ 1,000 × the model's per-1k energy, CO₂ and water coefficients. Cost uses separate input and output prices.
4. **Efficiency Score**: `(1 − model CO₂ ÷ highest CO₂) × 100`, then scaled by how well the model's capability tier matches the task: ×0.3 if it's overkill, ×0.7 if it's underpowered.
5. **Recommendation**: the cheapest model in the capability tier the task needs, with CO₂ as the tiebreaker.
6. **Saving results**: logged-in users have each calculation saved to `prompt_logs` and each accepted switch to `model_switches`. Row Level Security means users can only read, insert and delete their own rows.

Model data is read from the `llm_coefficients` table, with `src/utils/models.js` as a fallback if the database is unreachable.

## Adding a model

1. Add a row to the `llm_coefficients` insert in `supabase/schema.sql` (or insert it in the Supabase table editor).
2. Add the matching entry, including `cost_per_1k_input` and `cost_per_1k_output`, to `fallbackModels` in `src/utils/models.js`.

## Limitations

- **The numbers are estimates.** Energy, CO₂, water and pricing figures are approximations for comparing models, not official measurements. Output length is guessed from the task type.
- **Task detection is keyword-based**, so unusual prompts may be classified as `other`.
- **Token counting is approximate** (characters ÷ 4), not a real tokenizer.

## Roadmap

- Use a real tokenizer for accurate token counts
- Smarter task classification
- Export history as CSV
- Add newer models

## Credits

- Icons: [Lucide](https://lucide.dev)
- Charts: [Recharts](https://recharts.org)
- Backend: [Supabase](https://supabase.com)