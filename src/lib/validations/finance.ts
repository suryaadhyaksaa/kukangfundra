import { z } from "zod";

export const verifyPaymentSchema = z.object({
  payment_id: z.string().uuid("ID pembayaran tidak valid."),
  decision: z.enum(["verified", "rejected"]),
  account_id: z.string().uuid().optional().or(z.literal("")),
  notes: z.string().trim().max(400).optional(),
});

export const manualTransactionSchema = z.object({
  account_id: z.string().uuid("Pilih akun kas / rekening."),
  program_id: z.string().uuid().optional().or(z.literal("")),
  transaction_type: z.enum(["income", "expense"]),
  category: z.string().trim().min(2, "Kategori wajib diisi.").max(80),
  amount: z.number().positive("Nominal transaksi harus lebih dari 0."),
  transaction_date: z.string().min(1, "Tanggal transaksi wajib diisi."),
  description: z
    .string()
    .trim()
    .min(4, "Deskripsi minimal 4 karakter.")
    .max(500),
  auto_approve: z.boolean(),
});

export const reviewTransactionSchema = z.object({
  transaction_id: z.string().uuid("ID transaksi tidak valid."),
  decision: z.enum(["approved", "rejected"]),
});
