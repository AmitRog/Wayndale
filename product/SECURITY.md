# Security, privacy & reliability

## Prototype posture (be honest about it)
The demo session is an unsigned cookie and the partner "access phrase" is a convenience. **Do not deploy the prototype
publicly with private routes reachable.** The gate (`src/proxy.ts`) demonstrates *where* authorisation lives, not production strength.
No secrets exist in the codebase; the prototype calls no external service.

## Production requirements
| Area | Requirement |
|---|---|
| Authentication | Supabase Auth; email + SMS OTP both required before meaningful actions; session rotation; rate limits on OTP and sign-in |
| Authorisation | Server-side role checks on every action **and** Postgres RLS (`schema.sql`); default-deny |
| Pricing integrity | Prices computed server-side only; accepted quotes store an immutable cost snapshot; overrides need a reason and an approval threshold |
| Financial records | Append-only ledger, idempotency keys, no UPDATE/DELETE policies; deposits booked as liabilities |
| Supplier confidentiality | Wholesale prices and supplier identity never leave staff/supplier scopes; passport public view strips them |
| Files | Type/size validation, malware scan, private buckets, short-lived signed URLs; reference images are personal data |
| AI | Usage quotas per user; prompts/uploads sent to providers only with disclosure and consent; model output is schema-validated and never executes a privileged action |
| Webhooks | Signature verification, idempotent handlers, replay protection |
| Demo safety | Demo environment has no live keys; integrations expose `live / sandbox / mock`; demo cannot charge, SMS, email or contact suppliers |
| Privacy | Data-retention schedule; deletion on request; marketing consent optional and separate; no PII in passports |
| Operations | Secrets in the host's secret manager with rotation; daily backups + restore drill; error monitoring; audit log on every staff mutation; fraud review on high-value orders |

## Abuse cases to design for
Brand-imitation prompts (filter exists in prototype) · scraping supplier prices via the estimate API (rate-limit; estimate is
already margin-inclusive and rounded) · royalty farming via self-referral and refunds (settlement window + reversal) ·
account takeover around payout details (step-up verification).
