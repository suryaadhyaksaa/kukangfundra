-- =============================================================================
-- KUKANG EV FUNDRAISING MANAGEMENT SYSTEM — Seed Referensi Baku
-- Tidak berisi transaksi dummy maupun nama sponsor fiktif.
-- =============================================================================

INSERT INTO public.roles (code, name, description, level) VALUES
  ('super_admin',          'Super Admin',          'Kontrol teknis penuh atas seluruh konfigurasi, role, dan sistem.', 100),
  ('ketua_divisi',         'Ketua Divisi',         'Pengawasan menyeluruh, persetujuan pengeluaran, dan kebijakan.', 90),
  ('bendahara',            'Bendahara',            'Verifikasi pembayaran, pembukuan, pengeluaran, dan laporan.', 80),
  ('admin_fundraising',    'Admin Fundraising',    'Pengelolaan data operasional harian lintas modul.', 70),
  ('koordinator_program',  'Koordinator Program',  'Pengelolaan program fundraising dan event sesuai penugasan.', 50),
  ('pic_penjualan',        'PIC Penjualan',        'Pengelolaan merchandise, pre-order, stok, pesanan, dan jasa.', 50),
  ('pic_sponsorship',      'PIC Sponsorship',      'Pengelolaan sponsor, paket, proposal, MoU, dan deal.', 50),
  ('anggota',              'Anggota',              'Akses baca internal terbatas sesuai penugasan program.', 10)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  level = EXCLUDED.level;

INSERT INTO public.financial_categories (code, name, transaction_type, description, is_system) VALUES
  -- Pemasukan (7 kategori sesuai Master Prompt)
  ('INC_MERCH',        'Merchandise',          'income',  'Penjualan merchandise ready stock.', TRUE),
  ('INC_PREORDER',     'Pre-Order',            'income',  'Pembayaran pesanan pre-order.', TRUE),
  ('INC_SPONSOR',      'Sponsorship',          'income',  'Pembayaran aktual kemitraan sponsorship.', TRUE),
  ('INC_DONATION',     'Donasi',               'income',  'Donasi terverifikasi dari publik maupun mitra.', TRUE),
  ('INC_EVENT',        'Event',                'income',  'Pendapatan tiket dan kegiatan fundraising event.', TRUE),
  ('INC_SERVICE',      'Usaha dan Jasa',       'income',  'Pendapatan dari layanan dan unit usaha.', TRUE),
  ('INC_OTHER',        'Pendapatan Lainnya',   'income',  'Pemasukan sah lainnya di luar kategori utama.', TRUE),
  -- Pengeluaran (7 kategori sesuai Master Prompt)
  ('EXP_PRODUCTION',   'Biaya Produksi',       'expense', 'Biaya produksi merchandise dan pre-order.', TRUE),
  ('EXP_OPERATIONAL',  'Operasional',          'expense', 'Biaya operasional rutin Divisi Fundraising.', TRUE),
  ('EXP_FUNDRAISING',  'Kegiatan Fundraising', 'expense', 'Biaya pelaksanaan program penggalangan dana.', TRUE),
  ('EXP_PROCUREMENT',  'Pengadaan Barang',     'expense', 'Pembelian perlengkapan atau stok awal.', TRUE),
  ('EXP_EVENT',        'Biaya Event',          'expense', 'Biaya penyelenggaraan fundraising event.', TRUE),
  ('EXP_SERVICE',      'Biaya Jasa',           'expense', 'Biaya pelaksanaan layanan/unit usaha.', TRUE),
  ('EXP_OTHER',        'Pengeluaran Lainnya',  'expense', 'Pengeluaran resmi lainnya disertai bukti.', TRUE)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  transaction_type = EXCLUDED.transaction_type,
  description = EXCLUDED.description;