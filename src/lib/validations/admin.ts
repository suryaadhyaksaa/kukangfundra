import { z } from "zod";
import { ROLE_CODES } from "@/lib/permissions/roles";

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export const adminProgramSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(3, "Nama program minimal 3 karakter.").max(160),
  slug: z.string().trim().max(160).optional(),
  category: z.string().trim().min(2, "Kategori wajib diisi.").max(60),
  short_summary: z.string().trim().max(300).optional(),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter.")
    .max(5000),
  target_amount: z.number().min(0, "Target dana tidak boleh negatif."),
  start_date: z.string().min(1, "Tanggal mulai wajib diisi."),
  end_date: z.string().optional(),
  status: z.enum(["draft", "active", "paused", "completed", "cancelled"]),
  is_published: z.boolean(),
  is_featured: z.boolean(),
});

export const adminProgramUpdateSchema = z.object({
  program_id: z.string().uuid("Program tidak valid."),
  title: z
    .string()
    .trim()
    .min(3, "Judul perkembangan minimal 3 karakter.")
    .max(160),
  content: z
    .string()
    .trim()
    .min(10, "Isi perkembangan minimal 10 karakter.")
    .max(4000),
  is_published: z.boolean(),
});

export const adminProductSchema = z.object({
  id: z.string().uuid().optional(),
  program_id: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(3, "Nama produk minimal 3 karakter.").max(160),
  slug: z.string().trim().max(160).optional(),
  category: z.string().trim().min(2, "Kategori produk wajib diisi.").max(80),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter.")
    .max(4000),
  base_price: z.number().min(0, "Harga dasar tidak boleh negatif."),
  is_pre_order: z.boolean(),
  po_start_at: z.string().optional(),
  po_end_at: z.string().optional(),
  po_estimated_days: z.number().int().min(1).max(365).optional(),
  status: z.enum(["draft", "active", "out_of_stock", "archived"]),
  is_featured: z.boolean(),
});

export const adminVariantSchema = z.object({
  product_id: z.string().uuid("Produk tidak valid."),
  sku: z.string().trim().min(2, "SKU minimal 2 karakter.").max(60),
  variant_name: z.string().trim().min(1, "Nama varian wajib diisi.").max(100),
  size: z.string().trim().max(30).optional(),
  color: z.string().trim().max(40).optional(),
  price_override: z.number().min(0).optional(),
  stock_quantity: z.number().int().min(0, "Stok awal tidak boleh negatif."),
});

export const adminStockAdjustSchema = z.object({
  variant_id: z.string().uuid("Varian tidak valid."),
  adjustment_type: z.enum(["restock", "deduct", "set"]),
  quantity: z.number().int().min(0, "Jumlah tidak valid."),
  notes: z.string().trim().min(3, "Catatan penyesuaian wajib diisi.").max(300),
});

export const adminOrderStatusSchema = z.object({
  order_id: z.string().uuid("Pesanan tidak valid."),
  fulfillment_status: z.enum([
    "awaiting_payment",
    "in_quote",
    "confirmed",
    "in_production",
    "ready_for_pickup",
    "shipped",
    "completed",
    "cancelled",
  ]),
  quoted_total: z.number().min(0).optional(),
  note: z.string().trim().max(400).optional(),
});

export const adminSponsorSchema = z.object({
  id: z.string().uuid().optional(),
  company_name: z
    .string()
    .trim()
    .min(2, "Nama perusahaan wajib diisi.")
    .max(150),
  industry: z.string().trim().max(100).optional(),
  contact_person: z.string().trim().min(2, "PIC wajib diisi.").max(120),
  contact_email: z.string().trim().email("Email tidak valid."),
  contact_phone: z.string().trim().min(8, "Nomor telepon wajib valid.").max(25),
  website_url: z
    .string()
    .trim()
    .url("URL harus valid.")
    .optional()
    .or(z.literal("")),
  status: z.enum([
    "lead",
    "contacted",
    "proposal_sent",
    "negotiating",
    "active",
    "inactive",
  ]),
  allow_public_display: z.boolean(),
  notes: z.string().trim().max(1500).optional(),
});

export const adminSponsorshipPackageSchema = z.object({
  code: z.string().trim().min(2, "Kode paket wajib diisi.").max(40),
  name: z.string().trim().min(2, "Nama paket wajib diisi.").max(120),
  min_amount: z.number().min(1000, "Nominal minimum wajib diisi."),
  max_amount: z.number().min(1000).optional(),
  description: z.string().trim().max(1000).optional(),
  benefits_text: z.string().trim().max(3000).optional(),
  quota: z.number().int().min(1).optional(),
  sort_order: z.number().int().min(0).default(1),
  is_active: z.boolean(),
});

export const adminSponsorshipDealSchema = z.object({
  sponsor_id: z.string().uuid("Sponsor wajib dipilih."),
  package_id: z.string().uuid().optional().or(z.literal("")),
  program_id: z.string().uuid().optional().or(z.literal("")),
  title: z.string().trim().min(3, "Judul deal minimal 3 karakter.").max(160),
  committed_amount: z.number().positive("Nilai komitmen harus lebih dari 0."),
  deal_status: z.enum([
    "inquiry",
    "proposal",
    "negotiation",
    "mou_signed",
    "active",
    "completed",
    "cancelled",
  ]),
  notes: z.string().trim().max(1500).optional(),
});

export const adminOfflineDonationSchema = z.object({
  program_id: z.string().uuid().optional().or(z.literal("")),
  donor_name: z.string().trim().min(2, "Nama donatur wajib diisi.").max(120),
  donor_email: z
    .string()
    .trim()
    .email("Format email tidak valid.")
    .optional()
    .or(z.literal("")),
  donor_phone: z.string().trim().max(25).optional(),
  amount: z.number().min(1000, "Minimal nominal Rp 1.000."),
  payment_method: z.enum(["bank_transfer", "qris", "ewallet", "cash", "other"]),
  is_anonymous: z.boolean(),
  message: z.string().trim().max(500).optional(),
});

export const adminEventSchema = z.object({
  id: z.string().uuid().optional(),
  program_id: z.string().uuid().optional().or(z.literal("")),
  title: z.string().trim().min(3, "Judul event minimal 3 karakter.").max(160),
  slug: z.string().trim().max(160).optional(),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter.")
    .max(4000),
  location: z.string().trim().min(3, "Lokasi wajib diisi.").max(200),
  event_start_at: z.string().min(1, "Waktu mulai wajib diisi."),
  event_end_at: z.string().optional(),
  registration_open_at: z.string().optional(),
  registration_close_at: z.string().optional(),
  ticket_price: z.number().min(0, "Harga tiket tidak boleh negatif."),
  capacity: z.number().int().min(1).optional(),
  status: z.enum(["draft", "upcoming", "ongoing", "completed", "cancelled"]),
  is_published: z.boolean(),
});

export const adminServiceSchema = z.object({
  id: z.string().uuid().optional(),
  program_id: z.string().uuid().optional().or(z.literal("")),
  name: z.string().trim().min(3, "Nama layanan minimal 3 karakter.").max(160),
  slug: z.string().trim().max(160).optional(),
  category: z.string().trim().min(2, "Kategori wajib diisi.").max(80),
  description: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter.")
    .max(4000),
  pricing_type: z.enum(["fixed", "starting_from", "custom_quote"]),
  base_price: z.number().min(0).optional(),
  estimated_duration: z.string().trim().max(100).optional(),
  is_active: z.boolean(),
});

export const adminDocumentSchema = z.object({
  title: z.string().trim().min(3, "Judul dokumen minimal 3 karakter.").max(160),
  document_type: z.string().trim().min(2, "Jenis dokumen wajib diisi.").max(60),
  description: z.string().trim().max(1000).optional(),
  period_label: z.string().trim().max(60).optional(),
  visibility: z.enum(["public", "internal", "restricted"]),
});

export const adminCreateMemberSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(120),
  email: z.string().trim().email("Format email tidak valid."),
  password: z
    .string()
    .min(8, "Kata sandi sementara minimal 8 karakter.")
    .regex(/[A-Za-z]/, "Harus mengandung huruf.")
    .regex(/[0-9]/, "Harus mengandung angka."),
  nim: z.string().trim().max(30).optional(),
  phone: z.string().trim().max(25).optional(),
  position: z.string().trim().max(100).optional(),
  role_code: z.enum(ROLE_CODES),
});

export const adminAssignRoleSchema = z.object({
  user_id: z.string().uuid(),
  role_code: z.enum(ROLE_CODES),
});
