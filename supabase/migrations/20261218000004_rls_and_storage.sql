-- =============================================================================
-- KUKANG EV FUNDRAISING MANAGEMENT SYSTEM
-- Migration 04: Row Level Security (26 Tabel) & 5 Storage Buckets
-- =============================================================================

-- Aktifkan RLS pada SELURUH 26 tabel
DO $$
DECLARE
  tbl TEXT;
  all_tables TEXT[] := ARRAY[
    'roles', 'profiles', 'user_roles', 'programs', 'program_members',
    'program_updates', 'program_events', 'products', 'product_variants',
    'inventory_movements', 'services', 'orders', 'order_items',
    'event_registrations', 'donations', 'sponsors', 'sponsorship_packages',
    'sponsorship_deals', 'financial_accounts', 'financial_categories',
    'payments', 'financial_transactions', 'documents', 'notifications',
    'audit_logs', 'contact_messages'
  ];
BEGIN
  FOREACH tbl IN ARRAY all_tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END;
$$;

-- Cabut hak mutasi langsung dari anon & batasi akses default
REVOKE ALL ON public.audit_logs FROM anon, authenticated;
GRANT SELECT ON public.audit_logs TO authenticated;

-- -----------------------------------------------------------------------------
-- 1. roles
-- -----------------------------------------------------------------------------
CREATE POLICY roles_select_internal ON public.roles
  FOR SELECT TO authenticated USING (public.is_internal_user());

CREATE POLICY roles_manage_super_admin ON public.roles
  FOR ALL TO authenticated
  USING (public.has_role('super_admin'))
  WITH CHECK (public.has_role('super_admin'));

-- -----------------------------------------------------------------------------
-- 2. profiles
-- -----------------------------------------------------------------------------
CREATE POLICY profiles_select_self_or_admin ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.has_any_role(ARRAY[
      'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising',
      'koordinator_program', 'pic_penjualan', 'pic_sponsorship'
    ])
  );

CREATE POLICY profiles_update_self_basic ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY profiles_manage_admin ON public.profiles
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi']));

-- -----------------------------------------------------------------------------
-- 3. user_roles
-- -----------------------------------------------------------------------------
CREATE POLICY user_roles_select_self_or_admin ON public.user_roles
  FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising'])
  );

CREATE POLICY user_roles_manage_super_admin ON public.user_roles
  FOR ALL TO authenticated
  USING (public.has_role('super_admin'))
  WITH CHECK (public.has_role('super_admin'));

-- -----------------------------------------------------------------------------
-- 4. programs
-- -----------------------------------------------------------------------------
CREATE POLICY programs_select_public ON public.programs
  FOR SELECT TO anon, authenticated
  USING (is_published = TRUE AND status IN ('active', 'paused', 'completed'));

CREATE POLICY programs_select_internal ON public.programs
  FOR SELECT TO authenticated
  USING (public.is_internal_user());

CREATE POLICY programs_manage_leadership ON public.programs
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising']));

CREATE POLICY programs_update_coordinator ON public.programs
  FOR UPDATE TO authenticated
  USING (public.has_role('koordinator_program') AND (pic_id = auth.uid() OR public.is_program_member(id)))
  WITH CHECK (public.has_role('koordinator_program') AND (pic_id = auth.uid() OR public.is_program_member(id)));

-- -----------------------------------------------------------------------------
-- 5. program_members
-- -----------------------------------------------------------------------------
CREATE POLICY program_members_select_internal ON public.program_members
  FOR SELECT TO authenticated
  USING (public.is_internal_user());

CREATE POLICY program_members_manage ON public.program_members
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising']));

-- -----------------------------------------------------------------------------
-- 6. program_updates
-- -----------------------------------------------------------------------------
CREATE POLICY program_updates_select_public ON public.program_updates
  FOR SELECT TO anon, authenticated
  USING (
    is_published = TRUE
    AND EXISTS (SELECT 1 FROM public.programs p WHERE p.id = program_id AND p.is_published = TRUE)
  );

CREATE POLICY program_updates_select_internal ON public.program_updates
  FOR SELECT TO authenticated
  USING (public.is_internal_user());

CREATE POLICY program_updates_manage ON public.program_updates
  FOR ALL TO authenticated
  USING (
    public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising'])
    OR (public.has_role('koordinator_program') AND public.is_program_member(program_id))
  )
  WITH CHECK (
    public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising'])
    OR (public.has_role('koordinator_program') AND public.is_program_member(program_id))
  );

-- -----------------------------------------------------------------------------
-- 7. program_events
-- -----------------------------------------------------------------------------
CREATE POLICY program_events_select_public ON public.program_events
  FOR SELECT TO anon, authenticated
  USING (is_published = TRUE AND status IN ('upcoming', 'ongoing', 'completed'));

CREATE POLICY program_events_select_internal ON public.program_events
  FOR SELECT TO authenticated
  USING (public.is_internal_user());

CREATE POLICY program_events_manage ON public.program_events
  FOR ALL TO authenticated
  USING (
    public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising'])
    OR (public.has_role('koordinator_program') AND (pic_id = auth.uid() OR public.is_program_member(program_id)))
  )
  WITH CHECK (
    public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising'])
    OR (public.has_role('koordinator_program') AND (pic_id = auth.uid() OR public.is_program_member(program_id)))
  );

-- -----------------------------------------------------------------------------
-- 8. products & 9. product_variants
-- -----------------------------------------------------------------------------
CREATE POLICY products_select_public ON public.products
  FOR SELECT TO anon, authenticated
  USING (status IN ('active', 'out_of_stock'));

CREATE POLICY products_select_internal ON public.products
  FOR SELECT TO authenticated
  USING (public.is_internal_user());

CREATE POLICY products_manage ON public.products
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']));

CREATE POLICY variants_select_public ON public.product_variants
  FOR SELECT TO anon, authenticated
  USING (
    is_active = TRUE
    AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status IN ('active', 'out_of_stock'))
  );

CREATE POLICY variants_select_internal ON public.product_variants
  FOR SELECT TO authenticated
  USING (public.is_internal_user());

CREATE POLICY variants_manage ON public.product_variants
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']));

-- -----------------------------------------------------------------------------
-- 10. inventory_movements (Insert diarahkan via adjust_variant_stock / verify_payment_atomic)
-- -----------------------------------------------------------------------------
CREATE POLICY inventory_movements_select ON public.inventory_movements
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_penjualan'
  ]));

-- -----------------------------------------------------------------------------
-- 11. services
-- -----------------------------------------------------------------------------
CREATE POLICY services_select_public ON public.services
  FOR SELECT TO anon, authenticated
  USING (is_active = TRUE);

CREATE POLICY services_select_internal ON public.services
  FOR SELECT TO authenticated
  USING (public.is_internal_user());

CREATE POLICY services_manage ON public.services
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']));

-- -----------------------------------------------------------------------------
-- 12. orders & 13. order_items (Pengunjung publik submit via Server Action/API)
-- -----------------------------------------------------------------------------
CREATE POLICY orders_select_internal ON public.orders
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_penjualan'
  ]));

CREATE POLICY orders_manage ON public.orders
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']));

CREATE POLICY order_items_select_internal ON public.order_items
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_penjualan'
  ]));

CREATE POLICY order_items_manage ON public.order_items
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan']));

-- -----------------------------------------------------------------------------
-- 14. event_registrations
-- -----------------------------------------------------------------------------
CREATE POLICY event_reg_select_internal ON public.event_registrations
  FOR SELECT TO authenticated
  USING (
    public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising'])
    OR EXISTS (
      SELECT 1 FROM public.program_events pe
      WHERE pe.id = event_id AND (pe.pic_id = auth.uid() OR public.is_program_member(pe.program_id))
    )
  );

CREATE POLICY event_reg_manage ON public.event_registrations
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising']));

-- -----------------------------------------------------------------------------
-- 15. donations (Akses publik HANYA via v_public_recent_donations)
-- -----------------------------------------------------------------------------
CREATE POLICY donations_select_internal ON public.donations
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising']));

CREATE POLICY donations_manage ON public.donations
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising']));

-- -----------------------------------------------------------------------------
-- 16. sponsors (Akses publik HANYA via v_public_sponsors tanpa PII kontak)
-- -----------------------------------------------------------------------------
CREATE POLICY sponsors_select_internal ON public.sponsors
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_sponsorship'
  ]));

CREATE POLICY sponsors_manage ON public.sponsors
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_sponsorship']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_sponsorship']));

-- -----------------------------------------------------------------------------
-- 17. sponsorship_packages
-- -----------------------------------------------------------------------------
CREATE POLICY sponsor_packages_select_public ON public.sponsorship_packages
  FOR SELECT TO anon, authenticated
  USING (is_active = TRUE);

CREATE POLICY sponsor_packages_select_internal ON public.sponsorship_packages
  FOR SELECT TO authenticated
  USING (public.is_internal_user());

CREATE POLICY sponsor_packages_manage ON public.sponsorship_packages
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_sponsorship']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_sponsorship']));

-- -----------------------------------------------------------------------------
-- 18. sponsorship_deals
-- -----------------------------------------------------------------------------
CREATE POLICY sponsor_deals_select_internal ON public.sponsorship_deals
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_sponsorship'
  ]));

CREATE POLICY sponsor_deals_manage ON public.sponsorship_deals
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_sponsorship']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_sponsorship']));

-- -----------------------------------------------------------------------------
-- 19. financial_accounts (Nomor rekening lengkap HANYA internal)
-- -----------------------------------------------------------------------------
CREATE POLICY fin_accounts_select_internal ON public.financial_accounts
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_penjualan', 'pic_sponsorship'
  ]));

CREATE POLICY fin_accounts_manage ON public.financial_accounts
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara']));

-- -----------------------------------------------------------------------------
-- 20. financial_categories
-- -----------------------------------------------------------------------------
CREATE POLICY fin_categories_select_internal ON public.financial_categories
  FOR SELECT TO authenticated
  USING (public.is_internal_user());

CREATE POLICY fin_categories_manage ON public.financial_categories
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara']));

-- -----------------------------------------------------------------------------
-- 21. payments (Verifikasi/tolak WAJIB via verify_payment_atomic / reject_payment_atomic)
-- -----------------------------------------------------------------------------
CREATE POLICY payments_select_internal ON public.payments
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_penjualan', 'pic_sponsorship'
  ]));

CREATE POLICY payments_insert_pending_only ON public.payments
  FOR INSERT TO authenticated
  WITH CHECK (
    status = 'pending'
    AND verified_by IS NULL
    AND verified_at IS NULL
    AND public.has_any_role(ARRAY[
      'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_penjualan', 'pic_sponsorship'
    ])
  );

-- -----------------------------------------------------------------------------
-- 22. financial_transactions (Pengesahan & void WAJIB via RPC atomik)
-- -----------------------------------------------------------------------------
CREATE POLICY fin_tx_select_internal ON public.financial_transactions
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising'
  ]));

-- Pengurus hanya boleh INSERT draft / pending_approval (tidak boleh langsung approved)
CREATE POLICY fin_tx_insert_draft_or_submit ON public.financial_transactions
  FOR INSERT TO authenticated
  WITH CHECK (
    status IN ('draft', 'pending_approval')
    AND approved_by IS NULL
    AND approved_at IS NULL
    AND source_type <> 'payment'
    AND created_by = auth.uid()
    AND public.has_any_role(ARRAY[
      'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising'
    ])
  );

CREATE POLICY fin_tx_update_draft_only ON public.financial_transactions
  FOR UPDATE TO authenticated
  USING (
    status IN ('draft', 'rejected')
    AND (
      created_by = auth.uid()
      OR public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara'])
    )
  )
  WITH CHECK (
    status IN ('draft', 'pending_approval')
    AND approved_by IS NULL
    AND approved_at IS NULL
  );

CREATE POLICY fin_tx_delete_draft_only ON public.financial_transactions
  FOR DELETE TO authenticated
  USING (
    status = 'draft'
    AND (
      created_by = auth.uid()
      OR public.has_role('super_admin')
    )
  );

-- -----------------------------------------------------------------------------
-- 23. documents
-- -----------------------------------------------------------------------------
CREATE POLICY documents_select_public ON public.documents
  FOR SELECT TO anon, authenticated
  USING (visibility = 'public');

CREATE POLICY documents_select_internal ON public.documents
  FOR SELECT TO authenticated
  USING (
    (visibility = 'internal' AND public.is_internal_user())
    OR (
      visibility = 'restricted'
      AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara', 'pic_sponsorship'])
    )
  );

CREATE POLICY documents_manage ON public.documents
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_sponsorship'
  ]))
  WITH CHECK (public.has_any_role(ARRAY[
    'super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_sponsorship'
  ]));

-- -----------------------------------------------------------------------------
-- 24. notifications
-- -----------------------------------------------------------------------------
CREATE POLICY notifications_select_own ON public.notifications
  FOR SELECT TO authenticated
  USING (recipient_id = auth.uid());

CREATE POLICY notifications_update_own ON public.notifications
  FOR UPDATE TO authenticated
  USING (recipient_id = auth.uid())
  WITH CHECK (recipient_id = auth.uid());

CREATE POLICY notifications_insert_admin ON public.notifications
  FOR INSERT TO authenticated
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising']));

-- -----------------------------------------------------------------------------
-- 25. audit_logs (Hanya Super Admin, Ketua Divisi, Bendahara yang bisa membaca)
-- -----------------------------------------------------------------------------
CREATE POLICY audit_logs_select_authorized ON public.audit_logs
  FOR SELECT TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara']));

-- -----------------------------------------------------------------------------
-- 26. contact_messages (Pengunjung publik boleh mengirim pesan berstatus unread)
-- -----------------------------------------------------------------------------
CREATE POLICY contact_messages_insert_public ON public.contact_messages
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'unread'
    AND handled_by IS NULL
    AND handled_at IS NULL
  );

CREATE POLICY contact_messages_manage_admin ON public.contact_messages
  FOR ALL TO authenticated
  USING (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising']))
  WITH CHECK (public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising']));

-- =============================================================================
-- STORAGE BUCKETS (5 Buckets resmi sesuai rancangan)
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'public-assets',
    'public-assets',
    TRUE,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'merchandise-images',
    'merchandise-images',
    TRUE,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'transaction-proofs',
    'transaction-proofs',
    FALSE,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'sponsorship-documents',
    'sponsorship-documents',
    FALSE,
    15728640, -- 15 MB
    ARRAY[
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg', 'image/png', 'image/webp'
    ]
  ),
  (
    'private-documents',
    'private-documents',
    FALSE,
    20971520, -- 20 MB
    ARRAY[
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg', 'image/png', 'image/webp'
    ]
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ---- Policies Storage Objects ----

-- public-assets
CREATE POLICY storage_public_assets_read ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'public-assets');
CREATE POLICY storage_public_assets_write ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'public-assets'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'koordinator_program', 'pic_sponsorship'])
  );
CREATE POLICY storage_public_assets_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'public-assets'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising'])
  );

-- merchandise-images
CREATE POLICY storage_merch_read ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'merchandise-images');
CREATE POLICY storage_merch_write ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'merchandise-images'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan'])
  );
CREATE POLICY storage_merch_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'merchandise-images'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_penjualan'])
  );

-- transaction-proofs (PRIVATE — upload publik nanti via Server Action dengan validasi ketat)
CREATE POLICY storage_proofs_read ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'transaction-proofs'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_penjualan'])
  );
CREATE POLICY storage_proofs_write ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'transaction-proofs'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_penjualan', 'pic_sponsorship'])
  );

-- sponsorship-documents (PRIVATE)
CREATE POLICY storage_sponsor_docs_read ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'sponsorship-documents'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara', 'admin_fundraising', 'pic_sponsorship'])
  );
CREATE POLICY storage_sponsor_docs_write ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'sponsorship-documents'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'admin_fundraising', 'pic_sponsorship'])
  );
CREATE POLICY storage_sponsor_docs_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'sponsorship-documents'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'pic_sponsorship'])
  );

-- private-documents (PRIVATE)
CREATE POLICY storage_private_docs_read ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'private-documents'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara'])
  );
CREATE POLICY storage_private_docs_write ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'private-documents'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi', 'bendahara'])
  );
CREATE POLICY storage_private_docs_delete ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'private-documents'
    AND public.has_any_role(ARRAY['super_admin', 'ketua_divisi'])
  );