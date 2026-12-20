-- =============================================================================
-- KUKANG EV FUNDRAISING MANAGEMENT SYSTEM
-- Migration 02: Indexes, Unique Guard Anti-Duplikasi & Public/Admin Views
-- =============================================================================

-- ---- INDEXES PERFORMA & FOREIGN KEY ----
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX idx_user_roles_role_id ON public.user_roles(role_id);

CREATE INDEX idx_programs_status_pub ON public.programs(status, is_published);
CREATE INDEX idx_programs_pic ON public.programs(pic_id);
CREATE INDEX idx_program_members_user ON public.program_members(user_id);
CREATE INDEX idx_program_updates_prog ON public.program_updates(program_id, is_published);
CREATE INDEX idx_program_events_date ON public.program_events(event_start_at, status, is_published);

CREATE INDEX idx_products_status_po ON public.products(status, is_pre_order);
CREATE INDEX idx_variants_product ON public.product_variants(product_id, is_active);
CREATE INDEX idx_inventory_variant_created ON public.inventory_movements(variant_id, created_at DESC);

CREATE INDEX idx_orders_type_status ON public.orders(order_type, payment_status, fulfillment_status);
CREATE INDEX idx_orders_created ON public.orders(created_at DESC);
CREATE INDEX idx_order_items_order ON public.order_items(order_id);
CREATE INDEX idx_event_reg_event_status ON public.event_registrations(event_id, registration_status, payment_status);

CREATE INDEX idx_donations_program_status ON public.donations(program_id, status);
CREATE INDEX idx_donations_created ON public.donations(created_at DESC);

CREATE INDEX idx_sponsors_public ON public.sponsors(status, allow_public_display);
CREATE INDEX idx_deals_sponsor_status ON public.sponsorship_deals(sponsor_id, deal_status);
CREATE INDEX idx_deals_program ON public.sponsorship_deals(program_id);

CREATE INDEX idx_payments_status_created ON public.payments(status, created_at DESC);
CREATE INDEX idx_payments_order ON public.payments(order_id) WHERE order_id IS NOT NULL;
CREATE INDEX idx_payments_donation ON public.payments(donation_id) WHERE donation_id IS NOT NULL;
CREATE INDEX idx_payments_deal ON public.payments(sponsorship_deal_id) WHERE sponsorship_deal_id IS NOT NULL;
CREATE INDEX idx_payments_event_reg ON public.payments(event_registration_id) WHERE event_registration_id IS NOT NULL;

-- GUARD UTAMA ANTI-DUPLIKASI PEMASUKAN:
-- Satu baris pembayaran hanya boleh menghasilkan MAKSIMAL 1 baris pemasukan di buku kas.
CREATE UNIQUE INDEX uq_fin_tx_single_payment_income
  ON public.financial_transactions(payment_id)
  WHERE payment_id IS NOT NULL AND transaction_type = 'income';

CREATE INDEX idx_fin_tx_date_type_status ON public.financial_transactions(transaction_date DESC, transaction_type, status);
CREATE INDEX idx_fin_tx_program ON public.financial_transactions(program_id) WHERE program_id IS NOT NULL;
CREATE INDEX idx_fin_tx_category ON public.financial_transactions(category_id);
CREATE INDEX idx_fin_tx_account ON public.financial_transactions(account_id);
CREATE INDEX idx_fin_tx_pending_approval ON public.financial_transactions(status, created_at DESC)
  WHERE status = 'pending_approval';

CREATE INDEX idx_documents_visibility_type ON public.documents(visibility, document_type);
CREATE INDEX idx_notifications_recipient_unread ON public.notifications(recipient_id, is_read, created_at DESC);
CREATE INDEX idx_audit_logs_table_record ON public.audit_logs(table_name, record_id, created_at DESC);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);
CREATE INDEX idx_contact_messages_status ON public.contact_messages(status, created_at DESC);

-- =============================================================================
-- PUBLIC VIEWS (Tanpa security_invoker agar anon hanya membaca agregat aman
-- tanpa membuka SELECT langsung ke tabel sensitif / PII)
-- =============================================================================

-- Ringkasan Transparansi Publik (/ & /transparansi)
CREATE OR REPLACE VIEW public.v_public_transparency_summary AS
SELECT
  COALESCE(SUM(CASE WHEN transaction_type = 'income' THEN amount ELSE 0 END), 0)::NUMERIC(15,2)  AS total_income,
  COALESCE(SUM(CASE WHEN transaction_type = 'expense' THEN amount ELSE 0 END), 0)::NUMERIC(15,2) AS total_expense,
  COALESCE(
    SUM(CASE WHEN transaction_type = 'income' THEN amount ELSE -amount END),
    0
  )::NUMERIC(15,2)                                                                                AS current_balance,
  COUNT(*)::BIGINT                                                                                AS published_transaction_count,
  MAX(transaction_date)                                                                           AS last_transaction_date
FROM public.financial_transactions
WHERE status = 'approved'
  AND is_public = TRUE;

-- Grafik Pemasukan & Pengeluaran Bulanan Publik
CREATE OR REPLACE VIEW public.v_public_monthly_cashflow AS
SELECT
  date_trunc('month', transaction_date)::DATE                                                     AS month_start,
  COALESCE(SUM(CASE WHEN transaction_type = 'income' THEN amount ELSE 0 END), 0)::NUMERIC(15,2)  AS total_income,
  COALESCE(SUM(CASE WHEN transaction_type = 'expense' THEN amount ELSE 0 END), 0)::NUMERIC(15,2) AS total_expense
FROM public.financial_transactions
WHERE status = 'approved'
  AND is_public = TRUE
GROUP BY 1
ORDER BY 1 ASC;

-- Rekap Pemasukan & Pengeluaran Publik per Kategori
CREATE OR REPLACE VIEW public.v_public_category_breakdown AS
SELECT
  fc.code,
  fc.name                               AS category_name,
  fc.transaction_type,
  COALESCE(SUM(ft.amount), 0)::NUMERIC(15,2) AS total_amount,
  COUNT(ft.id)::BIGINT                  AS transaction_count
FROM public.financial_categories fc
LEFT JOIN public.financial_transactions ft
  ON ft.category_id = fc.id
 AND ft.status = 'approved'
 AND ft.is_public = TRUE
WHERE fc.is_active = TRUE
GROUP BY fc.id, fc.code, fc.name, fc.transaction_type
ORDER BY fc.transaction_type, fc.name;

-- Rekap Publik per Program
CREATE OR REPLACE VIEW public.v_public_program_transparency AS
SELECT
  p.id,
  p.slug,
  p.name,
  p.category,
  p.status,
  p.target_amount,
  p.collected_amount,
  CASE
    WHEN p.target_amount > 0
      THEN ROUND((p.collected_amount / p.target_amount) * 100, 2)
    ELSE 0
  END::NUMERIC(7,2) AS achievement_percent,
  COALESCE(SUM(CASE WHEN ft.transaction_type = 'expense' THEN ft.amount ELSE 0 END), 0)::NUMERIC(15,2) AS total_expense,
  p.start_date,
  p.end_date
FROM public.programs p
LEFT JOIN public.financial_transactions ft
  ON ft.program_id = p.id
 AND ft.status = 'approved'
 AND ft.is_public = TRUE
WHERE p.is_published = TRUE
GROUP BY p.id;

-- Daftar Mitra Publik (tanpa contact_person, email, telepon)
CREATE OR REPLACE VIEW public.v_public_sponsors AS
SELECT
  id,
  company_name,
  industry,
  website_url,
  logo_path
FROM public.sponsors
WHERE status = 'active'
  AND allow_public_display = TRUE
ORDER BY company_name ASC;

-- Daftar Donasi Terverifikasi Publik (identitas anonim disembunyikan, tanpa email/telepon)
CREATE OR REPLACE VIEW public.v_public_recent_donations AS
SELECT
  d.id,
  d.program_id,
  p.name AS program_name,
  CASE
    WHEN d.is_anonymous THEN 'Donatur Anonim'
    ELSE d.donor_name
  END AS display_name,
  d.is_anonymous,
  d.amount,
  d.message,
  d.verified_at
FROM public.donations d
LEFT JOIN public.programs p ON p.id = d.program_id
WHERE d.status = 'verified'
ORDER BY d.verified_at DESC;

-- Instruksi Pembayaran Publik (hanya nomor rekening termasking, bukan nomor penuh)
CREATE OR REPLACE VIEW public.v_public_payment_instructions AS
SELECT
  id,
  code,
  name,
  account_type,
  bank_name,
  account_holder_name,
  account_number_masked
FROM public.financial_accounts
WHERE is_active = TRUE
  AND is_public_instruction = TRUE
ORDER BY name ASC;

-- Beri hak baca HANYA ke view publik (bukan tabel dasarnya)
GRANT SELECT ON
  public.v_public_transparency_summary,
  public.v_public_monthly_cashflow,
  public.v_public_category_breakdown,
  public.v_public_program_transparency,
  public.v_public_sponsors,
  public.v_public_recent_donations,
  public.v_public_payment_instructions
TO anon, authenticated;

-- =============================================================================
-- ADMIN VIEW (WITH security_invoker = true agar RLS tetap berlaku penuh!)
-- =============================================================================

CREATE OR REPLACE VIEW public.v_admin_dashboard_kpi
WITH (security_invoker = true) AS
SELECT
  (SELECT COALESCE(SUM(amount), 0) FROM public.financial_transactions
    WHERE transaction_type = 'income' AND status = 'approved')::NUMERIC(15,2)   AS total_income,
  (SELECT COALESCE(SUM(amount), 0) FROM public.financial_transactions
    WHERE transaction_type = 'expense' AND status = 'approved')::NUMERIC(15,2)  AS total_expense,
  (SELECT COALESCE(SUM(CASE WHEN transaction_type = 'income' THEN amount ELSE -amount END), 0)
    FROM public.financial_transactions WHERE status = 'approved')::NUMERIC(15,2) AS cash_balance,
  (SELECT COUNT(*) FROM public.financial_transactions
    WHERE status = 'approved')::BIGINT                                           AS approved_transactions_count,
  (SELECT COUNT(*) FROM public.programs
    WHERE status = 'active')::BIGINT                                             AS active_programs_count,
  (SELECT COALESCE(SUM(amount), 0) FROM public.donations
    WHERE status = 'verified')::NUMERIC(15,2)                                    AS total_verified_donations,
  (SELECT COALESCE(SUM(paid_amount), 0) FROM public.sponsorship_deals
    WHERE deal_status <> 'cancelled')::NUMERIC(15,2)                             AS total_sponsorship_paid,
  (SELECT COALESCE(SUM(committed_amount), 0) FROM public.sponsorship_deals
    WHERE deal_status NOT IN ('inquiry', 'cancelled'))::NUMERIC(15,2)            AS total_sponsorship_committed,
  (SELECT COALESCE(SUM(total_amount), 0) FROM public.orders
    WHERE order_type IN ('merchandise', 'pre_order')
      AND payment_status = 'paid')::NUMERIC(15,2)                                AS total_merchandise_sales,
  (SELECT COUNT(*) FROM public.payments
    WHERE status = 'pending')::BIGINT                                            AS pending_payments_count,
  (SELECT COUNT(*) FROM public.financial_transactions
    WHERE transaction_type = 'expense'
      AND status = 'pending_approval')::BIGINT                                   AS pending_expenses_count;

GRANT SELECT ON public.v_admin_dashboard_kpi TO authenticated;