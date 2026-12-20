-- =============================================================================
-- KUKANG EV FUNDRAISING MANAGEMENT SYSTEM
-- Migration 01: Extensions, Sequences, Utility Trigger & 26 Core Tables
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- Sequences untuk kode unik transaksi (anti-bentrok & atomik)
-- -----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.seq_order_code START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_donation_code START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_payment_code START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_tx_code START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_deal_code START 1;
CREATE SEQUENCE IF NOT EXISTS public.seq_event_reg_code START 1;

-- Utility function updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- =============================================================================
-- KELOMPOK A: USER & RBAC (Tabel 1–4)
-- =============================================================================

-- 1. roles
CREATE TABLE public.roles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        TEXT NOT NULL UNIQUE
              CHECK (code ~ '^[a-z][a-z0-9_]+$'),
  name        TEXT NOT NULL UNIQUE,
  description TEXT,
  level       SMALLINT NOT NULL DEFAULT 10 CHECK (level BETWEEN 1 AND 100),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. profiles (mirror aman dari auth.users)
CREATE TABLE public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL UNIQUE,
  full_name   TEXT NOT NULL CHECK (length(trim(full_name)) >= 2),
  nim         TEXT,
  phone       TEXT,
  position    TEXT,
  avatar_url  TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. user_roles (relasi N:N user <-> role)
CREATE TABLE public.user_roles (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role_id     UUID NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  assigned_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role_id)
);

-- =============================================================================
-- KELOMPOK B: PROGRAM & EVENT (Tabel 4–7)
-- =============================================================================

-- 4. programs
CREATE TABLE public.programs (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name             TEXT NOT NULL CHECK (length(trim(name)) >= 3),
  category         TEXT NOT NULL CHECK (
                     category IN (
                       'kompetisi', 'riset', 'operasional', 'merchandise',
                       'sponsorship', 'event', 'usaha_jasa', 'umum'
                     )
                   ),
  short_summary    TEXT,
  description      TEXT NOT NULL,
  target_amount    NUMERIC(15,2) NOT NULL CHECK (target_amount >= 0),
  collected_amount NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (collected_amount >= 0),
  start_date       DATE NOT NULL,
  end_date         DATE,
  pic_id           UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  poster_path      TEXT,
  status           TEXT NOT NULL DEFAULT 'draft' CHECK (
                     status IN ('draft', 'active', 'paused', 'completed', 'cancelled')
                   ),
  is_published     BOOLEAN NOT NULL DEFAULT FALSE,
  is_featured      BOOLEAN NOT NULL DEFAULT FALSE,
  created_by       UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date IS NULL OR end_date >= start_date)
);

-- 5. program_members (penugasan anggota ke program tertentu)
CREATE TABLE public.program_members (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id  UUID NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  member_role TEXT NOT NULL DEFAULT 'anggota' CHECK (
                member_role IN ('koordinator', 'sekretaris', 'bendahara_program', 'anggota')
              ),
  joined_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (program_id, user_id)
);

-- 6. program_updates (dokumentasi & progres program)
CREATE TABLE public.program_updates (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id   UUID NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  title        TEXT NOT NULL CHECK (length(trim(title)) >= 3),
  content      TEXT NOT NULL,
  media_paths  TEXT[] NOT NULL DEFAULT '{}',
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_by   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. program_events (fundraising events)
CREATE TABLE public.program_events (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id             UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  slug                   TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title                  TEXT NOT NULL CHECK (length(trim(title)) >= 3),
  description            TEXT NOT NULL,
  location               TEXT NOT NULL,
  event_start_at         TIMESTAMPTZ NOT NULL,
  event_end_at           TIMESTAMPTZ,
  registration_open_at   TIMESTAMPTZ,
  registration_close_at  TIMESTAMPTZ,
  ticket_price           NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (ticket_price >= 0),
  capacity               INTEGER CHECK (capacity IS NULL OR capacity > 0),
  poster_path            TEXT,
  documentation_paths    TEXT[] NOT NULL DEFAULT '{}',
  status                 TEXT NOT NULL DEFAULT 'draft' CHECK (
                           status IN ('draft', 'upcoming', 'ongoing', 'completed', 'cancelled')
                         ),
  is_published           BOOLEAN NOT NULL DEFAULT FALSE,
  pic_id                 UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_by             UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (event_end_at IS NULL OR event_end_at >= event_start_at),
  CHECK (
    registration_open_at IS NULL
    OR registration_close_at IS NULL
    OR registration_close_at >= registration_open_at
  )
);

-- =============================================================================
-- KELOMPOK C: PRODUCT, INVENTARIS & USAHA JASA (Tabel 8–11)
-- =============================================================================

-- 8. products
CREATE TABLE public.products (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id          UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  slug                TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name                TEXT NOT NULL CHECK (length(trim(name)) >= 2),
  category            TEXT NOT NULL DEFAULT 'merchandise',
  description         TEXT NOT NULL,
  base_price          NUMERIC(15,2) NOT NULL CHECK (base_price >= 0),
  is_pre_order        BOOLEAN NOT NULL DEFAULT FALSE,
  po_start_at         TIMESTAMPTZ,
  po_end_at           TIMESTAMPTZ,
  po_estimated_days   INTEGER CHECK (po_estimated_days IS NULL OR po_estimated_days > 0),
  thumbnail_path      TEXT,
  gallery_paths       TEXT[] NOT NULL DEFAULT '{}',
  status              TEXT NOT NULL DEFAULT 'draft' CHECK (
                        status IN ('draft', 'active', 'out_of_stock', 'archived')
                      ),
  is_featured         BOOLEAN NOT NULL DEFAULT FALSE,
  created_by          UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    NOT is_pre_order
    OR (po_start_at IS NOT NULL AND po_end_at IS NOT NULL AND po_end_at > po_start_at)
  )
);

-- 9. product_variants (ukuran, warna, SKU, stok >= 0)
CREATE TABLE public.product_variants (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku             TEXT NOT NULL UNIQUE CHECK (length(trim(sku)) >= 2),
  variant_name    TEXT NOT NULL,
  size            TEXT,
  color           TEXT,
  price_override  NUMERIC(15,2) CHECK (price_override IS NULL OR price_override >= 0),
  stock_quantity  INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  min_stock_alert INTEGER NOT NULL DEFAULT 5 CHECK (min_stock_alert >= 0),
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. inventory_movements (riwayat pergerakan stok — append-only via trigger)
CREATE TABLE public.inventory_movements (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id     UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE RESTRICT,
  movement_type  TEXT NOT NULL CHECK (
                   movement_type IN (
                     'in_restock', 'in_return', 'out_sale',
                     'out_damaged', 'adjustment_in', 'adjustment_out'
                   )
                 ),
  quantity       INTEGER NOT NULL CHECK (quantity > 0),
  stock_before   INTEGER NOT NULL CHECK (stock_before >= 0),
  stock_after    INTEGER NOT NULL CHECK (stock_after >= 0),
  reference_type TEXT CHECK (
                   reference_type IS NULL
                   OR reference_type IN ('order', 'manual', 'return', 'production')
                 ),
  reference_id   UUID,
  notes          TEXT,
  created_by     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. services (katalog usaha dan jasa)
CREATE TABLE public.services (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id          UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  slug                TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name                TEXT NOT NULL CHECK (length(trim(name)) >= 2),
  category            TEXT NOT NULL DEFAULT 'jasa',
  description         TEXT NOT NULL,
  pricing_type        TEXT NOT NULL DEFAULT 'fixed' CHECK (
                        pricing_type IN ('fixed', 'starting_from', 'custom_quote')
                      ),
  base_price          NUMERIC(15,2) CHECK (base_price IS NULL OR base_price >= 0),
  estimated_duration  TEXT,
  thumbnail_path      TEXT,
  is_active           BOOLEAN NOT NULL DEFAULT TRUE,
  created_by          UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (pricing_type = 'custom_quote' OR base_price IS NOT NULL)
);

-- =============================================================================
-- KELOMPOK D: ORDER, EVENT REGISTRATION & PEMBAYARAN (Tabel 12–15)
-- =============================================================================

-- 12. orders (mencakup merchandise ready stock, pre-order, & permintaan jasa)
CREATE TABLE public.orders (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code         TEXT NOT NULL UNIQUE,
  order_type         TEXT NOT NULL CHECK (
                       order_type IN ('merchandise', 'pre_order', 'service')
                     ),
  program_id         UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  service_id         UUID REFERENCES public.services(id) ON DELETE RESTRICT,
  customer_name      TEXT NOT NULL CHECK (length(trim(customer_name)) >= 2),
  customer_email     TEXT NOT NULL,
  customer_phone     TEXT NOT NULL,
  shipping_address   TEXT,
  brief_file_path    TEXT,
  service_notes      TEXT,
  subtotal_amount    NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (subtotal_amount >= 0),
  discount_amount    NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
  shipping_amount    NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (shipping_amount >= 0),
  total_amount       NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  payment_status     TEXT NOT NULL DEFAULT 'unpaid' CHECK (
                       payment_status IN ('unpaid', 'pending_verification', 'partial', 'paid', 'refunded')
                     ),
  fulfillment_status TEXT NOT NULL DEFAULT 'awaiting_payment' CHECK (
                       fulfillment_status IN (
                         'awaiting_payment', 'confirmed', 'in_quote',
                         'in_production', 'ready', 'shipped', 'completed', 'cancelled'
                       )
                     ),
  stock_deducted     BOOLEAN NOT NULL DEFAULT FALSE,
  status_history     JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes              TEXT,
  handled_by         UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (order_type <> 'service' OR service_id IS NOT NULL),
  CHECK (total_amount = GREATEST(0, subtotal_amount - discount_amount + shipping_amount))
);

-- 13. order_items (snapshot harga, nama, SKU, varian saat dipesan)
CREATE TABLE public.order_items (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id               UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_variant_id     UUID REFERENCES public.product_variants(id) ON DELETE RESTRICT,
  service_id             UUID REFERENCES public.services(id) ON DELETE RESTRICT,
  item_name_snapshot     TEXT NOT NULL,
  variant_label_snapshot TEXT,
  sku_snapshot           TEXT,
  unit_price_snapshot    NUMERIC(15,2) NOT NULL CHECK (unit_price_snapshot >= 0),
  quantity               INTEGER NOT NULL CHECK (quantity > 0),
  subtotal               NUMERIC(15,2) GENERATED ALWAYS AS (unit_price_snapshot * quantity) STORED,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (num_nonnulls(product_variant_id, service_id) = 1)
);

-- 14. event_registrations
CREATE TABLE public.event_registrations (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_code   TEXT NOT NULL UNIQUE,
  event_id            UUID NOT NULL REFERENCES public.program_events(id) ON DELETE RESTRICT,
  participant_name    TEXT NOT NULL CHECK (length(trim(participant_name)) >= 2),
  participant_email   TEXT NOT NULL,
  participant_phone   TEXT NOT NULL,
  institution         TEXT,
  ticket_quantity     INTEGER NOT NULL DEFAULT 1 CHECK (ticket_quantity > 0),
  unit_price_snapshot NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (unit_price_snapshot >= 0),
  total_amount        NUMERIC(15,2) GENERATED ALWAYS AS (unit_price_snapshot * ticket_quantity) STORED,
  payment_status      TEXT NOT NULL DEFAULT 'unpaid' CHECK (
                        payment_status IN ('free', 'unpaid', 'pending_verification', 'paid', 'refunded')
                      ),
  registration_status TEXT NOT NULL DEFAULT 'pending' CHECK (
                        registration_status IN ('pending', 'confirmed', 'attended', 'cancelled')
                      ),
  notes               TEXT,
  verified_by         UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- KELOMPOK E: DONASI & SPONSORSHIP (Tabel 15–18)
-- =============================================================================

-- 15. donations
CREATE TABLE public.donations (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_code     TEXT NOT NULL UNIQUE,
  program_id        UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  donor_name        TEXT NOT NULL CHECK (length(trim(donor_name)) >= 2),
  donor_email       TEXT,
  donor_phone       TEXT,
  is_anonymous      BOOLEAN NOT NULL DEFAULT FALSE,
  amount            NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  message           TEXT,
  payment_method    TEXT,
  proof_file_path   TEXT,
  status            TEXT NOT NULL DEFAULT 'pending' CHECK (
                      status IN ('pending', 'verified', 'rejected', 'cancelled')
                    ),
  verified_by       UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at       TIMESTAMPTZ,
  rejection_reason  TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. sponsors (hanya dipublikasikan bila allow_public_display = TRUE via View)
CREATE TABLE public.sponsors (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name         TEXT NOT NULL CHECK (length(trim(company_name)) >= 2),
  industry             TEXT,
  contact_person       TEXT NOT NULL,
  contact_email        TEXT,
  contact_phone        TEXT,
  website_url          TEXT,
  address              TEXT,
  logo_path            TEXT,
  allow_public_display BOOLEAN NOT NULL DEFAULT FALSE,
  status               TEXT NOT NULL DEFAULT 'lead' CHECK (
                         status IN ('lead', 'active', 'inactive')
                       ),
  communication_log    JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes                TEXT,
  pic_id               UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. sponsorship_packages
CREATE TABLE public.sponsorship_packages (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code           TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  min_amount     NUMERIC(15,2) NOT NULL CHECK (min_amount >= 0),
  max_amount     NUMERIC(15,2) CHECK (max_amount IS NULL OR max_amount >= min_amount),
  benefits       JSONB NOT NULL DEFAULT '[]'::jsonb,
  description    TEXT,
  proposal_path  TEXT,
  quota          INTEGER CHECK (quota IS NULL OR quota > 0),
  sort_order     INTEGER NOT NULL DEFAULT 0,
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  created_by     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. sponsorship_deals (memisahkan komitmen vs pembayaran aktual)
CREATE TABLE public.sponsorship_deals (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_code        TEXT NOT NULL UNIQUE,
  sponsor_id       UUID NOT NULL REFERENCES public.sponsors(id) ON DELETE RESTRICT,
  package_id       UUID REFERENCES public.sponsorship_packages(id) ON DELETE SET NULL,
  program_id       UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  title            TEXT NOT NULL,
  committed_amount NUMERIC(15,2) NOT NULL CHECK (committed_amount > 0),
  paid_amount      NUMERIC(15,2) NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
  proposal_path    TEXT,
  mou_path         TEXT,
  deal_status      TEXT NOT NULL DEFAULT 'inquiry' CHECK (
                     deal_status IN (
                       'inquiry', 'negotiating', 'agreed', 'invoiced',
                       'partially_paid', 'paid', 'cancelled'
                     )
                   ),
  agreement_date   DATE,
  period_start     DATE,
  period_end       DATE,
  pic_id           UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  notes            TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (period_end IS NULL OR period_start IS NULL OR period_end >= period_start)
);

-- =============================================================================
-- KELOMPOK F: KEUANGAN & PEMBAYARAN (Tabel 19–22)
-- =============================================================================

-- 19. financial_accounts (rekening/kas — nomor penuh HANYA internal)
CREATE TABLE public.financial_accounts (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code                  TEXT NOT NULL UNIQUE,
  name                  TEXT NOT NULL,
  account_type          TEXT NOT NULL CHECK (account_type IN ('bank', 'ewallet', 'cash')),
  bank_name             TEXT,
  account_holder_name   TEXT,
  account_number        TEXT,
  account_number_masked TEXT,
  is_public_instruction BOOLEAN NOT NULL DEFAULT FALSE,
  is_active             BOOLEAN NOT NULL DEFAULT TRUE,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. financial_categories
CREATE TABLE public.financial_categories (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code             TEXT NOT NULL UNIQUE,
  name             TEXT NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('income', 'expense')),
  description      TEXT,
  is_system        BOOLEAN NOT NULL DEFAULT FALSE,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. payments (1 sumber FK eksplisit per baris pembayaran)
CREATE TABLE public.payments (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_code          TEXT NOT NULL UNIQUE,
  source_type           TEXT NOT NULL CHECK (
                          source_type IN ('order', 'donation', 'sponsorship_deal', 'event_registration')
                        ),
  order_id              UUID REFERENCES public.orders(id) ON DELETE RESTRICT,
  donation_id           UUID REFERENCES public.donations(id) ON DELETE RESTRICT,
  sponsorship_deal_id   UUID REFERENCES public.sponsorship_deals(id) ON DELETE RESTRICT,
  event_registration_id UUID REFERENCES public.event_registrations(id) ON DELETE RESTRICT,
  financial_account_id  UUID REFERENCES public.financial_accounts(id) ON DELETE RESTRICT,
  payment_method        TEXT NOT NULL CHECK (
                          payment_method IN ('bank_transfer', 'qris', 'ewallet', 'cash', 'other')
                        ),
  amount                NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  payer_name            TEXT,
  payment_reference     TEXT,
  proof_file_path       TEXT,
  paid_at               TIMESTAMPTZ,
  status                TEXT NOT NULL DEFAULT 'pending' CHECK (
                          status IN ('pending', 'verified', 'rejected', 'refunded', 'cancelled')
                        ),
  verified_by           UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  verified_at           TIMESTAMPTZ,
  rejection_reason      TEXT,
  notes                 TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (num_nonnulls(order_id, donation_id, sponsorship_deal_id, event_registration_id) = 1),
  CHECK (
    (source_type = 'order'              AND order_id IS NOT NULL) OR
    (source_type = 'donation'           AND donation_id IS NOT NULL) OR
    (source_type = 'sponsorship_deal'   AND sponsorship_deal_id IS NOT NULL) OR
    (source_type = 'event_registration' AND event_registration_id IS NOT NULL)
  )
);

-- 22. financial_transactions (buku kas resmi: pemasukan & pengeluaran)
CREATE TABLE public.financial_transactions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_code TEXT NOT NULL UNIQUE,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('income', 'expense')),
  source_type      TEXT NOT NULL CHECK (
                     source_type IN ('payment', 'manual_income', 'expense', 'adjustment')
                   ),
  payment_id       UUID REFERENCES public.payments(id) ON DELETE RESTRICT,
  reversal_of_id   UUID REFERENCES public.financial_transactions(id) ON DELETE RESTRICT,
  account_id       UUID NOT NULL REFERENCES public.financial_accounts(id) ON DELETE RESTRICT,
  category_id      UUID NOT NULL REFERENCES public.financial_categories(id) ON DELETE RESTRICT,
  program_id       UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  event_id         UUID REFERENCES public.program_events(id) ON DELETE SET NULL,
  amount           NUMERIC(15,2) NOT NULL CHECK (amount > 0),
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  description      TEXT NOT NULL CHECK (length(trim(description)) >= 3),
  proof_file_path  TEXT,
  status           TEXT NOT NULL DEFAULT 'draft' CHECK (
                     status IN ('draft', 'pending_approval', 'approved', 'rejected', 'voided')
                   ),
  is_public        BOOLEAN NOT NULL DEFAULT TRUE,
  created_by       UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_by      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at      TIMESTAMPTZ,
  rejection_reason TEXT,
  voided_by        UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  voided_at        TIMESTAMPTZ,
  void_reason      TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Business Rule #9: setiap pengeluaran yang diajukan/disahkan wajib punya bukti
  CHECK (
    transaction_type <> 'expense'
    OR status IN ('draft', 'rejected', 'voided')
    OR (proof_file_path IS NOT NULL AND length(trim(proof_file_path)) > 0)
  ),
  -- Konsistensi approval
  CHECK (
    status <> 'approved'
    OR (approved_by IS NOT NULL AND approved_at IS NOT NULL)
  ),
  -- Konsistensi void
  CHECK (
    status <> 'voided'
    OR (voided_by IS NOT NULL AND voided_at IS NOT NULL AND length(trim(COALESCE(void_reason, ''))) >= 5)
  ),
  -- Sumber payment hanya boleh bertipe income
  CHECK (
    source_type <> 'payment'
    OR (transaction_type = 'income' AND payment_id IS NOT NULL)
  )
);

-- =============================================================================
-- KELOMPOK G: ADMINISTRASI, ARSIP, AUDIT & KONTAK (Tabel 23–26)
-- =============================================================================

-- 23. documents (arsip digital)
CREATE TABLE public.documents (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title                    TEXT NOT NULL CHECK (length(trim(title)) >= 2),
  document_type            TEXT NOT NULL CHECK (
                             document_type IN (
                               'proposal', 'mou', 'receipt', 'report',
                               'event_doc', 'brief', 'regulation', 'other'
                             )
                           ),
  visibility               TEXT NOT NULL DEFAULT 'internal' CHECK (
                             visibility IN ('public', 'internal', 'restricted')
                           ),
  bucket_name              TEXT NOT NULL CHECK (
                             bucket_name IN (
                               'public-assets', 'merchandise-images', 'transaction-proofs',
                               'sponsorship-documents', 'private-documents'
                             )
                           ),
  file_path                TEXT NOT NULL,
  mime_type                TEXT,
  file_size_bytes          BIGINT CHECK (file_size_bytes IS NULL OR file_size_bytes >= 0),
  description              TEXT,
  period_label             TEXT,
  program_id               UUID REFERENCES public.programs(id) ON DELETE SET NULL,
  sponsor_id               UUID REFERENCES public.sponsors(id) ON DELETE SET NULL,
  sponsorship_deal_id      UUID REFERENCES public.sponsorship_deals(id) ON DELETE SET NULL,
  event_id                 UUID REFERENCES public.program_events(id) ON DELETE SET NULL,
  financial_transaction_id UUID REFERENCES public.financial_transactions(id) ON DELETE SET NULL,
  uploaded_by              UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 24. notifications
CREATE TABLE public.notifications (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  message      TEXT NOT NULL,
  type         TEXT NOT NULL DEFAULT 'info' CHECK (
                 type IN ('info', 'warning', 'success', 'action_required')
               ),
  entity_type  TEXT,
  entity_id    UUID,
  is_read      BOOLEAN NOT NULL DEFAULT FALSE,
  read_at      TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 25. audit_logs (append-only, tidak boleh UPDATE/DELETE)
CREATE TABLE public.audit_logs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action     TEXT NOT NULL CHECK (action IN ('INSERT', 'UPDATE', 'DELETE', 'VERIFY', 'APPROVE', 'VOID', 'CUSTOM')),
  table_name TEXT NOT NULL,
  record_id  UUID,
  old_data   JSONB,
  new_data   JSONB,
  metadata   JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 26. contact_messages (pesan masuk dari halaman /kontak)
CREATE TABLE public.contact_messages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name  TEXT NOT NULL CHECK (length(trim(sender_name)) >= 2),
  sender_email TEXT NOT NULL,
  sender_phone TEXT,
  subject      TEXT NOT NULL CHECK (length(trim(subject)) >= 3),
  message      TEXT NOT NULL CHECK (length(trim(message)) >= 10),
  status       TEXT NOT NULL DEFAULT 'unread' CHECK (
                 status IN ('unread', 'read', 'replied', 'archived')
               ),
  handled_by   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  handled_at   TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- Pasang trigger updated_at pada tabel yang memiliki kolom updated_at
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'roles', 'profiles', 'programs', 'program_updates', 'program_events',
    'products', 'product_variants', 'services', 'orders', 'event_registrations',
    'donations', 'sponsors', 'sponsorship_packages', 'sponsorship_deals',
    'financial_accounts', 'financial_categories', 'payments',
    'financial_transactions', 'documents', 'contact_messages'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I
       FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();',
      tbl, tbl
    );
  END LOOP;
END;
$$;