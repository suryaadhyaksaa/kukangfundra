"use server";

import { revalidatePath } from "next/cache";
import { requireActionPermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { createClient } from "@/lib/supabase/server";
import {
  uploadAdminFile,
  type StorageBucketName,
} from "@/lib/supabase/storage";
import {
  adminDocumentSchema,
  adminSponsorSchema,
  adminSponsorshipDealSchema,
  adminSponsorshipPackageSchema,
} from "@/lib/validations/admin";
import type { ActionResult } from "@/types/auth";

function getFile(formData: FormData, key: string): File | null {
  const f = formData.get(key);
  return f instanceof File && f.size > 0 ? f : null;
}

export async function createSponsorAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("sponsors:manage");
  if (!guard.ok) return guard;

  const parsed = adminSponsorSchema.safeParse({
    company_name: formData.get("company_name"),
    industry: formData.get("industry") || undefined,
    contact_person: formData.get("contact_person"),
    contact_email: formData.get("contact_email"),
    contact_phone: formData.get("contact_phone"),
    website_url: formData.get("website_url") || "",
    status: formData.get("status") || "lead",
    allow_public_display: formData.get("allow_public_display") === "true",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data sponsor tidak valid.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("sponsors").insert({
    company_name: parsed.data.company_name,
    industry: parsed.data.industry ?? null,
    contact_person: parsed.data.contact_person,
    contact_email: parsed.data.contact_email,
    contact_phone: parsed.data.contact_phone,
    website_url: parsed.data.website_url || null,
    status: parsed.data.status,
    allow_public_display: parsed.data.allow_public_display,
    notes: parsed.data.notes ?? null,
  });

  if (error)
    return { ok: false, error: `Gagal menyimpan sponsor: ${error.message}` };

  revalidatePath("/admin/sponsorship");
  revalidatePath("/sponsorship");
  return { ok: true, data: undefined };
}

export async function updateSponsorStatusAction(input: {
  id: string;
  status: string;
  allow_public_display: boolean;
}): Promise<ActionResult> {
  const guard = await requireActionPermission("sponsors:manage");
  if (!guard.ok) return guard;

  const supabase = await createClient();
  const { error } = await supabase
    .from("sponsors")
    .update({
      status: input.status,
      allow_public_display: input.allow_public_display,
    })
    .eq("id", input.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/sponsorship");
  revalidatePath("/sponsorship");
  return { ok: true, data: undefined };
}

export async function createSponsorshipPackageAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("sponsors:manage");
  if (!guard.ok) return guard;

  const maxRaw = formData.get("max_amount");
  const quotaRaw = formData.get("quota");
  const parsed = adminSponsorshipPackageSchema.safeParse({
    code: String(formData.get("code") ?? "").toUpperCase(),
    name: formData.get("name"),
    min_amount: Number(formData.get("min_amount") ?? 0),
    max_amount: maxRaw ? Number(maxRaw) : undefined,
    description: formData.get("description") || undefined,
    benefits_text: formData.get("benefits_text") || undefined,
    quota: quotaRaw ? Number(quotaRaw) : undefined,
    sort_order: Number(formData.get("sort_order") ?? 1),
    is_active: formData.get("is_active") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data paket tidak valid.",
    };
  }

  let proposalPath: string | null = null;
  const proposal = getFile(formData, "proposal_file");
  if (proposal) {
    const up = await uploadAdminFile({
      file: proposal,
      bucket: "sponsorship-documents",
      folder: "proposals",
      maxMb: 10,
    });
    if (!up.ok) return up;
    proposalPath = up.path;
  }

  const benefits = (parsed.data.benefits_text ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const supabase = await createClient();
  const { error } = await supabase.from("sponsorship_packages").insert({
    code: parsed.data.code,
    name: parsed.data.name,
    min_amount: parsed.data.min_amount,
    max_amount: parsed.data.max_amount ?? null,
    description: parsed.data.description ?? null,
    benefits,
    proposal_path: proposalPath,
    quota: parsed.data.quota ?? null,
    sort_order: parsed.data.sort_order,
    is_active: parsed.data.is_active,
  });

  if (error)
    return { ok: false, error: `Gagal membuat paket: ${error.message}` };

  revalidatePath("/admin/sponsorship");
  revalidatePath("/sponsorship");
  return { ok: true, data: undefined };
}

export async function createSponsorshipDealAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("sponsors:manage");
  if (!guard.ok) return guard;

  const parsed = adminSponsorshipDealSchema.safeParse({
    sponsor_id: formData.get("sponsor_id"),
    package_id: formData.get("package_id") || "",
    program_id: formData.get("program_id") || "",
    title: formData.get("title"),
    committed_amount: Number(formData.get("committed_amount") ?? 0),
    deal_status: formData.get("deal_status") || "proposal",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data deal tidak valid.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("sponsorship_deals").insert({
    sponsor_id: parsed.data.sponsor_id,
    package_id: parsed.data.package_id || null,
    program_id: parsed.data.program_id || null,
    title: parsed.data.title,
    committed_amount: parsed.data.committed_amount,
    paid_amount: 0,
    deal_status: parsed.data.deal_status,
    notes: parsed.data.notes ?? null,
  });

  if (error)
    return { ok: false, error: `Gagal menyimpan deal: ${error.message}` };

  revalidatePath("/admin/sponsorship");
  return { ok: true, data: undefined };
}

export async function uploadArchiveDocumentAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("documents:manage");
  if (!guard.ok) return guard;

  const parsed = adminDocumentSchema.safeParse({
    title: formData.get("title"),
    document_type: formData.get("document_type"),
    description: formData.get("description") || undefined,
    period_label: formData.get("period_label") || undefined,
    visibility: formData.get("visibility") || "internal",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Metadata dokumen tidak valid.",
    };
  }

  if (
    parsed.data.visibility === "restricted" &&
    !hasPermission(guard.context.permissions, "documents:view_restricted")
  ) {
    return {
      ok: false,
      error:
        "Role Anda tidak dapat mengunggah dokumen berklasifikasi restricted.",
    };
  }

  const file = getFile(formData, "document_file");
  if (!file) return { ok: false, error: "Pilih file dokumen untuk diunggah." };

  const bucket: StorageBucketName =
    parsed.data.visibility === "public" ? "public-assets" : "private-documents";

  const up = await uploadAdminFile({
    file,
    bucket,
    folder: `documents/${parsed.data.visibility}`,
    maxMb: 10,
  });
  if (!up.ok) return up;

  const supabase = await createClient();
  const { error } = await supabase.from("documents").insert({
    title: parsed.data.title,
    document_type: parsed.data.document_type,
    description: parsed.data.description ?? null,
    period_label: parsed.data.period_label ?? null,
    bucket_name: bucket,
    file_path: up.path,
    mime_type: up.mimeType,
    file_size_bytes: up.sizeBytes,
    visibility: parsed.data.visibility,
  });

  if (error)
    return { ok: false, error: `Gagal mencatat arsip: ${error.message}` };

  revalidatePath("/admin/dokumen");
  revalidatePath("/transparansi");
  return { ok: true, data: undefined };
}
