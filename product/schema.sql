-- Wayndale — draft PostgreSQL schema (Supabase). NOT YET APPLIED. Phase 3 starting point.
-- Money: bigint minor units + currency. Time: timestamptz (UTC). RLS on everything.

create extension if not exists "pgcrypto";

-- ───────────── identity ─────────────
create type app_role as enum ('customer','creator','supplier','reviewer','gemologist','cad_specialist','service','finance','ops','admin','investor');
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  email_verified_at timestamptz,
  phone_verified_at timestamptz,
  marketing_consent boolean not null default false,          -- never required
  created_at timestamptz not null default now()
);
create table user_roles (user_id uuid references profiles on delete cascade, role app_role not null, granted_by uuid, granted_at timestamptz not null default now(), primary key (user_id, role));
create table verification_records (id uuid primary key default gen_random_uuid(), user_id uuid references profiles, kind text not null, -- identity | tax | professional_qualification
  status text not null default 'pending', evidence_path text, reviewed_by uuid, reviewed_at timestamptz, scope text);

create or replace function has_role(r app_role) returns boolean language sql stable security definer as
$$ select exists (select 1 from user_roles where user_id = auth.uid() and role = r) $$;
create or replace function is_staff() returns boolean language sql stable security definer as
$$ select exists (select 1 from user_roles where user_id = auth.uid() and role in ('ops','finance','admin','reviewer','service')) $$;

-- ───────────── creators ─────────────
create table creator_tiers (id uuid primary key default gen_random_uuid(), name text unique not null, royalty_bonus_bps int not null default 0, badge text);
create table creator_profiles (user_id uuid primary key references profiles, slug text unique not null, display_name text not null, bio text, aesthetic text,
  tier_id uuid references creator_tiers, payout_verified_at timestamptz, published boolean not null default false);
create table creator_agreements (id uuid primary key default gen_random_uuid(), creator_id uuid references creator_profiles, version text not null, accepted_at timestamptz not null default now(), exclusive boolean not null default false);

-- ───────────── designs ─────────────
create type validation_stage as enum ('creative_concept','estimated_spec','professionally_reviewed','cad_approved','production_approved');
create table designs (id uuid primary key default gen_random_uuid(), owner_id uuid not null references profiles, name text not null, prompt text,
  visibility text not null default 'private' check (visibility in ('private','submitted','published')),   -- private never becomes public implicitly
  lineage_parent_id uuid references designs, current_version int not null default 1, created_at timestamptz not null default now());
create table design_versions (design_id uuid references designs on delete cascade, version int not null, spec jsonb not null, note text,
  stage validation_stage not null default 'estimated_spec', created_by uuid references profiles, created_at timestamptz not null default now(), primary key (design_id, version));
create table design_assets (id uuid primary key default gen_random_uuid(), design_id uuid, version int, kind text not null, -- render | reference_upload | cad_view
  storage_path text not null, provenance text not null, foreign key (design_id, version) references design_versions);
create table cad_files (id uuid primary key default gen_random_uuid(), design_id uuid, version int, format text check (format in ('3dm','step','stl')),
  storage_path text not null, validated boolean not null default false, validated_by uuid, foreign key (design_id, version) references design_versions);
create table design_approvals (id uuid primary key default gen_random_uuid(), design_id uuid, version int, kind text not null, -- content | ip | feasibility | cad | pricing
  decision text not null, reviewer_id uuid not null references profiles, notes text, decided_at timestamptz not null default now(),
  foreign key (design_id, version) references design_versions);

-- ───────────── suppliers (never visible to customers/creators) ─────────────
create table suppliers (id uuid primary key default gen_random_uuid(), name text not null, country text, status text not null default 'candidate', -- candidate | sampled | approved | suspended
  single_unit boolean, moq text, lead_days int, integration text, created_at timestamptz not null default now());
create table supplier_users (supplier_id uuid references suppliers, user_id uuid references profiles, primary key (supplier_id, user_id));
create table supplier_capabilities (supplier_id uuid references suppliers, capability text, detail jsonb, primary key (supplier_id, capability));
create table supplier_documents (id uuid primary key default gen_random_uuid(), supplier_id uuid references suppliers, kind text, storage_path text, expires_at date);
create table price_books (id uuid primary key default gen_random_uuid(), supplier_id uuid references suppliers, currency char(3) not null, status text not null default 'supplier_declared', valid_from date, valid_until date);
create table price_book_entries (id uuid primary key default gen_random_uuid(), price_book_id uuid references price_books, item text not null, basis text not null,
  amount_minor bigint not null, formula jsonb, recorded_at timestamptz not null default now());                 -- insert-only: history is the table
create table stone_inventory (id uuid primary key default gen_random_uuid(), supplier_id uuid references suppliers, sku text not null, kind text not null, origin_class text not null check (origin_class in ('natural','laboratory-grown')),
  shape text, carat numeric(6,3), dims_mm text, colour text, clarity text, treatment text, lab text, report_number text, wholesale_minor bigint, currency char(3),
  status text not null default 'available', fetched_at timestamptz not null, unique (supplier_id, sku));
create table laboratory_reports (id uuid primary key default gen_random_uuid(), lab text not null, report_number text not null, stone_id uuid references stone_inventory, verified_at timestamptz, verification_url text, unique (lab, report_number));
create table rfqs (id uuid primary key default gen_random_uuid(), code text unique not null, sent_at timestamptz, due_at timestamptz);
create table rfq_line_items (id uuid primary key default gen_random_uuid(), rfq_id uuid references rfqs, ref text not null, spec jsonb not null);
create table supplier_quotations (id uuid primary key default gen_random_uuid(), rfq_line_id uuid references rfq_line_items, supplier_id uuid references suppliers,
  unit_1 bigint, unit_5 bigint, unit_25 bigint, unit_100 bigint, cad bigint, sample bigint, currency char(3), lead_days int, warranty_months int, submitted_at timestamptz);

-- ───────────── quotes & orders ─────────────
create table customer_quotations (id uuid primary key default gen_random_uuid(), customer_id uuid not null references profiles, design_id uuid not null, design_version int not null,
  current_version int not null default 1, foreign key (design_id, design_version) references design_versions);
create table quote_versions (quote_id uuid references customer_quotations, version int, level text not null check (level in ('estimate','confirmed')),
  price_minor bigint not null, currency char(3) not null, cost_snapshot jsonb not null,                           -- immutable; finance-only
  expires_at timestamptz, approved_by uuid, created_at timestamptz not null default now(), primary key (quote_id, version));
create table orders (id uuid primary key default gen_random_uuid(), code text unique not null, customer_id uuid not null references profiles, quote_id uuid references customer_quotations,
  creator_id uuid references creator_profiles, referred boolean not null default false, created_at timestamptz not null default now());
create type order_track as enum ('design','quote','deposit','kit','measurement','payment','production','qc','shipping','return','refund');
create table order_states (order_id uuid references orders on delete cascade, track order_track, state text not null, updated_at timestamptz not null default now(), primary key (order_id, track));
create table order_events (id bigint generated always as identity primary key, order_id uuid references orders, track order_track, from_state text, to_state text, actor uuid, note text, at timestamptz not null default now());
create table deposits (id uuid primary key default gen_random_uuid(), order_id uuid references orders, amount_minor bigint not null, currency char(3) not null, status text not null); -- a liability, not revenue
create table payments (id uuid primary key default gen_random_uuid(), order_id uuid references orders, processor text, processor_ref text unique, amount_minor bigint, currency char(3), status text, idempotency_key text unique not null);
create table measurements (order_id uuid primary key references orders, value text not null, method text not null, confirmed_at timestamptz);
create table qc_inspections (id uuid primary key default gen_random_uuid(), order_id uuid references orders, inspector_id uuid references profiles, final_weight_g numeric(8,3), dims jsonb, checklist jsonb, photos text[], passed boolean, at timestamptz not null default now());
create table shipments (id uuid primary key default gen_random_uuid(), order_id uuid references orders, carrier text, tracking text, insured_minor bigint, shipped_at timestamptz, delivered_at timestamptz);
create table jewelry_passports (serial text primary key, order_id uuid unique references orders, design_id uuid, record jsonb not null, issued_at timestamptz not null default now());
create view passport_public as select serial, record - 'internal' as record, issued_at from jewelry_passports;   -- no customer, price or supplier fields

-- ───────────── royalties ─────────────
create table royalty_rules (id uuid primary key default gen_random_uuid(), organic_bps int not null, referred_bps int not null, settlement_days int not null, effective_from date not null);
create table royalty_ledger (id bigint generated always as identity primary key, idempotency_key text unique not null, creator_id uuid not null references creator_profiles,
  type text not null check (type in ('royalty_accrued','royalty_reversed','royalty_released','payout')), amount_minor bigint not null, currency char(3) not null,
  order_id uuid references orders, rate_bps int, eligible_minor bigint, memo text, at timestamptz not null default now());

-- ───────────── platform ─────────────
create table audit_log (id bigint generated always as identity primary key, actor uuid, action text not null, entity text not null, entity_id text, diff jsonb, at timestamptz not null default now());
create table feature_flags (key text primary key, enabled boolean not null default false, payload jsonb);

-- ───────────── row level security (representative policies) ─────────────
alter table profiles enable row level security;
alter table designs enable row level security;
alter table design_versions enable row level security;
alter table orders enable row level security;
alter table order_states enable row level security;
alter table quote_versions enable row level security;
alter table royalty_ledger enable row level security;
alter table suppliers enable row level security;
alter table price_books enable row level security;
alter table price_book_entries enable row level security;
alter table stone_inventory enable row level security;
alter table supplier_quotations enable row level security;
alter table jewelry_passports enable row level security;
alter table audit_log enable row level security;

create policy own_profile on profiles for all using (id = auth.uid());
create policy design_owner on designs for all using (owner_id = auth.uid());
create policy design_public_read on designs for select using (visibility = 'published');
create policy design_staff on designs for select using (is_staff());
create policy version_read on design_versions for select using (exists (select 1 from designs d where d.id = design_id and (d.owner_id = auth.uid() or d.visibility = 'published' or is_staff())));
create policy order_customer on orders for select using (customer_id = auth.uid() or is_staff());
create policy order_state_read on order_states for select using (exists (select 1 from orders o where o.id = order_id and (o.customer_id = auth.uid() or is_staff())));
create policy quote_cost_finance_only on quote_versions for select using (has_role('finance') or has_role('ops') or has_role('admin'));   -- customers read price via a view without cost_snapshot
create policy ledger_own on royalty_ledger for select using (creator_id = auth.uid() or has_role('finance') or has_role('admin'));
create policy ledger_insert_finance on royalty_ledger for insert with check (has_role('finance') or has_role('admin'));                 -- no update/delete policy: append-only
create policy supplier_self on suppliers for select using (is_staff() or exists (select 1 from supplier_users su where su.supplier_id = id and su.user_id = auth.uid()));
create policy pricebook_supplier on price_books for all using (is_staff() or exists (select 1 from supplier_users su where su.supplier_id = price_books.supplier_id and su.user_id = auth.uid()));
create policy pricebook_entries on price_book_entries for select using (is_staff() or exists (select 1 from price_books pb join supplier_users su on su.supplier_id = pb.supplier_id where pb.id = price_book_id and su.user_id = auth.uid()));
create policy stones_supplier on stone_inventory for all using (is_staff() or exists (select 1 from supplier_users su where su.supplier_id = stone_inventory.supplier_id and su.user_id = auth.uid()));
create policy squote_supplier on supplier_quotations for all using (is_staff() or exists (select 1 from supplier_users su where su.supplier_id = supplier_quotations.supplier_id and su.user_id = auth.uid()));
create policy passport_staff on jewelry_passports for select using (is_staff() or exists (select 1 from orders o where o.id = order_id and o.customer_id = auth.uid()));
create policy audit_admin on audit_log for select using (has_role('admin'));
-- Remaining tables: enable RLS and add policies before use; default-deny until then.
