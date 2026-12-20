-- =============================================================================
-- KUKANG EV FUNDRAISING MANAGEMENT SYSTEM
-- Migration 03: RBAC Helpers, Code Generators, Atomic Payment Verification,
-- Expense Approval, Stock Guard, Ledger Immutability & Audit Trail
-- =============================================================================

-- =============================================================================
-- 1. RBAC HELPER FUNCTIONS (SECURITY DEFINER untuk mencegah rekursi RLS)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.has_role(p_role_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN FALSE
    ELSE EXISTS (
      SELECT 1
      FROM public.user_roles ur
      JOIN public.roles r ON r.id = ur.role_id
      JOIN public.profiles p ON p.id = ur.user_id
      WHERE ur.user_id = auth.uid()
        AND p.is_active = TRUE
        AND r.code = p_role_code
    )
  END;
$$;

CREATE OR REPLACE FUNCTION public.has_any_role(p_role_codes TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN FALSE
    ELSE EXISTS (
      SELECT 1
      FROM public.user_roles ur
      JOIN public.roles r ON r.id = ur.role_id
      JOIN public.profiles p ON p.id = ur.user_id
      WHERE ur.user_id = auth.uid()
        AND p.is_active = TRUE
        AND r.code = ANY(p_role_codes)
    )
  END;
$$;

CREATE OR REPLACE FUNCTION public.is_internal_user()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising',
    'koordinator_program', 'pic_penjualan', 'pic_sponsorship', 'anggota'
  ]);
$$;

CREATE OR REPLACE FUNCTION public.is_program_member(p_program_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL OR p_program_id IS NULL THEN FALSE
    ELSE EXISTS (
      SELECT 1
      FROM public.program_members pm
      JOIN public.profiles p ON p.id = pm.user_id
      WHERE pm.program_id = p_program_id
        AND pm.user_id = auth.uid()
        AND p.is_active = TRUE
    )
    OR EXISTS (
      SELECT 1
      FROM public.programs pr
      WHERE pr.id = p_program_id
        AND pr.pic_id = auth.uid()
    )
  END;
$$;

REVOKE ALL ON FUNCTION public.has_role(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_any_role(TEXT[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_internal_user() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_program_member(UUID) FROM PUBLIC;

-- Policy RLS pada tabel publik turut mengevaluasi helper; fungsi sudah
-- mengembalikan FALSE bila auth.uid() IS NULL.
GRANT EXECUTE ON FUNCTION public.has_role(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_any_role(TEXT[]) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_internal_user() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_program_member(UUID) TO anon, authenticated;

-- =============================================================================
-- 2. GENERATOR KODE TRANSAKSI UNIK (tanpa dynamic SQL)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.generate_doc_code(p_prefix TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
  v_seq_val BIGINT;
BEGIN
  CASE p_prefix
    WHEN 'ORD' THEN v_seq_val := nextval('public.seq_order_code');
    WHEN 'DON' THEN v_seq_val := nextval('public.seq_donation_code');
    WHEN 'PAY' THEN v_seq_val := nextval('public.seq_payment_code');
    WHEN 'TRX' THEN v_seq_val := nextval('public.seq_tx_code');
    WHEN 'SPR' THEN v_seq_val := nextval('public.seq_deal_code');
    WHEN 'EVT' THEN v_seq_val := nextval('public.seq_event_reg_code');
    ELSE
      RAISE EXCEPTION 'Prefix kode dokumen tidak dikenal: %', p_prefix;
  END CASE;

  RETURN format('%s-%s-%s', p_prefix, to_char(NOW(), 'YYYYMM'), lpad(v_seq_val::TEXT, 5, '0'));
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_assign_doc_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  CASE TG_TABLE_NAME
    WHEN 'orders' THEN
      IF NEW.order_code IS NULL OR trim(NEW.order_code) = '' THEN
        NEW.order_code := public.generate_doc_code('ORD');
      END IF;
    WHEN 'donations' THEN
      IF NEW.donation_code IS NULL OR trim(NEW.donation_code) = '' THEN
        NEW.donation_code := public.generate_doc_code('DON');
      END IF;
    WHEN 'payments' THEN
      IF NEW.payment_code IS NULL OR trim(NEW.payment_code) = '' THEN
        NEW.payment_code := public.generate_doc_code('PAY');
      END IF;
    WHEN 'financial_transactions' THEN
      IF NEW.transaction_code IS NULL OR trim(NEW.transaction_code) = '' THEN
        NEW.transaction_code := public.generate_doc_code('TRX');
      END IF;
    WHEN 'sponsorship_deals' THEN
      IF NEW.deal_code IS NULL OR trim(NEW.deal_code) = '' THEN
        NEW.deal_code := public.generate_doc_code('SPR');
      END IF;
    WHEN 'event_registrations' THEN
      IF NEW.registration_code IS NULL OR trim(NEW.registration_code) = '' THEN
        NEW.registration_code := public.generate_doc_code('EVT');
      END IF;
  END CASE;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_orders_code BEFORE INSERT ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.trg_assign_doc_code();
CREATE TRIGGER trg_donations_code BEFORE INSERT ON public.donations
  FOR EACH ROW EXECUTE FUNCTION public.trg_assign_doc_code();
CREATE TRIGGER trg_payments_code BEFORE INSERT ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.trg_assign_doc_code();
CREATE TRIGGER trg_fin_tx_code BEFORE INSERT ON public.financial_transactions
  FOR EACH ROW EXECUTE FUNCTION public.trg_assign_doc_code();
CREATE TRIGGER trg_deals_code BEFORE INSERT ON public.sponsorship_deals
  FOR EACH ROW EXECUTE FUNCTION public.trg_assign_doc_code();
CREATE TRIGGER trg_event_reg_code BEFORE INSERT ON public.event_registrations
  FOR EACH ROW EXECUTE FUNCTION public.trg_assign_doc_code();

-- =============================================================================
-- 3. AUTO-CREATE PROFILE SAAT ADMIN MEMBUAT USER DI SUPABASE AUTH
-- =============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(
      NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
      split_part(COALESCE(NEW.email, 'pengurus'), '@', 1)
    )
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- =============================================================================
-- 4. SYNC REALISASI PROGRAM DARI TRANSAKSI PEMASUKAN APPROVED
-- =============================================================================

CREATE OR REPLACE FUNCTION public.recalculate_program_collected(p_program_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF p_program_id IS NULL THEN
    RETURN;
  END IF;

  UPDATE public.programs
  SET collected_amount = COALESCE((
    SELECT SUM(ft.amount)
    FROM public.financial_transactions ft
    WHERE ft.program_id = p_program_id
      AND ft.transaction_type = 'income'
      AND ft.status = 'approved'
  ), 0)
  WHERE id = p_program_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_sync_program_collected()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM public.recalculate_program_collected(NEW.program_id);
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.program_id IS DISTINCT FROM NEW.program_id
       OR OLD.amount IS DISTINCT FROM NEW.amount
       OR OLD.status IS DISTINCT FROM NEW.status
       OR OLD.transaction_type IS DISTINCT FROM NEW.transaction_type THEN
      PERFORM public.recalculate_program_collected(OLD.program_id);
      PERFORM public.recalculate_program_collected(NEW.program_id);
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    PERFORM public.recalculate_program_collected(OLD.program_id);
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_fin_tx_sync_program
  AFTER INSERT OR UPDATE OR DELETE ON public.financial_transactions
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_program_collected();

-- =============================================================================
-- 5. PROTEKSI IMMUTABILITY BUKU KAS (approved tidak boleh dihapus / diubah nominal)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.trg_protect_finalized_transactions()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status IN ('approved', 'voided') THEN
      RAISE EXCEPTION 'Transaksi berstatus % tidak dapat dihapus permanen. Gunakan transaksi penyesuaian atau void.', OLD.status;
    END IF;
    RETURN OLD;
  END IF;

  -- TG_OP = UPDATE
  IF OLD.status = 'voided' THEN
    RAISE EXCEPTION 'Transaksi yang sudah di-void bersifat final dan tidak dapat diubah kembali.';
  END IF;

  IF OLD.status = 'approved' THEN
    IF NEW.amount IS DISTINCT FROM OLD.amount
       OR NEW.transaction_type IS DISTINCT FROM OLD.transaction_type
       OR NEW.source_type IS DISTINCT FROM OLD.source_type
       OR NEW.payment_id IS DISTINCT FROM OLD.payment_id
       OR NEW.account_id IS DISTINCT FROM OLD.account_id
       OR NEW.category_id IS DISTINCT FROM OLD.category_id
       OR NEW.transaction_date IS DISTINCT FROM OLD.transaction_date
       OR NEW.program_id IS DISTINCT FROM OLD.program_id
       OR NEW.event_id IS DISTINCT FROM OLD.event_id THEN
      RAISE EXCEPTION 'Rincian finansial transaksi yang sudah disahkan (approved) tidak dapat diubah.';
    END IF;

    IF NEW.status NOT IN ('approved', 'voided') THEN
      RAISE EXCEPTION 'Transaksi approved hanya dapat diubah statusnya menjadi voided.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_fin_tx_immutability
  BEFORE UPDATE OR DELETE ON public.financial_transactions
  FOR EACH ROW EXECUTE FUNCTION public.trg_protect_finalized_transactions();

-- =============================================================================
-- 6. PROTEKSI APPEND-ONLY UNTUK inventory_movements & audit_logs
-- =============================================================================

CREATE OR REPLACE FUNCTION public.trg_block_modification()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  RAISE EXCEPTION 'Tabel % bersifat append-only dan tidak mengizinkan operasi %.', TG_TABLE_NAME, TG_OP;
END;
$$;

CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.trg_block_modification();

CREATE TRIGGER trg_inventory_movements_immutable
  BEFORE UPDATE OR DELETE ON public.inventory_movements
  FOR EACH ROW EXECUTE FUNCTION public.trg_block_modification();

-- =============================================================================
-- 7. FUNGSI ATOMIK: PENYESUAIAN STOK (menjamin stok tidak pernah negatif)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.adjust_variant_stock(
  p_variant_id     UUID,
  p_movement_type  TEXT,
  p_quantity       INTEGER,
  p_reference_type TEXT DEFAULT 'manual',
  p_reference_id   UUID DEFAULT NULL,
  p_notes          TEXT DEFAULT NULL
)
RETURNS public.inventory_movements
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_variant  public.product_variants;
  v_new_qty  INTEGER;
  v_movement public.inventory_movements;
BEGIN
  IF NOT public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']) THEN
    RAISE EXCEPTION 'Akses ditolak: Anda tidak memiliki izin mengubah stok.';
  END IF;

  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RAISE EXCEPTION 'Jumlah pergerakan stok harus lebih besar dari 0.';
  END IF;

  SELECT * INTO v_variant
  FROM public.product_variants
  WHERE id = p_variant_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Varian produk tidak ditemukan.';
  END IF;

  IF p_movement_type IN ('in_restock', 'in_return', 'adjustment_in') THEN
    v_new_qty := v_variant.stock_quantity + p_quantity;
  ELSIF p_movement_type IN ('out_sale', 'out_damaged', 'adjustment_out') THEN
    IF v_variant.stock_quantity < p_quantity THEN
      RAISE EXCEPTION 'Stok SKU % tidak mencukupi (tersedia: %, diminta: %).',
        v_variant.sku, v_variant.stock_quantity, p_quantity;
    END IF;
    v_new_qty := v_variant.stock_quantity - p_quantity;
  ELSE
    RAISE EXCEPTION 'Tipe pergerakan stok tidak valid: %', p_movement_type;
  END IF;

  UPDATE public.product_variants
  SET stock_quantity = v_new_qty
  WHERE id = p_variant_id;

  INSERT INTO public.inventory_movements (
    variant_id, movement_type, quantity, stock_before, stock_after,
    reference_type, reference_id, notes, created_by
  )
  VALUES (
    p_variant_id, p_movement_type, p_quantity, v_variant.stock_quantity, v_new_qty,
    p_reference_type, p_reference_id, p_notes, auth.uid()
  )
  RETURNING * INTO v_movement;

  RETURN v_movement;
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_variant_stock(UUID, TEXT, INTEGER, TEXT, UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.adjust_variant_stock(UUID, TEXT, INTEGER, TEXT, UUID, TEXT) TO authenticated;

-- =============================================================================
-- 8. FUNGSI ATOMIK UTAMA: VERIFIKASI PEMBAYARAN & POSTING BUKU KAS (1x saja!)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.verify_payment_atomic(
  p_payment_id           UUID,
  p_financial_account_id UUID DEFAULT NULL,
  p_category_id          UUID DEFAULT NULL,
  p_notes                TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_actor_id      UUID := auth.uid();
  v_payment       public.payments;
  v_account_id    UUID;
  v_category_id   UUID;
  v_cat_code      TEXT;
  v_program_id    UUID := NULL;
  v_event_id      UUID := NULL;
  v_description   TEXT;
  v_tx            public.financial_transactions;
  v_order         public.orders;
  v_donation      public.donations;
  v_deal          public.sponsorship_deals;
  v_reg           public.event_registrations;
  v_event         public.program_events;
  v_item          RECORD;
  v_variant       public.product_variants;
  v_total_paid    NUMERIC(15,2);
  v_confirmed_qty INTEGER;
BEGIN
  -- 1. Otorisasi RBAC ketat
  IF NOT public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara']) THEN
    RAISE EXCEPTION 'Akses ditolak: hanya Super Admin, Ketua Divisi, atau Bendahara yang dapat memverifikasi pembayaran.';
  END IF;

  -- 2. Lock baris payment (cegah concurrent double-verify)
  SELECT * INTO v_payment
  FROM public.payments
  WHERE id = p_payment_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Data pembayaran tidak ditemukan.';
  END IF;

  -- 3. Guard idempotensi & anti-duplikasi
  IF v_payment.status = 'verified' THEN
    RAISE EXCEPTION 'Pembayaran % sudah diverifikasi sebelumnya dan tidak dapat diproses ulang.', v_payment.payment_code;
  END IF;

  IF v_payment.status <> 'pending' THEN
    RAISE EXCEPTION 'Hanya pembayaran berstatus pending yang dapat diverifikasi (status saat ini: %).', v_payment.status;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.financial_transactions
    WHERE payment_id = v_payment.id AND transaction_type = 'income'
  ) THEN
    RAISE EXCEPTION 'Duplikasi terdeteksi: pembayaran % sudah tercatat di buku kas.', v_payment.payment_code;
  END IF;

  -- 4. Validasi rekening tujuan
  v_account_id := COALESCE(p_financial_account_id, v_payment.financial_account_id);
  IF v_account_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.financial_accounts WHERE id = v_account_id AND is_active = TRUE
  ) THEN
    RAISE EXCEPTION 'Rekening/kas penerima wajib dipilih dan berstatus aktif.';
  END IF;

  -- 5. Tandai pembayaran verified terlebih dahulu dalam transaksi atomik yang sama
  UPDATE public.payments
  SET status = 'verified',
      financial_account_id = v_account_id,
      verified_by = v_actor_id,
      verified_at = NOW(),
      notes = COALESCE(NULLIF(trim(p_notes), ''), notes)
  WHERE id = v_payment.id;

  -- 6. Proses sumber transaksi sesuai source_type
  CASE v_payment.source_type
    WHEN 'order' THEN
      SELECT * INTO v_order
      FROM public.orders
      WHERE id = v_payment.order_id
      FOR UPDATE;

      IF NOT FOUND OR v_order.fulfillment_status = 'cancelled' THEN
        RAISE EXCEPTION 'Pesanan tidak ditemukan atau sudah dibatalkan.';
      END IF;

      v_program_id := v_order.program_id;

      SELECT COALESCE(SUM(amount), 0) INTO v_total_paid
      FROM public.payments
      WHERE order_id = v_order.id AND status = 'verified';

      -- Potong stok secara atomik hanya untuk ready stock & hanya 1x
      IF v_order.order_type = 'merchandise' AND NOT v_order.stock_deducted THEN
        FOR v_item IN
          SELECT oi.product_variant_id, oi.quantity
          FROM public.order_items oi
          WHERE oi.order_id = v_order.id
            AND oi.product_variant_id IS NOT NULL
          ORDER BY oi.product_variant_id -- urutan tetap cegah deadlock
        LOOP
          SELECT * INTO v_variant
          FROM public.product_variants
          WHERE id = v_item.product_variant_id
          FOR UPDATE;

          IF v_variant.stock_quantity < v_item.quantity THEN
            RAISE EXCEPTION 'Stok SKU % tidak cukup untuk memverifikasi pesanan % (tersedia: %, butuh: %).',
              v_variant.sku, v_order.order_code, v_variant.stock_quantity, v_item.quantity;
          END IF;

          UPDATE public.product_variants
          SET stock_quantity = stock_quantity - v_item.quantity
          WHERE id = v_variant.id;

          INSERT INTO public.inventory_movements (
            variant_id, movement_type, quantity, stock_before, stock_after,
            reference_type, reference_id, notes, created_by
          ) VALUES (
            v_variant.id, 'out_sale', v_item.quantity,
            v_variant.stock_quantity, v_variant.stock_quantity - v_item.quantity,
            'order', v_order.id, format('Penjualan pesanan %s', v_order.order_code), v_actor_id
          );
        END LOOP;

        UPDATE public.orders SET stock_deducted = TRUE WHERE id = v_order.id;
      END IF;

      UPDATE public.orders
      SET payment_status = CASE WHEN v_total_paid >= v_order.total_amount THEN 'paid' ELSE 'partial' END,
          fulfillment_status = CASE
            WHEN fulfillment_status = 'awaiting_payment' AND v_total_paid >= v_order.total_amount THEN 'confirmed'
            ELSE fulfillment_status
          END,
          status_history = status_history || jsonb_build_object(
            'status', CASE WHEN v_total_paid >= v_order.total_amount THEN 'paid' ELSE 'partial' END,
            'payment_code', v_payment.payment_code,
            'amount', v_payment.amount,
            'at', NOW(),
            'by', v_actor_id
          )
      WHERE id = v_order.id;

      v_cat_code := CASE v_order.order_type
        WHEN 'merchandise' THEN 'INC_MERCH'
        WHEN 'pre_order'   THEN 'INC_PREORDER'
        WHEN 'service'     THEN 'INC_SERVICE'
      END;
      v_description := format('Pembayaran %s (%s) — %s', v_order.order_code, v_order.order_type, v_payment.payment_code);

    WHEN 'donation' THEN
      SELECT * INTO v_donation
      FROM public.donations
      WHERE id = v_payment.donation_id
      FOR UPDATE;

      IF NOT FOUND OR v_donation.status = 'cancelled' THEN
        RAISE EXCEPTION 'Data donasi tidak ditemukan atau dibatalkan.';
      END IF;

      IF v_payment.amount <> v_donation.amount THEN
        RAISE EXCEPTION 'Nominal pembayaran (%) tidak sesuai dengan nominal donasi (%).',
          v_payment.amount, v_donation.amount;
      END IF;

      v_program_id := v_donation.program_id;

      UPDATE public.donations
      SET status = 'verified',
          verified_by = v_actor_id,
          verified_at = NOW()
      WHERE id = v_donation.id;

      v_cat_code := 'INC_DONATION';
      v_description := format('Donasi %s (%s)', v_donation.donation_code, v_payment.payment_code);

    WHEN 'sponsorship_deal' THEN
      SELECT * INTO v_deal
      FROM public.sponsorship_deals
      WHERE id = v_payment.sponsorship_deal_id
      FOR UPDATE;

      IF NOT FOUND OR v_deal.deal_status = 'cancelled' THEN
        RAISE EXCEPTION 'Kesepakatan sponsorship tidak ditemukan atau dibatalkan.';
      END IF;

      v_program_id := v_deal.program_id;

      -- Rekalkulasi pembayaran aktual (committed_amount TIDAK disentuh!)
      SELECT COALESCE(SUM(amount), 0) INTO v_total_paid
      FROM public.payments
      WHERE sponsorship_deal_id = v_deal.id AND status = 'verified';

      UPDATE public.sponsorship_deals
      SET paid_amount = v_total_paid,
          deal_status = CASE
            WHEN v_total_paid >= v_deal.committed_amount THEN 'paid'
            ELSE 'partially_paid'
          END
      WHERE id = v_deal.id;

      v_cat_code := 'INC_SPONSOR';
      v_description := format('Pembayaran sponsorship %s (%s)', v_deal.deal_code, v_payment.payment_code);

    WHEN 'event_registration' THEN
      SELECT * INTO v_reg
      FROM public.event_registrations
      WHERE id = v_payment.event_registration_id
      FOR UPDATE;

      IF NOT FOUND OR v_reg.registration_status = 'cancelled' THEN
        RAISE EXCEPTION 'Pendaftaran event tidak ditemukan atau dibatalkan.';
      END IF;

      SELECT * INTO v_event
      FROM public.program_events
      WHERE id = v_reg.event_id
      FOR UPDATE;

      IF v_event.capacity IS NOT NULL THEN
        SELECT COALESCE(SUM(ticket_quantity), 0) INTO v_confirmed_qty
        FROM public.event_registrations
        WHERE event_id = v_event.id
          AND registration_status IN ('confirmed', 'attended');

        IF (v_confirmed_qty + v_reg.ticket_quantity) > v_event.capacity THEN
          RAISE EXCEPTION 'Kapasitas event % sudah penuh.', v_event.title;
        END IF;
      END IF;

      v_program_id := v_event.program_id;
      v_event_id := v_event.id;

      UPDATE public.event_registrations
      SET payment_status = 'paid',
          registration_status = 'confirmed',
          verified_by = v_actor_id
      WHERE id = v_reg.id;

      v_cat_code := 'INC_EVENT';
      v_description := format('Tiket event %s (%s)', v_reg.registration_code, v_payment.payment_code);
  END CASE;

  -- 7. Tentukan kategori pemasukan
  v_category_id := p_category_id;
  IF v_category_id IS NULL THEN
    SELECT id INTO v_category_id
    FROM public.financial_categories
    WHERE code = v_cat_code AND transaction_type = 'income' AND is_active = TRUE;
  ELSE
    IF NOT EXISTS (
      SELECT 1 FROM public.financial_categories
      WHERE id = v_category_id AND transaction_type = 'income' AND is_active = TRUE
    ) THEN
      RAISE EXCEPTION 'Kategori keuangan tidak valid atau bukan kategori pemasukan.';
    END IF;
  END IF;

  IF v_category_id IS NULL THEN
    RAISE EXCEPTION 'Kategori sistem % belum tersedia. Jalankan seed.sql terlebih dahulu.', v_cat_code;
  END IF;

  -- 8. Catat tepat SATU baris pemasukan di buku kas (dilindungi UNIQUE index)
  INSERT INTO public.financial_transactions (
    transaction_type, source_type, payment_id, account_id, category_id,
    program_id, event_id, amount, transaction_date, description,
    proof_file_path, status, is_public, created_by, approved_by, approved_at
  ) VALUES (
    'income', 'payment', v_payment.id, v_account_id, v_category_id,
    v_program_id, v_event_id, v_payment.amount, CURRENT_DATE, v_description,
    v_payment.proof_file_path, 'approved', TRUE, v_actor_id, v_actor_id, NOW()
  )
  RETURNING * INTO v_tx;

  RETURN jsonb_build_object(
    'success', TRUE,
    'payment_id', v_payment.id,
    'payment_code', v_payment.payment_code,
    'transaction_id', v_tx.id,
    'transaction_code', v_tx.transaction_code,
    'amount', v_tx.amount
  );
END;
$$;

REVOKE ALL ON FUNCTION public.verify_payment_atomic(UUID, UUID, UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_payment_atomic(UUID, UUID, UUID, TEXT) TO authenticated;

-- =============================================================================
-- 9. FUNGSI ATOMIK: TOLAK PEMBAYARAN (pending -> rejected)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.reject_payment_atomic(
  p_payment_id UUID,
  p_reason     TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_payment public.payments;
BEGIN
  IF NOT public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara']) THEN
    RAISE EXCEPTION 'Akses ditolak: tidak memiliki wewenang menolak pembayaran.';
  END IF;

  IF p_reason IS NULL OR length(trim(p_reason)) < 5 THEN
    RAISE EXCEPTION 'Alasan penolakan minimal 5 karakter.';
  END IF;

  SELECT * INTO v_payment FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Data pembayaran tidak ditemukan.';
  END IF;

  IF v_payment.status <> 'pending' THEN
    RAISE EXCEPTION 'Hanya pembayaran pending yang dapat ditolak.';
  END IF;

  UPDATE public.payments
  SET status = 'rejected',
      rejection_reason = trim(p_reason),
      verified_by = auth.uid(),
      verified_at = NOW()
  WHERE id = v_payment.id;

  IF v_payment.source_type = 'donation' THEN
    UPDATE public.donations
    SET status = 'rejected', rejection_reason = trim(p_reason), verified_by = auth.uid(), verified_at = NOW()
    WHERE id = v_payment.donation_id;
  ELSIF v_payment.source_type = 'order' THEN
    UPDATE public.orders
    SET payment_status = 'unpaid'
    WHERE id = v_payment.order_id AND payment_status = 'pending_verification';
  ELSIF v_payment.source_type = 'event_registration' THEN
    UPDATE public.event_registrations
    SET payment_status = 'unpaid'
    WHERE id = v_payment.event_registration_id AND payment_status = 'pending_verification';
  END IF;

  RETURN jsonb_build_object('success', TRUE, 'payment_id', v_payment.id, 'status', 'rejected');
END;
$$;

REVOKE ALL ON FUNCTION public.reject_payment_atomic(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reject_payment_atomic(UUID, TEXT) TO authenticated;

-- =============================================================================
-- 10. FUNGSI ATOMIK: PERSETUJUAN / VOID TRANSAKSI KEUANGAN (pengeluaran)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.approve_financial_transaction(
  p_transaction_id UUID,
  p_decision       TEXT,
  p_reason         TEXT DEFAULT NULL
)
RETURNS public.financial_transactions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_tx public.financial_transactions;
  v_is_top_approver BOOLEAN := public.has_any_role(ARRAY['super_admin', 'ketua_divisi']);
BEGIN
  IF NOT public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara']) THEN
    RAISE EXCEPTION 'Akses ditolak: Anda tidak berwenang menyetujui transaksi keuangan.';
  END IF;

  SELECT * INTO v_tx
  FROM public.financial_transactions
  WHERE id = p_transaction_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Transaksi tidak ditemukan.';
  END IF;

  IF v_tx.status <> 'pending_approval' THEN
    RAISE EXCEPTION 'Hanya transaksi berstatus pending_approval yang dapat diproses.';
  END IF;

  -- Segregation of duties: Bendahara tidak dapat menyetujui pengajuannya sendiri;
  -- pengajuan Bendahara wajib disetujui Ketua Divisi / Super Admin.
  IF v_tx.created_by = auth.uid() AND NOT v_is_top_approver THEN
    RAISE EXCEPTION 'Prinsip pemisahan tugas: Anda tidak dapat menyetujui pengajuan Anda sendiri. Minta persetujuan Ketua Divisi.';
  END IF;

  IF p_decision = 'approve' THEN
    IF v_tx.transaction_type = 'expense' AND (v_tx.proof_file_path IS NULL OR length(trim(v_tx.proof_file_path)) = 0) THEN
      RAISE EXCEPTION 'Pengeluaran wajib memiliki bukti transaksi sebelum disetujui.';
    END IF;

    UPDATE public.financial_transactions
    SET status = 'approved',
        approved_by = auth.uid(),
        approved_at = NOW(),
        rejection_reason = NULL
    WHERE id = v_tx.id
    RETURNING * INTO v_tx;

  ELSIF p_decision = 'reject' THEN
    IF p_reason IS NULL OR length(trim(p_reason)) < 5 THEN
      RAISE EXCEPTION 'Alasan penolakan minimal 5 karakter.';
    END IF;

    UPDATE public.financial_transactions
    SET status = 'rejected',
        rejection_reason = trim(p_reason)
    WHERE id = v_tx.id
    RETURNING * INTO v_tx;
  ELSE
    RAISE EXCEPTION 'Keputusan tidak valid. Gunakan approve atau reject.';
  END IF;

  RETURN v_tx;
END;
$$;

CREATE OR REPLACE FUNCTION public.void_financial_transaction(
  p_transaction_id UUID,
  p_reason         TEXT
)
RETURNS public.financial_transactions
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_tx public.financial_transactions;
BEGIN
  IF NOT public.has_any_role(ARRAY['super_admin', 'ketua_divisi']) THEN
    RAISE EXCEPTION 'Hanya Super Admin atau Ketua Divisi yang dapat mem-void transaksi approved.';
  END IF;

  IF p_reason IS NULL OR length(trim(p_reason)) < 5 THEN
    RAISE EXCEPTION 'Alasan void minimal 5 karakter.';
  END IF;

  SELECT * INTO v_tx FROM public.financial_transactions WHERE id = p_transaction_id FOR UPDATE;
  IF NOT FOUND OR v_tx.status <> 'approved' THEN
    RAISE EXCEPTION 'Hanya transaksi berstatus approved yang dapat di-void.';
  END IF;

  UPDATE public.financial_transactions
  SET status = 'voided',
      voided_by = auth.uid(),
      voided_at = NOW(),
      void_reason = trim(p_reason)
  WHERE id = v_tx.id
  RETURNING * INTO v_tx;

  RETURN v_tx;
END;
$$;

REVOKE ALL ON FUNCTION public.approve_financial_transaction(UUID, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.void_financial_transaction(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.approve_financial_transaction(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.void_financial_transaction(UUID, TEXT) TO authenticated;

-- =============================================================================
-- 11. AUTOMATIC AUDIT LOG TRIGGER (redaksi nomor rekening penuh)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.log_audit_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_old JSONB := NULL;
  v_new JSONB := NULL;
  v_rec_id UUID := NULL;
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    v_old := to_jsonb(OLD);
    v_rec_id := (v_old ->> 'id')::UUID;
  END IF;

  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    v_new := to_jsonb(NEW);
    v_rec_id := (v_new ->> 'id')::UUID;
  END IF;

  -- Redaksi nomor rekening penuh sebelum masuk log audit
  IF TG_TABLE_NAME = 'financial_accounts' THEN
    IF v_old IS NOT NULL THEN v_old := v_old - 'account_number'; END IF;
    IF v_new IS NOT NULL THEN v_new := v_new - 'account_number'; END IF;
  END IF;

  INSERT INTO public.audit_logs (actor_id, action, table_name, record_id, old_data, new_data)
  VALUES (auth.uid(), TG_OP, TG_TABLE_NAME, v_rec_id, v_old, v_new);

  RETURN COALESCE(NEW, OLD);
END;
$$;

DO $$
DECLARE
  tbl TEXT;
  audited_tables TEXT[] := ARRAY[
    'user_roles', 'programs', 'products', 'product_variants',
    'inventory_movements', 'services', 'orders', 'payments',
    'donations', 'sponsors', 'sponsorship_deals', 'event_registrations',
    'financial_accounts', 'financial_categories', 'financial_transactions',
    'documents'
  ];
BEGIN
  FOREACH tbl IN ARRAY audited_tables LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%I_audit
       AFTER INSERT OR UPDATE OR DELETE ON public.%I
       FOR EACH ROW EXECUTE FUNCTION public.log_audit_event();',
      tbl, tbl
    );
  END LOOP;
END;
$$;