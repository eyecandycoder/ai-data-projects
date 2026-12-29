# Portfolio site

Two pages (`/` and `/lab`) and a small server that runs open AI models on Cloudflare Workers AI.
Visitors do not sign in to anything.

## Put it online

1. Install Node.js 22 or newer from https://nodejs.org
2. Make a free account at https://dash.cloudflare.com
3. In Terminal, inside this folder:

       npm install
       npx wrangler login
       npx wrangler deploy

The last command prints your live address, like `https://me.YOUR-NAME.workers.dev`.
Run `npx wrangler deploy` again after any change.

To use your own domain, open the Worker in the Cloudflare dashboard, then its domain settings.

## Limits

- The free plan includes a daily AI allowance that resets at 5:30 am India time. When it runs out,
  the tools keep working with built-in rules, and nothing is charged on the free plan.
- Each visitor can make about 15 AI requests a minute. Change this in `wrangler.jsonc`.
- The AI models and news feeds are also set in `wrangler.jsonc`. Check a feed's terms before you
  use it to publish posts.

## Files

    public/index.html   portfolio
    public/scene.js     3D data scene (WebGL, no library)
    public/art.js       animated artwork for the seven projects
    public/fonts        Chakra Petch (SIL Open Font License)
    public/lab.html     the seven tools
    public/ai.js        connects the tools to the server
    public/vectors.json word vectors for search (GloVe, via wink-embeddings-sg-100d, MIT)
    public/case-study.html  how the sales investigator was tested and rebuilt
    public/analysis.js  finds the cause of a change (no page code)
    src/worker.js       server: AI answers and news feeds

`npm test` runs the server tests.

## Scoring the sales investigator

    node evals/run.mjs 1001 20

This makes 200 sales files with a planted cause and scores the first and current versions. Seeds 1 to
20 were used for tuning, and 1001 to 1020 were kept aside. Saved results are in `evals/results.json`.
