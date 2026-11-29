# Database schema (design)

Executable draft: [`schema.sql`](schema.sql) (PostgreSQL / Supabase). Not yet applied anywhere.

## Conventions
UUID primary keys · `timestamptz` in UTC · money as `bigint` minor units + ISO currency code · enums mirror `lib/machines.ts`
· immutable tables (`royalty_ledger`, `quote_versions`, `price_book_entries` history, `audit_log`) are insert-only via RLS and triggers · RLS enabled on every table.

## Domains
| Domain | Tables | Notes |
|---|---|---|
| Identity | `profiles`, `user_roles`, `verification_records` | one identity, many roles; creator is a role, not a second account |
| Creators | `creator_profiles`, `creator_agreements`, `creator_tiers` | tiers/cohorts allow a future Founding-20 without schema change |
| Designs | `designs`, `design_versions`, `design_assets`, `design_approvals`, `cad_files` | spec JSON per version; `lineage_parent_id` for customised creator designs |
| Catalogue | `products`, `product_variants`, `listings`, `collections` | a listing points at an approved design version |
| Materials | `metal_alloys`, `stone_inventory`, `laboratory_reports` | report ↔ stone ↔ order item chain |
| Suppliers | `suppliers`, `supplier_capabilities`, `supplier_documents`, `price_books`, `price_book_entries`, `inventory_snapshots` | freshness via `fetched_at`; never readable by customers/creators |
| Sourcing | `rfqs`, `rfq_line_items`, `supplier_quotations` | identical specs to every supplier |
| Quotes | `customer_estimates`, `customer_quotations`, `quote_versions`, `deposits` | accepted version stores an immutable cost snapshot |
| Orders | `orders`, `order_items`, `order_states`, `order_events`, `measurements`, `measurement_kits`, `payments`, `refunds` | one row per state machine in `order_states` |
| Production | `manufacturing_jobs`, `purchase_orders`, `qc_inspections`, `shipments` | |
| After-sales | `jewelry_passports`, `warranty_cases`, `returns` | passport public view exposes no PII or prices |
| Royalties | `royalty_rules`, `royalty_ledger`, `creator_payouts` | idempotency key unique |
| Service | `conversations`, `messages`, `tickets`, `tasks`, `notifications` | |
| Platform | `audit_log`, `feature_flags` | |

## Access rules (summary)
- Customers: own profile, designs, quotes, orders, messages.
- Creators: own designs/listings and **their** ledger rows; never supplier prices or other creators' data.
- Suppliers: own price books, inventory, quotations, RFQs addressed to them.
- Reviewers/ops/finance: by role; finance alone reads cost snapshots and ledger in full.
- Public: published listings, creator profiles, `passport_public` view.
