# Operations playbook (draft v0)

Five short procedures. Each mirrors a screen in `/ops` or `/supplier`. Targets are **internal** until performance supports publishing them.

## 1 · Supplier onboarding
1. **Candidate** — record in `research/SUPPLIER_DATABASE.md`; primary-source check of capabilities.
2. **Documents** — business identity, insurance certificate, warranty terms, sample content licence, NDA + IP terms (designs remain ours/creators').
3. **RFQ** — send the identical five-product package; score internally (`/ops/rfq`).
4. **Sample** — order one reference piece; inspect against the QC checklist; photograph.
5. **Approved** — only after a passed sample. Start with small order value caps.
6. **Feed** — price book (CSV to start) with validity dates; stone inventory with timestamps. Anything older than 72 h is *stale* and never shown as available.
Review quarterly: on-time rate, remake rate, response time, price-book freshness.

## 2 · RFQ workflow
Package: `suppliers/RFQ_PACKAGE.md`. Same specs, same questions, same deadline for everyone. Record answers as given —
no interpretation — then normalise currency and incoterms before comparing **total landed cost** (unit + CAD + shipping + duty + expected remake).
Never treat a supplier's advertised terms as a quote. Sending RFQs requires founder authorisation.

## 3 · Quote desk
Estimate (instant) → request → professional review → supplier pricing → approval → confirmed quote with expiry.
Internal targets: standard quote within two business hours, complex within one business day. An override below the
contribution floor needs a typed reason and second approval. Expensive CAD starts only after the quote is accepted.

## 4 · Quality control
Two gates. **Design gate:** structure, setting integrity, dimensions, tolerances — signed by a qualified reviewer.
**Finished-piece gate:** matches approved spec · dimensions and weight recorded · stone identity and count · report number matched to inscription where present ·
metal purity test (XRF or assay; note XRF reads surface) · setting security · finish · photographs. Result and record type
(supplier declaration / platform inspection / professional approval / independent lab report) go into the passport. A failed
inspection returns to the workshop; shipping cannot start (enforced in software).

## 5 · Customer service
Voice: precise, warm, brief. The customer always knows what happened, what is next, what we need. Internal targets:
immediate acknowledgement, human reply within 30 minutes in operating hours, proactive notice of any delay with the choice to
wait or be refunded (the FTC shipping rule expects this). Escalate gemological, technical and legal questions to the qualified person.
Log every conversation against the order; summarise on hand-over.

## 6 · Creator operations
Onboard (terms accepted, profile) → design → submit → content check → IP check (protected-design filter + human look) →
feasibility → pricing → publish. Customisations by buyers inherit the creator's royalty unless the design is materially redrawn
(define "materially" with counsel). Statements monthly; payout after identity, tax and payout verification. Take-down
procedure and repeat-infringer policy required before launch.
