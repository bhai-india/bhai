# bhai — first Cloudflare Worker

This is the first deployable bhai MVP: a single Cloudflare Worker that serves a small chat UI and calls the Gemini Developer API from the server.

## Files
- `wrangler.toml` — Cloudflare Worker configuration
- `worker.js` — UI and `/api/chat` endpoint

## Cloudflare Git deployment settings
- Project name: `bhai`
- Build command: leave blank
- Deploy command: `npx wrangler deploy`
- Preview command: leave blank (or use the Cloudflare default)
- Do not enable Cloudflare Access for this public demo.

## Before testing
In Cloudflare dashboard, open Workers & Pages → bhai → Settings → Variables and Secrets.
Add `GEMINI_API_KEY` as an encrypted secret. Do not put the key in GitHub, source code, chat, or a `NEXT_PUBLIC_` variable.
Optionally add `GEMINI_MODEL` as a plain-text variable if you want to override the default model ID. The default in the code is `gemini-4-hydrogen`; actual model availability and free-tier eligibility depend on the Google project and current model limits.

## Security and limitations
- The API key is only used server-side.
- The Worker rejects oversized requests and limits message count and length.
- A small in-memory per-IP throttle is included as a basic MVP guard. It is not a durable/global abuse-prevention system; add Cloudflare rate limiting and authentication before public promotion.
- This first version has one provider only. It does not silently switch to a paid provider.
- Google free-tier quotas and model eligibility vary. If Gemini rejects requests or its quota is exhausted, the UI shows an error instead of activating paid billing.
- This is a prototype, not yet a production-ready service. Do not invite public traffic until stronger abuse controls, authentication, privacy policy, and usage accounting are added.

## Deploy
Push these files to the `main` branch of `https://github.com/bhai-india/bhai`. Cloudflare should then build/deploy the Worker using `npx wrangler deploy`.
