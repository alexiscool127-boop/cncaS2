# Security policy

## Which code is public?

This repository is public. Browser-extension code, old Worker code and Git history are visible to anyone. **Never put AI provider keys, Cloudflare credentials, Supabase service-role keys, Stripe secrets, founder-invite secrets or shared bearer tokens in browser code, commits or release ZIPs.**

A Supabase **publishable** key may appear in a browser client. It is not a server secret; database Row Level Security, server-side authorization and account verification are required.

## Legacy API: retired in source, deploy required

The original `quizpilot-college` Worker used `/public/answer`, `/public/diagram` and `/public/explain` without verifying an account. Copies of older extension builds can still call a running legacy Worker after the ZIPs have been deleted. The **current** `worker.mjs` intentionally returns HTTP 410 for all routes and has no Workers AI binding in `wrangler.jsonc`.

**This repository change does not automatically update Cloudflare production.** The owner must deploy the retired `quizpilot-college` Worker (or disable/delete that legacy Worker and its `workers.dev` route in the Cloudflare dashboard), verify that its old routes no longer call AI, and remove unneeded legacy secrets/bindings. Do **not** disable `moodlesolver-core-api`: that is the separate authenticated service used by the current Chrome and Firefox builds.

## Current service

The current extension must send a Supabase-verified user's bearer session to `moodlesolver-core-api`, which validates membership/beta access and usage quotas before requesting AI. Keep Cloudflare Workers AI bindings, Stripe secrets and D1 credentials on the server only. Apply cost ceilings and monitor usage in Cloudflare. Removing old files cannot revoke prior downloads, browser caches or Git clones.

## Reporting issues

Please report vulnerabilities privately to the repository owner (use GitHub's private vulnerability reporting feature if enabled). Do not post secrets, tokens or exploit instructions in public issues. Rotate any credential believed to be exposed; changing a Git commit or making a repository private is not enough to invalidate it.
