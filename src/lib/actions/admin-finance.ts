"use server";

import { revalidatePath } from "next/cache";
import { requireActionPermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { createClient } from "@/lib/supabase/server";
import { uploadAdminFile } from "@/lib/supabase/storage";
import {
  manualTransactionSchema,
  reviewTransactionSchema,
  verifyPaymentSchema,
} from "@/lib/validations/finance";
import type { ActionResult } from "@/types/auth";

function getOptionalFile(formData: FormData, key: string): File | null {
  const f = formData.get(key);
  return f instanceof File && f.size > 0 ? f : null;
}

/** Memanggil PostgreSQL RPC verify_payment_atomic (row-locked & transaksional) */
export async function verifyPaymentAction(
  formData: FormData,
): Promise<ActionResult<{ payment_code?: string; status: string }>> {
  const guard = await requireActionPermission("payments:verify");
  if (!guard.ok) return guard;

  const parsed = verifyPaymentSchema.safeParse({
    payment_id: formData.get("payment_id"),
    decision: formData.get("decision"),
    account_id: formData.get("account_id") || "",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data verifikasi tidak valid.",
    };
  }

  if (parsed.data.decision === "rejected" && !parsed.data.notes?.trim()) {
    return {
      ok: false,
      error: "Alasan penolakan wajib diisi agar terdokumentasi di audit log.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("verify_payment_atomic", {
    p_payment_id: parsed.data.payment_id,
    p_decision: parsed.data.decision,
    p_account_id: parsed.data.account_id || null,
    p_notes: parsed.data.notes || null,
  });

  if (error) {
    return { ok: false, error: `Verifikasi gagal: ${error.message}` };
  }

  revalidatePath("/admin/verifikasi");
  revalidatePath("/admin/keuangan");
  revalidatePath("/admin/donasi");
  revalidatePath("/admin/pesanan");
  revalidatePath("/admin/event");
  revalidatePath("/admin/sponsorship");
  revalidatePath("/admin/program");
  revalidatePath("/admin/laporan");
  revalidatePath("/admin");
  revalidatePath("/transparansi");
  revalidatePath("/");

  const result = (data ?? {}) as { payment_code?: string; status?: string };
  return {
    ok: true,
    data: {
      payment_code: result.payment_code,
      status: result.status ?? parsed.data.decision,
    },
  };
}

/** Catat pemasukan / pengeluaran kas manual (dengan nota/kuitansi opsional) */
export async function createManualTransactionAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("finance:manage");
  if (!guard.ok) return guard;

  const parsed = manualTransactionSchema.safeParse({
    account_id: formData.get("account_id"),
    program_id: formData.get("program_id") || "",
    transaction_type: formData.get("transaction_type"),
    category: formData.get("category"),
    amount: Number(formData.get("amount") ?? 0),
    transaction_date: formData.get("transaction_date"),
    description: formData.get("description"),
    auto_approve: formData.get("auto_approve") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data transaksi tidak valid.",
    };
  }

  let proofPath: string | null = null;
  const proofFile = getOptionalFile(formData, "proof_file");
  if (proofFile) {
    const up = await uploadAdminFile({
      file: proofFile,
      bucket: "transaction-proofs",
      folder: "manual-ledger",
      maxMb: 5,
    });
    if (!up.ok) return up;
    proofPath = up.path;
  }

  const canApprove =
    hasPermission(guard.context.permissions, "finance:approve") ||
    hasPermission(guard.context.permissions, "payments:verify");
  const finalStatus =
    parsed.data.auto_approve && canApprove ? "approved" : "pending";

  const supabase = await createClient();
  const { error } = await supabase.from("financial_transactions").insert({
    account_id: parsed.data.account_id,
    program_id: parsed.data.program_id || null,
    transaction_type: parsed.data.transaction_type,
    category: parsed.data.category,
    amount: parsed.data.amount,
    transaction_date: parsed.data.transaction_date,
    description: parsed.data.description,
    proof_file_path: proofPath,
    status: finalStatus,
    created_by: guard.context.userId,
    approved_by: finalStatus === "approved" ? guard.context.userId : null,
    approved_at: finalStatus === "approved" ? new Date().toISOString() : null,
  });

  if (error) {
    return { ok: false, error: `Gagal menyimpan transaksi: ${error.message}` };
  }

  // Sinkronkan realisasi program jika pemasukan manual langsung disetujui
  if (
    finalStatus === "approved" &&
    parsed.data.transaction_type === "income" &&
    parsed.data.program_id
  ) {
    const { data: sumRows } = await supabase
      .from("financial_transactions")
      .select("amount")
      .eq("program_id", parsed.data.program_id)
      .eq("transaction_type", "income")
      .eq("status", "approved");

    const total = (sumRows ?? []).reduce(
      (acc, r) => acc + Number(r.amount || 0),
      0,
    );
    await supabase
      .from("programs")
      .update({ collected_amount: total })
      .eq("id", parsed.data.program_id);
  }

  revalidatePath("/admin/keuangan");
  revalidatePath("/admin/laporan");
  revalidatePath("/admin/program");
  revalidatePath("/admin");
  revalidatePath("/transparansi");
  return { ok: true, data: undefined };
}

/** Setujui atau tolak transaksi manual berstatus pending */
export async function reviewFinancialTransactionAction(input: {
  transaction_id: string;
  decision: "approved" | "rejected";
}): Promise<ActionResult> {
  const guard = await requireActionPermission(
    ["finance:approve", "payments:verify"],
    "any",
  );
  if (!guard.ok) return guard;

  const parsed = reviewTransactionSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: "Input persetujuan tidak valid." };

  const supabase = await createClient();
  const { data: tx, error } = await supabase
    .from("financial_transactions")
    .update({
      status: parsed.data.decision,
      approved_by: guard.context.userId,
      approved_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.transaction_id)
    .eq("status", "pending")
    .select("program_id, transaction_type")
    .maybeSingle();

  if (error)
    return { ok: false, error: `Gagal memperbarui status: ${error.message}` };
  if (!tx)
    return {
      ok: false,
      error: "Transaksi tidak ditemukan atau sudah diproses.",
    };

  if (
    parsed.data.decision === "approved" &&
    tx.transaction_type === "income" &&
    tx.program_id
  ) {
    const { data: sumRows } = await supabase
      .from("financial_transactions")
      .select("amount")
      .eq("program_id", tx.program_id)
      .eq("transaction_type", "income")
      .eq("status", "approved");

    const total = (sumRows ?? []).reduce(
      (acc, r) => acc + Number(r.amount || 0),
      0,
    );
    await supabase
      .from("programs")
      .update({ collected_amount: total })
      .eq("id", tx.program_id);
  }

  revalidatePath("/admin/keuangan");
  revalidatePath("/admin/laporan");
  revalidatePath("/admin/program");
  revalidatePath("/admin");
  revalidatePath("/transparansi");
  return { ok: true, data: undefined };
}
