import { z } from "zod";

export const PAYMENT_METHODS = [
  "bank_transfer",
  "qris",
  "ewallet",
  "cash",
  "other",
] as const;

export const publicOrderSchema = z.object({
  order_type: z.enum(["merchandise", "pre_order"]),
  product_id: z.string().uuid("Produk tidak valid."),
  variant_id: z.string().uuid("Varian wajib dipilih."),
  quantity: z
    .number({ message: "Jumlah wajib berupa angka." })
    .int("Jumlah harus bilangan bulat.")
    .min(1, "Minimal 1 item.")
    .max(100, "Maksimal 100 item per transaksi."),
  customer_name: z.string().trim().min(2, "Nama lengkap minimal 2 karakter.").max(120),
  customer_email: z.string().trim().email("Format email tidak valid."),
  customer_phone: z.string().trim().min(8, "Nomor WhatsApp/HP minimal 8 digit.").max(25),
  shipping_address: z.string().trim().min(8, "Alamat pengiriman/pengambilan minimal 8 karakter.").max(500),
  notes: z.string().trim().max(500).optional(),
  payment_method: z.enum(PAYMENT_METHODS).default("bank_transfer"),
  payer_name: z.string().trim().max(120).optional(),
});

export const publicDonationSchema = z.object({
  program_id: z.string().uuid().optional().or(z.literal("")),
  amount: z
    .number({ message: "Nominal donasi wajib berupa angka." })
    .min(10000, "Minimal donasi Rp 10.000.")
    .max(500000000, "Nominal melebihi batas formulir daring."),
  donor_name: z.string().trim().min(2, "Nama donatur minimal 2 karakter.").max(120),
  donor_email: z.string().trim().email("Format email tidak valid.").optional().or(z.literal("")),
  donor_phone: z.string().trim().max(25).optional(),
  is_anonymous: z.boolean().default(false),
  payment_method: z.enum(PAYMENT_METHODS).default("bank_transfer"),
  message: z.string().trim().max(500).optional(),
});

export const publicSponsorshipSchema = z.object({
  company_name: z.string().trim().min(2, "Nama perusahaan/instansi wajib diisi.").max(150),
  industry: z.string().trim().max(100).optional(),
  contact_person: z.string().trim().min(2, "Nama PIC perusahaan wajib diisi.").max(120),
  contact_email: z.string().trim().email("Format email tidak valid."),
  contact_phone: z.string().trim().min(8, "Nomor telepon/WhatsApp wajib valid.").max(25),
  website_url: z
    .string()
    .trim()
    .url("URL website harus diawali https:// atau http://")
    .optional()
    .or(z.literal("")),
  package_id: z.string().uuid().optional().or(z.literal("")),
  program_id: z.string().uuid().optional().or(z.literal("")),
  estimated_budget: z
    .number({ message: "Estimasi nilai harus berupa angka." })
    .min(0)
    .optional(),
  notes: z.string().trim().min(10, "Jelaskan singkat bentuk kolaborasi (min. 10 karakter).").max(1500),
  allow_public_display: z.boolean(),
});

export const publicEventRegistrationSchema = z.object({
  event_id: z.string().uuid("Event tidak valid."),
  participant_name: z.string().trim().min(2, "Nama peserta minimal 2 karakter.").max(120),
  participant_email: z.string().trim().email("Format email tidak valid."),
  participant_phone: z.string().trim().min(8, "Nomor WhatsApp minimal 8 digit.").max(25),
  institution: z.string().trim().max(120).optional(),
  ticket_quantity: z
    .number({ message: "Jumlah tiket harus berupa angka." })
    .int("Jumlah tiket harus bilangan bulat.")
    .min(1, "Minimal 1 tiket.")
    .max(20, "Maksimal 20 tiket per pendaftaran."),
  payment_method: z.enum(PAYMENT_METHODS).default("bank_transfer"),
  notes: z.string().trim().max(500).optional(),
});

export const publicServiceRequestSchema = z.object({
  service_id: z.string().uuid("Layanan tidak valid."),
  customer_name: z.string().trim().min(2, "Nama pemesan minimal 2 karakter.").max(120),
  customer_email: z.string().trim().email("Format email tidak valid."),
  customer_phone: z.string().trim().min(8, "Nomor WhatsApp minimal 8 digit.").max(25),
  service_notes: z.string().trim().min(10, "Jelaskan kebutuhan proyek Anda (min. 10 karakter).").max(2000),
});

export const publicContactSchema = z.object({
  sender_name: z.string().trim().min(2, "Nama wajib diisi.").max(120),
  sender_email: z.string().trim().email("Format email tidak valid."),
  sender_phone: z.string().trim().max(25).optional(),
  subject: z.string().trim().min(3, "Subjek minimal 3 karakter.").max(150),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter.").max(2000),
});

export const transactionLookupSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^(ORD|DON|EVT)-\d{6}-\d{5}$/, "Format kode tidak valid (contoh: ORD-202612-00001)."),
  email: z.string().trim().email("Masukkan email yang dipakai saat transaksi."),
});

export type PublicContactInput = z.infer<typeof publicContactSchema>;
export type PublicSponsorshipInput = z.infer<typeof publicSponsorshipSchema>;