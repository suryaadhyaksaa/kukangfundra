"use server";

import { revalidatePath } from "next/cache";
import { requireActionPermission } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { uploadAdminFile } from "@/lib/supabase/storage";
import {
  adminEventSchema,
  adminOfflineDonationSchema,
  adminOrderStatusSchema,
  adminProductSchema,
  adminProgramSchema,
  adminProgramUpdateSchema,
  adminServiceSchema,
  adminStockAdjustSchema,
  adminVariantSchema,
  slugify,
} from "@/lib/validations/admin";
import type { ActionResult } from "@/types/auth";

function getFile(formData: FormData, key: string): File | null {
  const f = formData.get(key);
  return f instanceof File && f.size > 0 ? f : null;
}

// -----------------------------------------------------------------------------
// 1. PROGRAM & PROGRAM UPDATES
// -----------------------------------------------------------------------------
export async function createProgramAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const guard = await requireActionPermission("programs:manage");
  if (!guard.ok) return guard;

  const name = String(formData.get("name") ?? "");
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const parsed = adminProgramSchema.safeParse({
    name,
    slug: rawSlug || slugify(name),
    category: formData.get("category"),
    short_summary: formData.get("short_summary") || undefined,
    description: formData.get("description"),
    target_amount: Number(formData.get("target_amount") ?? 0),
    start_date: formData.get("start_date"),
    end_date: formData.get("end_date") || undefined,
    status: formData.get("status") || "draft",
    is_published: formData.get("is_published") === "true",
    is_featured: formData.get("is_featured") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data program tidak valid.",
    };
  }

  let posterPath: string | null = null;
  const poster = getFile(formData, "poster_file");
  if (poster) {
    const up = await uploadAdminFile({
      file: poster,
      bucket: "public-assets",
      folder: "programs",
      imagesOnly: true,
      maxMb: 5,
    });
    if (!up.ok) return up;
    posterPath = up.path;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("programs")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug || slugify(parsed.data.name),
      category: parsed.data.category,
      short_summary: parsed.data.short_summary ?? null,
      description: parsed.data.description,
      target_amount: parsed.data.target_amount,
      start_date: parsed.data.start_date,
      end_date: parsed.data.end_date || null,
      poster_path: posterPath,
      status: parsed.data.status,
      is_published: parsed.data.is_published,
      is_featured: parsed.data.is_featured,
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: `Gagal membuat program: ${error?.message ?? "unknown"}`,
    };
  }

  revalidatePath("/admin/program");
  revalidatePath("/program");
  revalidatePath("/");
  return { ok: true, data: { id: data.id } };
}

export async function updateProgramStatusAction(input: {
  id: string;
  status: string;
  is_published: boolean;
  is_featured?: boolean;
}): Promise<ActionResult> {
  const guard = await requireActionPermission(
    ["programs:manage", "programs:update_assigned"],
    "any",
  );
  if (!guard.ok) return guard;

  const patch: {
    status: string;
    is_published: boolean;
    is_featured?: boolean;
  } = {
    status: input.status,
    is_published: input.is_published,
  };
  if (typeof input.is_featured === "boolean") {
    patch.is_featured = input.is_featured;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("programs")
    .update(patch)
    .eq("id", input.id);

  if (error)
    return {
      ok: false,
      error: `Gagal memperbarui status program: ${error.message}`,
    };

  revalidatePath("/admin/program");
  revalidatePath("/program");
  revalidatePath("/");
  return { ok: true, data: undefined };
}

export async function deleteProgramAction(input: {
  id: string;
}): Promise<ActionResult> {
  const guard = await requireActionPermission("programs:manage");
  if (!guard.ok) return guard;

  const id = input.id?.trim();
  if (!id) {
    return { ok: false, error: "ID program tidak valid." };
  }

  const supabase = await createClient();
  const { data: existing, error: fetchError } = await supabase
    .from("programs")
    .select("id, poster_path")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    return {
      ok: false,
      error: `Gagal memeriksa data program: ${fetchError.message}`,
    };
  }
  if (!existing) {
    return { ok: false, error: "Program tidak ditemukan atau sudah dihapus." };
  }

  const { error: deleteError } = await supabase
    .from("programs")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return {
      ok: false,
      error: `Gagal menghapus program: ${deleteError.message}`,
    };
  }

  if (existing.poster_path) {
    await supabase.storage
      .from("public-assets")
      .remove([existing.poster_path])
      .catch(() => null);
  }

  revalidatePath("/admin/program");
  revalidatePath("/program");
  revalidatePath("/donasi");
  revalidatePath("/");
  return { ok: true, data: undefined };
}

export async function createProgramUpdateAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission(
    ["programs:manage", "programs:update_assigned"],
    "any",
  );
  if (!guard.ok) return guard;

  const parsed = adminProgramUpdateSchema.safeParse({
    program_id: formData.get("program_id"),
    title: formData.get("title"),
    content: formData.get("content"),
    is_published: formData.get("is_published") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ?? "Data perkembangan tidak valid.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("program_updates").insert({
    program_id: parsed.data.program_id,
    title: parsed.data.title,
    content: parsed.data.content,
    is_published: parsed.data.is_published,
    published_at: parsed.data.is_published ? new Date().toISOString() : null,
  });

  if (error)
    return {
      ok: false,
      error: `Gagal menyimpan perkembangan: ${error.message}`,
    };

  revalidatePath("/admin/program");
  revalidatePath("/program");
  return { ok: true, data: undefined };
}

// -----------------------------------------------------------------------------
// 2. PRODUK MERCHANDISE, VARIAN & STOK
// -----------------------------------------------------------------------------
export async function createProductAction(
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const guard = await requireActionPermission("products:manage");
  if (!guard.ok) return guard;

  const name = String(formData.get("name") ?? "");
  const poDaysRaw = formData.get("po_estimated_days");
  const parsed = adminProductSchema.safeParse({
    program_id: formData.get("program_id") || "",
    name,
    slug: String(formData.get("slug") ?? "").trim() || slugify(name),
    category: formData.get("category"),
    description: formData.get("description"),
    base_price: Number(formData.get("base_price") ?? 0),
    is_pre_order: formData.get("is_pre_order") === "true",
    po_start_at: formData.get("po_start_at") || undefined,
    po_end_at: formData.get("po_end_at") || undefined,
    po_estimated_days: poDaysRaw ? Number(poDaysRaw) : undefined,
    status: formData.get("status") || "draft",
    is_featured: formData.get("is_featured") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data produk tidak valid.",
    };
  }

  let thumbnailPath: string | null = null;
  const thumb = getFile(formData, "thumbnail_file");
  if (thumb) {
    const up = await uploadAdminFile({
      file: thumb,
      bucket: "merchandise-images",
      folder: "products",
      imagesOnly: true,
      maxMb: 5,
    });
    if (!up.ok) return up;
    thumbnailPath = up.path;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      program_id: parsed.data.program_id || null,
      name: parsed.data.name,
      slug: parsed.data.slug || slugify(parsed.data.name),
      category: parsed.data.category,
      description: parsed.data.description,
      base_price: parsed.data.base_price,
      is_pre_order: parsed.data.is_pre_order,
      po_start_at: parsed.data.po_start_at
        ? new Date(parsed.data.po_start_at).toISOString()
        : null,
      po_end_at: parsed.data.po_end_at
        ? new Date(parsed.data.po_end_at).toISOString()
        : null,
      po_estimated_days: parsed.data.po_estimated_days ?? null,
      thumbnail_path: thumbnailPath,
      status: parsed.data.status,
      is_featured: parsed.data.is_featured,
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: `Gagal membuat produk: ${error?.message ?? "unknown"}`,
    };
  }

  revalidatePath("/admin/produk");
  revalidatePath("/produk");
  revalidatePath("/pre-order");
  return { ok: true, data: { id: data.id } };
}

export async function createVariantAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("products:manage");
  if (!guard.ok) return guard;

  const overrideRaw = formData.get("price_override");
  const parsed = adminVariantSchema.safeParse({
    product_id: formData.get("product_id"),
    sku: String(formData.get("sku") ?? "").toUpperCase(),
    variant_name: formData.get("variant_name"),
    size: formData.get("size") || undefined,
    color: formData.get("color") || undefined,
    price_override: overrideRaw ? Number(overrideRaw) : undefined,
    stock_quantity: Number(formData.get("stock_quantity") ?? 0),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data varian tidak valid.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("product_variants").insert({
    product_id: parsed.data.product_id,
    sku: parsed.data.sku,
    variant_name: parsed.data.variant_name,
    size: parsed.data.size ?? null,
    color: parsed.data.color ?? null,
    price_override: parsed.data.price_override ?? null,
    stock_quantity: parsed.data.stock_quantity,
    is_active: true,
  });

  if (error)
    return { ok: false, error: `Gagal menambah varian: ${error.message}` };

  revalidatePath("/admin/produk");
  revalidatePath("/admin/stok");
  revalidatePath("/produk");
  return { ok: true, data: undefined };
}

export async function adjustStockAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("inventory:manage");
  if (!guard.ok) return guard;

  const parsed = adminStockAdjustSchema.safeParse({
    variant_id: formData.get("variant_id"),
    adjustment_type: formData.get("adjustment_type"),
    quantity: Number(formData.get("quantity") ?? 0),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Penyesuaian stok tidak valid.",
    };
  }

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("product_variants")
    .select("id, stock_quantity")
    .eq("id", parsed.data.variant_id)
    .single();

  if (!current) return { ok: false, error: "Varian tidak ditemukan." };

  let nextStock = Number(current.stock_quantity);
  if (parsed.data.adjustment_type === "restock")
    nextStock += parsed.data.quantity;
  else if (parsed.data.adjustment_type === "deduct")
    nextStock -= parsed.data.quantity;
  else nextStock = parsed.data.quantity;

  if (nextStock < 0) {
    return { ok: false, error: "Stok akhir tidak boleh kurang dari 0." };
  }

  const { error } = await supabase
    .from("product_variants")
    .update({ stock_quantity: nextStock })
    .eq("id", parsed.data.variant_id);

  if (error)
    return { ok: false, error: `Gagal mengubah stok: ${error.message}` };

  revalidatePath("/admin/stok");
  revalidatePath("/admin/produk");
  revalidatePath("/produk");
  return { ok: true, data: undefined };
}

// -----------------------------------------------------------------------------
// 3. PESANAN & PENAWARAN LAYANAN
// -----------------------------------------------------------------------------
export async function updateOrderFulfillmentAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("orders:manage");
  if (!guard.ok) return guard;

  const quotedRaw = formData.get("quoted_total");
  const parsed = adminOrderStatusSchema.safeParse({
    order_id: formData.get("order_id"),
    fulfillment_status: formData.get("fulfillment_status"),
    quoted_total: quotedRaw ? Number(quotedRaw) : undefined,
    note: formData.get("note") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Status pesanan tidak valid.",
    };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("orders")
    .select("status_history")
    .eq("id", parsed.data.order_id)
    .single();

  const history = Array.isArray(existing?.status_history)
    ? existing.status_history
    : [];
  const nextHistory = [
    ...history,
    {
      status: parsed.data.fulfillment_status,
      at: new Date().toISOString(),
      by: guard.context.profile.full_name,
      note: parsed.data.note ?? null,
    },
  ];

  const patch: Record<string, unknown> = {
    fulfillment_status: parsed.data.fulfillment_status,
    status_history: nextHistory,
  };
  if (parsed.data.note) patch.notes = parsed.data.note;
  if (parsed.data.quoted_total !== undefined) {
    patch.subtotal_amount = parsed.data.quoted_total;
    patch.total_amount = parsed.data.quoted_total;
  }

  const { error } = await supabase
    .from("orders")
    .update(patch)
    .eq("id", parsed.data.order_id);

  if (error)
    return { ok: false, error: `Gagal memperbarui pesanan: ${error.message}` };

  revalidatePath("/admin/pesanan");
  revalidatePath("/admin/layanan");
  return { ok: true, data: undefined };
}

// -----------------------------------------------------------------------------
// 4. DONASI OFFLINE / TUNAI (tetap masuk status pending untuk verifikasi Bendahara)
// -----------------------------------------------------------------------------
export async function recordOfflineDonationAction(
  formData: FormData,
): Promise<ActionResult<{ donation_code: string }>> {
  const guard = await requireActionPermission("donations:manage");
  if (!guard.ok) return guard;

  const parsed = adminOfflineDonationSchema.safeParse({
    program_id: formData.get("program_id") || "",
    donor_name: formData.get("donor_name"),
    donor_email: formData.get("donor_email") || "",
    donor_phone: formData.get("donor_phone") || undefined,
    amount: Number(formData.get("amount") ?? 0),
    payment_method: formData.get("payment_method") || "cash",
    is_anonymous: formData.get("is_anonymous") === "true",
    message: formData.get("message") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data donasi tidak valid.",
    };
  }

  let proofPath: string | null = null;
  const proof = getFile(formData, "proof_file");
  if (proof) {
    const up = await uploadAdminFile({
      file: proof,
      bucket: "transaction-proofs",
      folder: "donations-offline",
      maxMb: 5,
    });
    if (!up.ok) return up;
    proofPath = up.path;
  }

  const supabase = await createClient();
  const { data: donation, error } = await supabase
    .from("donations")
    .insert({
      program_id: parsed.data.program_id || null,
      donor_name: parsed.data.donor_name,
      donor_email: parsed.data.donor_email || null,
      donor_phone: parsed.data.donor_phone || null,
      amount: parsed.data.amount,
      payment_method: parsed.data.payment_method,
      is_anonymous: parsed.data.is_anonymous,
      message: parsed.data.message || null,
      proof_file_path: proofPath,
      status: "pending",
    })
    .select("id, donation_code")
    .single();

  if (error || !donation) {
    return {
      ok: false,
      error: `Gagal mencatat donasi: ${error?.message ?? "unknown"}`,
    };
  }

  await supabase.from("payments").insert({
    source_type: "donation",
    donation_id: donation.id,
    payment_method: parsed.data.payment_method,
    amount: parsed.data.amount,
    payer_name: parsed.data.donor_name,
    proof_file_path: proofPath,
    paid_at: new Date().toISOString(),
    status: "pending",
  });

  revalidatePath("/admin/donasi");
  revalidatePath("/admin");
  return { ok: true, data: { donation_code: donation.donation_code } };
}

// -----------------------------------------------------------------------------
// 5. EVENT & ABSENSI PESERTA
// -----------------------------------------------------------------------------
export async function createEventAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("events:manage");
  if (!guard.ok) return guard;

  const title = String(formData.get("title") ?? "");
  const capRaw = formData.get("capacity");
  const parsed = adminEventSchema.safeParse({
    program_id: formData.get("program_id") || "",
    title,
    slug: String(formData.get("slug") ?? "").trim() || slugify(title),
    description: formData.get("description"),
    location: formData.get("location"),
    event_start_at: formData.get("event_start_at"),
    event_end_at: formData.get("event_end_at") || undefined,
    registration_open_at: formData.get("registration_open_at") || undefined,
    registration_close_at: formData.get("registration_close_at") || undefined,
    ticket_price: Number(formData.get("ticket_price") ?? 0),
    capacity: capRaw ? Number(capRaw) : undefined,
    status: formData.get("status") || "upcoming",
    is_published: formData.get("is_published") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data event tidak valid.",
    };
  }

  let posterPath: string | null = null;
  const poster = getFile(formData, "poster_file");
  if (poster) {
    const up = await uploadAdminFile({
      file: poster,
      bucket: "public-assets",
      folder: "events",
      imagesOnly: true,
      maxMb: 5,
    });
    if (!up.ok) return up;
    posterPath = up.path;
  }

  const supabase = await createClient();
  const { error } = await supabase.from("program_events").insert({
    program_id: parsed.data.program_id || null,
    title: parsed.data.title,
    slug: parsed.data.slug || slugify(parsed.data.title),
    description: parsed.data.description,
    location: parsed.data.location,
    event_start_at: new Date(parsed.data.event_start_at).toISOString(),
    event_end_at: parsed.data.event_end_at
      ? new Date(parsed.data.event_end_at).toISOString()
      : null,
    registration_open_at: parsed.data.registration_open_at
      ? new Date(parsed.data.registration_open_at).toISOString()
      : null,
    registration_close_at: parsed.data.registration_close_at
      ? new Date(parsed.data.registration_close_at).toISOString()
      : null,
    ticket_price: parsed.data.ticket_price,
    capacity: parsed.data.capacity ?? null,
    poster_path: posterPath,
    status: parsed.data.status,
    is_published: parsed.data.is_published,
  });

  if (error)
    return { ok: false, error: `Gagal membuat event: ${error.message}` };

  revalidatePath("/admin/event");
  revalidatePath("/event");
  return { ok: true, data: undefined };
}

export async function updateEventRegistrationStatusAction(input: {
  id: string;
  registration_status: "pending" | "confirmed" | "attended" | "cancelled";
}): Promise<ActionResult> {
  const guard = await requireActionPermission(
    ["events:manage", "events:manage_assigned"],
    "any",
  );
  if (!guard.ok) return guard;

  const supabase = await createClient();
  const { error } = await supabase
    .from("event_registrations")
    .update({ registration_status: input.registration_status })
    .eq("id", input.id);

  if (error)
    return {
      ok: false,
      error: `Gagal mengubah status peserta: ${error.message}`,
    };

  revalidatePath("/admin/event");
  return { ok: true, data: undefined };
}

// -----------------------------------------------------------------------------
// 6. USAHA & JASA (SERVICES)
// -----------------------------------------------------------------------------
export async function createServiceAction(
  formData: FormData,
): Promise<ActionResult> {
  const guard = await requireActionPermission("services:manage");
  if (!guard.ok) return guard;

  const name = String(formData.get("name") ?? "");
  const priceRaw = formData.get("base_price");
  const parsed = adminServiceSchema.safeParse({
    program_id: formData.get("program_id") || "",
    name,
    slug: String(formData.get("slug") ?? "").trim() || slugify(name),
    category: formData.get("category"),
    description: formData.get("description"),
    pricing_type: formData.get("pricing_type") || "starting_from",
    base_price: priceRaw ? Number(priceRaw) : undefined,
    estimated_duration: formData.get("estimated_duration") || undefined,
    is_active: formData.get("is_active") === "true",
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data layanan tidak valid.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("services").insert({
    program_id: parsed.data.program_id || null,
    name: parsed.data.name,
    slug: parsed.data.slug || slugify(parsed.data.name),
    category: parsed.data.category,
    description: parsed.data.description,
    pricing_type: parsed.data.pricing_type,
    base_price:
      parsed.data.pricing_type === "custom_quote"
        ? null
        : (parsed.data.base_price ?? 0),
    estimated_duration: parsed.data.estimated_duration ?? null,
    is_active: parsed.data.is_active,
  });

  if (error)
    return { ok: false, error: `Gagal menambah layanan: ${error.message}` };

  revalidatePath("/admin/layanan");
  revalidatePath("/layanan");
  return { ok: true, data: undefined };
}

export async function toggleServiceActiveAction(input: {
  id: string;
  is_active: boolean;
}): Promise<ActionResult> {
  const guard = await requireActionPermission("services:manage");
  if (!guard.ok) return guard;

  const supabase = await createClient();
  const { error } = await supabase
    .from("services")
    .update({ is_active: input.is_active })
    .eq("id", input.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/layanan");
  revalidatePath("/layanan");
  return { ok: true, data: undefined };
}
