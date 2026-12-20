-- 1. Verifikasi tepat 26 tabel utama pada skema public
SELECT COUNT(*) AS total_public_tables
FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
-- Ekspektasi: 26

-- 2. Verifikasi RLS aktif di seluruh 26 tabel
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND rowsecurity = FALSE;
-- Ekspektasi: 0 baris

-- 3. Verifikasi 5 Storage bucket terbentuk
SELECT id, public, file_size_limit
FROM storage.buckets
WHERE id IN (
  'public-assets', 'merchandise-images', 'transaction-proofs',
  'sponsorship-documents', 'private-documents'
)
ORDER BY id;
-- Ekspektasi: 5 baris (3 private: public = false, 2 public: public = true)

-- 4. Verifikasi 8 roles & 14 kategori keuangan
SELECT
  (SELECT COUNT(*) FROM public.roles) AS total_roles,
  (SELECT COUNT(*) FROM public.financial_categories) AS total_categories;
-- Ekspektasi: total_roles = 8, total_categories = 14

-- 5. Uji anti-negatif stok & anti-duplikasi payment income (rollback otomatis)
BEGIN;
  INSERT INTO public.products (slug, name, description, base_price, status)
  VALUES ('uji-produk', 'Uji Produk', 'Tes sementara', 100000, 'draft');

  INSERT INTO public.product_variants (product_id, sku, variant_name, stock_quantity)
  SELECT id, 'SKU-TEST-NEG', 'Hitam L', 0 FROM public.products WHERE slug = 'uji-produk';

  -- Harus gagal dengan CHECK violation bila dicoba -1
  DO $$
  BEGIN
    UPDATE public.product_variants SET stock_quantity = -1 WHERE sku = 'SKU-TEST-NEG';
    RAISE EXCEPTION 'FAIL: stok negatif lolos!';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'PASS: Constraint stok negatif terblokir.';
  END;
  $$;

  -- Uji constraint pengeluaran tanpa bukti wajib gagal saat pending_approval
  INSERT INTO public.financial_accounts (code, name, account_type)
  VALUES ('TEST_ACC', 'Kas Uji', 'cash');

  DO $$
  BEGIN
    INSERT INTO public.financial_transactions (
      transaction_type, source_type, account_id, category_id,
      amount, description, status, proof_file_path
    )
    SELECT
      'expense', 'expense', fa.id, fc.id,
      50000, 'Pengeluaran tanpa bukti', 'pending_approval', NULL
    FROM public.financial_accounts fa
    JOIN public.financial_categories fc ON fc.code = 'EXP_OPERATIONAL'
    WHERE fa.code = 'TEST_ACC';
    RAISE EXCEPTION 'FAIL: pengeluaran tanpa bukti lolos!';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'PASS: Pengeluaran pending_approval tanpa bukti terblokir.';
  END;
  $$;
ROLLBACK;