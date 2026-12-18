# Live API demo: plan (not built)

Goal: let a visitor call a real API from the portfolio, to back the case studies with something they can touch.

- **Write it from scratch.** No code copied from the private repos, an employer or a client. A small public repo of
  its own (for example a ticket service with a state machine and idempotent charges, or an outbox sync to MongoDB).
- **Scope:** 3 to 5 endpoints, interactive docs (Scalar or Swagger), seeded demo data reset every night, rate
  limiting, no personal data accepted.
- **Hosting:** a free or low-cost container host, or a small VPS behind nginx. Separate from GitHub Pages (Pages is
  static only).
- **Proof on the page:** link to the repo, CI badge, the API docs and one `curl` example.
- **Switch on:** set `SHOW_LIVE_DEMO = true` in `src/i18n.ts` and point the section to the demo URL.

Open questions for the owner: which domain to show, hosting budget, and whether the demo repo is public.
