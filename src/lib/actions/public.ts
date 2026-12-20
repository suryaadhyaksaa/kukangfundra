"use server";

import { revalidatePath } from "next/cache";
import {
  createAdminClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { uploadPrivateFile } from "@/lib/supabase/storage";
import {
  publicContactSchema,
  publicDonationSchema,
  publicEventRegistrationSchema,
  publicOrderSchema,
  publicServiceRequestSchema,
  publicSponsorshipSchema,
  transactionLookupSchema,
  type PublicContactInput,
  type PublicSponsorshipInput,
} from "@/lib/validations/public";

export type PublicActionResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function getFileOrNull(formData: FormData, key: string): File | null {
  const entry = formData.get(key);
  if (entry instanceof File && entry.size > 0) return entry;
  return null;
}

// -----------------------------------------------------------------------------
// 1. Pesanan Merchandise & Pre-Order (dengan snapshot harga & opsi bukti bayar)
// -----------------------------------------------------------------------------
export async function submitPublicOrderAction(formData: FormData): Promise<
  PublicActionResult<{
    order_code: string;
    total_amount: number;
    payment_status: string;
    payment_code: string | null;
  }>
> {
  if (!isServiceRoleConfigured()) {
    return {
      ok: false,
      error: "Layanan pemesanan belum terkonfigurasi di server.",
    };
  }

  const parsed = publicOrderSchema.safeParse({
    order_type: formData.get("order_type"),
    product_id: formData.get("product_id"),
    variant_id: formData.get("variant_id"),
    quantity: Number(formData.get("quantity")),
    customer_name: formData.get("customer_name"),
    customer_email: formData.get("customer_email"),
    customer_phone: formData.get("customer_phone"),
    shipping_address: formData.get("shipping_address"),
    notes: formData.get("notes") || undefined,
    payment_method: formData.get("payment_method") || "bank_transfer",
    payer_name: formData.get("payer_name") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data pesanan tidak valid.",
    };
  }

  const input = parsed.data;
  const admin = createAdminClient();

  const { data: product } = await admin
    .from("products")
    .select(
      "id, program_id, name, base_price, is_pre_order, po_start_at, po_end_at, status",
    )
    .eq("id", input.product_id)
    .eq("status", "active")
    .maybeSingle();

  if (!product) {
    return {
      ok: false,
      error: "Produk tidak tersedia atau sedang tidak aktif.",
    };
  }

  if (input.order_type === "pre_order") {
    if (!product.is_pre_order || !product.po_start_at || !product.po_end_at) {
      return { ok: false, error: "Produk ini tidak dibuka untuk pre-order." };
    }
    const now = Date.now();
    const start = new Date(product.po_start_at).getTime();
    const end = new Date(product.po_end_at).getTime();
    if (now < start || now > end) {
      return {
        ok: false,
        error: "Periode pre-order produk ini belum dibuka atau sudah berakhir.",
      };
    }
  } else if (product.is_pre_order) {
    return {
      ok: false,
      error: "Produk ini khusus pre-order. Pesan melalui halaman Pre-Order.",
    };
  }

  const { data: variant } = await admin
    .from("product_variants")
    .select(
      "id, product_id, sku, variant_name, price_override, stock_quantity, is_active",
    )
    .eq("id", input.variant_id)
    .eq("product_id", product.id)
    .eq("is_active", true)
    .maybeSingle();

  if (!variant) {
    return { ok: false, error: "Varian produk tidak ditemukan atau nonaktif." };
  }

  if (
    input.order_type === "merchandise" &&
    variant.stock_quantity < input.quantity
  ) {
    return {
      ok: false,
      error: `Stok varian ${variant.variant_name} tidak cukup (tersisa ${variant.stock_quantity}).`,
    };
  }

  const proofFile = getFileOrNull(formData, "proof_file");
  let proofPath: string | null = null;
  if (proofFile) {
    const upload = await uploadPrivateFile({
      file: proofFile,
      bucket: "transaction-proofs",
      folder: "orders",
      kind: "proof",
    });
    if (!upload.ok) return upload;
    proofPath = upload.path;
  }

  // Harga otoritatif selalu dihitung di server
  const unitPrice = Number(variant.price_override ?? product.base_price);
  const totalAmount = unitPrice * input.quantity;
  const initialPaymentStatus = proofPath ? "pending_verification" : "unpaid";

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      order_type: input.order_type,
      program_id: product.program_id,
      customer_name: input.customer_name,
      customer_email: input.customer_email,
      customer_phone: input.customer_phone,
      shipping_address: input.shipping_address,
      subtotal_amount: totalAmount,
      discount_amount: 0,
      shipping_amount: 0,
      total_amount: totalAmount,
      payment_status: initialPaymentStatus,
      fulfillment_status: "awaiting_payment",
      notes: input.notes ?? null,
      status_history: [
        { status: "created", at: new Date().toISOString(), by: "public_form" },
      ],
    })
    .select("id, order_code")
    .single();

  if (orderError || !order) {
    if (proofPath)
      await admin.storage.from("transaction-proofs").remove([proofPath]);
    return { ok: false, error: "Gagal menyimpan pesanan. Silakan coba lagi." };
  }

  const { error: itemError } = await admin.from("order_items").insert({
    order_id: order.id,
    product_variant_id: variant.id,
    item_name_snapshot: product.name,
    variant_label_snapshot: variant.variant_name,
    sku_snapshot: variant.sku,
    unit_price_snapshot: unitPrice,
    quantity: input.quantity,
  });

  if (itemError) {
    await admin.from("orders").delete().eq("id", order.id);
    if (proofPath)
      await admin.storage.from("transaction-proofs").remove([proofPath]);
    return { ok: false, error: "Gagal menyimpan detail item pesanan." };
  }

  let paymentCode: string | null = null;
  if (proofPath) {
    const { data: payment, error: payError } = await admin
      .from("payments")
      .insert({
        source_type: "order",
        order_id: order.id,
        payment_method: input.payment_method,
        amount: totalAmount,
        payer_name: input.payer_name || input.customer_name,
        proof_file_path: proofPath,
        paid_at: new Date().toISOString(),
        status: "pending",
      })
      .select("payment_code")
      .single();

    if (payError || !payment) {
      await admin.from("orders").delete().eq("id", order.id);
      await admin.storage.from("transaction-proofs").remove([proofPath]);
      return { ok: false, error: "Gagal mencatat bukti pembayaran pesanan." };
    }
    paymentCode = payment.payment_code;
  }

  return {
    ok: true,
    data: {
      order_code: order.order_code,
      total_amount: totalAmount,
      payment_status: initialPaymentStatus,
      payment_code: paymentCode,
    },
  };
}

// -----------------------------------------------------------------------------
// 2. Donasi Publik (wajib upload bukti transfer; status selalu pending)
// -----------------------------------------------------------------------------
export async function submitDonationAction(formData: FormData): Promise<
  PublicActionResult<{
    donation_code: string;
    payment_code: string;
    amount: number;
  }>
> {
  if (!isServiceRoleConfigured()) {
    return {
      ok: false,
      error: "Layanan donasi belum terkonfigurasi di server.",
    };
  }

  const parsed = publicDonationSchema.safeParse({
    program_id: formData.get("program_id") || "",
    amount: Number(formData.get("amount")),
    donor_name: formData.get("donor_name"),
    donor_email: formData.get("donor_email") || "",
    donor_phone: formData.get("donor_phone") || undefined,
    is_anonymous: formData.get("is_anonymous") === "true",
    payment_method: formData.get("payment_method") || "bank_transfer",
    message: formData.get("message") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data donasi tidak valid.",
    };
  }

  const proofFile = getFileOrNull(formData, "proof_file");
  if (!proofFile) {
    return {
      ok: false,
      error: "Bukti transfer wajib diunggah untuk pencatatan donasi.",
    };
  }

  const input = parsed.data;
  const admin = createAdminClient();

  let programId: string | null = null;
  if (input.program_id) {
    const { data: prog } = await admin
      .from("programs")
      .select("id")
      .eq("id", input.program_id)
      .eq("is_published", true)
      .eq("status", "active")
      .maybeSingle();

    if (!prog) {
      return {
        ok: false,
        error: "Program tujuan donasi tidak ditemukan atau sudah berakhir.",
      };
    }
    programId = prog.id;
  }

  const upload = await uploadPrivateFile({
    file: proofFile,
    bucket: "transaction-proofs",
    folder: "donations",
    kind: "proof",
  });
  if (!upload.ok) return upload;

  const { data: donation, error: donError } = await admin
    .from("donations")
    .insert({
      program_id: programId,
      donor_name: input.donor_name,
      donor_email: input.donor_email || null,
      donor_phone: input.donor_phone || null,
      is_anonymous: input.is_anonymous,
      amount: input.amount,
      message: input.message || null,
      payment_method: input.payment_method,
      proof_file_path: upload.path,
      status: "pending",
    })
    .select("id, donation_code")
    .single();

  if (donError || !donation) {
    await admin.storage.from("transaction-proofs").remove([upload.path]);
    return { ok: false, error: "Gagal menyimpan data donasi." };
  }

  const { data: payment, error: payError } = await admin
    .from("payments")
    .insert({
      source_type: "donation",
      donation_id: donation.id,
      payment_method: input.payment_method,
      amount: input.amount,
      payer_name: input.donor_name,
      proof_file_path: upload.path,
      paid_at: new Date().toISOString(),
      status: "pending",
    })
    .select("payment_code")
    .single();

  if (payError || !payment) {
    await admin.from("donations").delete().eq("id", donation.id);
    await admin.storage.from("transaction-proofs").remove([upload.path]);
    return { ok: false, error: "Gagal membuat kode pembayaran donasi." };
  }

  return {
    ok: true,
    data: {
      donation_code: donation.donation_code,
      payment_code: payment.payment_code,
      amount: input.amount,
    },
  };
}

// -----------------------------------------------------------------------------
// 3. Pengajuan Sponsorship (lead masuk ke sponsors + opsional inquiry deal)
// -----------------------------------------------------------------------------
export async function submitSponsorshipInquiryAction(
  values: PublicSponsorshipInput,
): Promise<
  PublicActionResult<{ company_name: string; deal_code: string | null }>
> {
  if (!isServiceRoleConfigured()) {
    return {
      ok: false,
      error: "Layanan pengajuan sponsorship belum terkonfigurasi.",
    };
  }

  const parsed = publicSponsorshipSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data pengajuan tidak valid.",
    };
  }

  const input = parsed.data;
  const admin = createAdminClient();

  let packageRow: { id: string; name: string; min_amount: number } | null =
    null;
  if (input.package_id) {
    const { data: pkg } = await admin
      .from("sponsorship_packages")
      .select("id, name, min_amount")
      .eq("id", input.package_id)
      .eq("is_active", true)
      .maybeSingle();
    if (!pkg) return { ok: false, error: "Paket sponsorship tidak ditemukan." };
    packageRow = {
      id: pkg.id,
      name: pkg.name,
      min_amount: Number(pkg.min_amount),
    };
  }

  const { data: sponsor, error: sponsorError } = await admin
    .from("sponsors")
    .insert({
      company_name: input.company_name,
      industry: input.industry || null,
      contact_person: input.contact_person,
      contact_email: input.contact_email,
      contact_phone: input.contact_phone,
      website_url: input.website_url || null,
      allow_public_display: input.allow_public_display,
      status: "lead",
      notes: input.notes,
      communication_log: [
        {
          at: new Date().toISOString(),
          channel: "public_form",
          summary: `Pengajuan baru dari website publik (${packageRow?.name ?? "Custom"}).`,
        },
      ],
    })
    .select("id")
    .single();

  if (sponsorError || !sponsor) {
    return { ok: false, error: "Gagal mengirim pengajuan sponsorship." };
  }

  // Sesuai CHECK committed_amount > 0 pada tabel sponsorship_deals
  const committedEstimate = Number(
    input.estimated_budget || packageRow?.min_amount || 0,
  );
  let dealCode: string | null = null;

  if (committedEstimate > 0) {
    const { data: deal } = await admin
      .from("sponsorship_deals")
      .insert({
        sponsor_id: sponsor.id,
        package_id: packageRow?.id ?? null,
        program_id: input.program_id || null,
        title: `Pengajuan Sponsorship — ${input.company_name}`,
        committed_amount: committedEstimate,
        paid_amount: 0,
        deal_status: "inquiry",
        notes: input.notes,
      })
      .select("deal_code")
      .single();

    dealCode = deal?.deal_code ?? null;
  }

  return {
    ok: true,
    data: { company_name: input.company_name, deal_code: dealCode },
  };
}

// -----------------------------------------------------------------------------
// 4. Pendaftaran Event Fundraising (tiket gratis langsung confirmed; berbayar pending)
// -----------------------------------------------------------------------------
export async function submitEventRegistrationAction(
  formData: FormData,
): Promise<
  PublicActionResult<{
    registration_code: string;
    total_amount: number;
    payment_status: string;
    registration_status: string;
  }>
> {
  if (!isServiceRoleConfigured()) {
    return {
      ok: false,
      error: "Layanan pendaftaran event belum terkonfigurasi.",
    };
  }

  const parsed = publicEventRegistrationSchema.safeParse({
    event_id: formData.get("event_id"),
    participant_name: formData.get("participant_name"),
    participant_email: formData.get("participant_email"),
    participant_phone: formData.get("participant_phone"),
    institution: formData.get("institution") || undefined,
    ticket_quantity: Number(formData.get("ticket_quantity")),
    payment_method: formData.get("payment_method") || "bank_transfer",
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid.",
    };
  }

  const input = parsed.data;
  const admin = createAdminClient();

  const { data: event } = await admin
    .from("program_events")
    .select(
      "id, title, ticket_price, capacity, status, is_published, registration_open_at, registration_close_at",
    )
    .eq("id", input.event_id)
    .eq("is_published", true)
    .in("status", ["upcoming", "ongoing"])
    .maybeSingle();

  if (!event) {
    return {
      ok: false,
      error: "Event tidak tersedia atau pendaftaran sudah ditutup.",
    };
  }

  const now = Date.now();
  if (
    event.registration_open_at &&
    now < new Date(event.registration_open_at).getTime()
  ) {
    return { ok: false, error: "Pendaftaran event ini belum dibuka." };
  }
  if (
    event.registration_close_at &&
    now > new Date(event.registration_close_at).getTime()
  ) {
    return {
      ok: false,
      error: "Periode pendaftaran event ini sudah berakhir.",
    };
  }

  if (event.capacity !== null) {
    const { data: confirmedRows } = await admin
      .from("event_registrations")
      .select("ticket_quantity")
      .eq("event_id", event.id)
      .in("registration_status", ["confirmed", "attended"]);

    const used = (confirmedRows ?? []).reduce(
      (sum, row) => sum + Number(row.ticket_quantity ?? 0),
      0,
    );
    if (used + input.ticket_quantity > event.capacity) {
      return {
        ok: false,
        error: `Kuota event tidak mencukupi (tersisa ${Math.max(0, event.capacity - used)} kursi).`,
      };
    }
  }

  const unitPrice = Number(event.ticket_price);
  const totalAmount = unitPrice * input.ticket_quantity;
  const isFree = unitPrice === 0;

  let proofPath: string | null = null;
  if (!isFree) {
    const proofFile = getFileOrNull(formData, "proof_file");
    if (proofFile) {
      const upload = await uploadPrivateFile({
        file: proofFile,
        bucket: "transaction-proofs",
        folder: "events",
        kind: "proof",
      });
      if (!upload.ok) return upload;
      proofPath = upload.path;
    }
  }

  const paymentStatus = isFree
    ? "free"
    : proofPath
      ? "pending_verification"
      : "unpaid";
  const registrationStatus = isFree ? "confirmed" : "pending";

  const { data: reg, error: regError } = await admin
    .from("event_registrations")
    .insert({
      event_id: event.id,
      participant_name: input.participant_name,
      participant_email: input.participant_email,
      participant_phone: input.participant_phone,
      institution: input.institution || null,
      ticket_quantity: input.ticket_quantity,
      unit_price_snapshot: unitPrice,
      payment_status: paymentStatus,
      registration_status: registrationStatus,
      notes: input.notes || null,
    })
    .select("id, registration_code")
    .single();

  if (regError || !reg) {
    if (proofPath)
      await admin.storage.from("transaction-proofs").remove([proofPath]);
    return { ok: false, error: "Gagal menyimpan pendaftaran event." };
  }

  if (proofPath && !isFree) {
    const { error: payError } = await admin.from("payments").insert({
      source_type: "event_registration",
      event_registration_id: reg.id,
      payment_method: input.payment_method,
      amount: totalAmount,
      payer_name: input.participant_name,
      proof_file_path: proofPath,
      paid_at: new Date().toISOString(),
      status: "pending",
    });

    if (payError) {
      await admin.from("event_registrations").delete().eq("id", reg.id);
      await admin.storage.from("transaction-proofs").remove([proofPath]);
      return { ok: false, error: "Gagal menyimpan bukti pembayaran tiket." };
    }
  }

  return {
    ok: true,
    data: {
      registration_code: reg.registration_code,
      total_amount: totalAmount,
      payment_status: paymentStatus,
      registration_status: registrationStatus,
    },
  };
}

// -----------------------------------------------------------------------------
// 5. Permintaan Usaha & Jasa (upload brief ke private-documents)
// -----------------------------------------------------------------------------
export async function submitServiceRequestAction(
  formData: FormData,
): Promise<
  PublicActionResult<{
    order_code: string;
    pricing_type: string;
    estimated_amount: number;
  }>
> {
  if (!isServiceRoleConfigured()) {
    return {
      ok: false,
      error: "Layanan permintaan jasa belum terkonfigurasi.",
    };
  }

  const parsed = publicServiceRequestSchema.safeParse({
    service_id: formData.get("service_id"),
    customer_name: formData.get("customer_name"),
    customer_email: formData.get("customer_email"),
    customer_phone: formData.get("customer_phone"),
    service_notes: formData.get("service_notes"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data permintaan tidak valid.",
    };
  }

  const input = parsed.data;
  const admin = createAdminClient();

  const { data: service } = await admin
    .from("services")
    .select("id, program_id, name, pricing_type, base_price, is_active")
    .eq("id", input.service_id)
    .eq("is_active", true)
    .maybeSingle();

  if (!service) {
    return { ok: false, error: "Layanan tidak tersedia." };
  }

  const briefFile = getFileOrNull(formData, "brief_file");
  let briefPath: string | null = null;
  if (briefFile) {
    const upload = await uploadPrivateFile({
      file: briefFile,
      bucket: "private-documents",
      folder: "service-briefs",
      kind: "brief",
    });
    if (!upload.ok) return upload;
    briefPath = upload.path;
  }

  const unitPrice =
    service.pricing_type === "custom_quote"
      ? 0
      : Number(service.base_price ?? 0);

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      order_type: "service",
      program_id: service.program_id,
      service_id: service.id,
      customer_name: input.customer_name,
      customer_email: input.customer_email,
      customer_phone: input.customer_phone,
      brief_file_path: briefPath,
      service_notes: input.service_notes,
      subtotal_amount: unitPrice,
      discount_amount: 0,
      shipping_amount: 0,
      total_amount: unitPrice,
      payment_status: "unpaid",
      fulfillment_status: "in_quote",
      status_history: [
        { status: "in_quote", at: new Date().toISOString(), by: "public_form" },
      ],
    })
    .select("id, order_code")
    .single();

  if (orderError || !order) {
    if (briefPath)
      await admin.storage.from("private-documents").remove([briefPath]);
    return { ok: false, error: "Gagal mengirim permintaan layanan." };
  }

  const { error: itemError } = await admin.from("order_items").insert({
    order_id: order.id,
    service_id: service.id,
    item_name_snapshot: service.name,
    unit_price_snapshot: unitPrice,
    quantity: 1,
  });

  if (itemError) {
    await admin.from("orders").delete().eq("id", order.id);
    if (briefPath)
      await admin.storage.from("private-documents").remove([briefPath]);
    return { ok: false, error: "Gagal mencatat detail layanan." };
  }

  return {
    ok: true,
    data: {
      order_code: order.order_code,
      pricing_type: service.pricing_type,
      estimated_amount: unitPrice,
    },
  };
}

// -----------------------------------------------------------------------------
// 6. Pesan Kontak Publik (langsung via RLS contact_messages_insert_public)
// -----------------------------------------------------------------------------
export async function submitContactMessageAction(
  values: PublicContactInput,
): Promise<PublicActionResult<{ submitted: true }>> {
  if (!isSupabaseConfigured()) {
    return { ok: false, error: "Database belum terkonfigurasi." };
  }

  const parsed = publicContactSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data pesan tidak valid.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert({
    sender_name: parsed.data.sender_name,
    sender_email: parsed.data.sender_email,
    sender_phone: parsed.data.sender_phone || null,
    subject: parsed.data.subject,
    message: parsed.data.message,
    status: "unread",
  });

  if (error) {
    return {
      ok: false,
      error: "Gagal mengirim pesan. Pastikan koneksi Supabase aktif.",
    };
  }

  revalidatePath("/admin");
  return { ok: true, data: { submitted: true } };
}

// -----------------------------------------------------------------------------
// 7. Cek Status Kode Transaksi Publik (wajib cocok kode + email; bebas PII!)
// -----------------------------------------------------------------------------
export async function lookupTransactionStatusAction(values: {
  code: string;
  email: string;
}): Promise<
  PublicActionResult<{
    code: string;
    kind: string;
    amount: number;
    payment_status: string;
    progress_status: string;
    created_at: string;
  }>
> {
  if (!isServiceRoleConfigured()) {
    return { ok: false, error: "Fitur pelacakan status belum terkonfigurasi." };
  }

  const parsed = transactionLookupSchema.safeParse(values);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Format pencarian tidak valid.",
    };
  }

  const { code, email } = parsed.data;
  const normalizedEmail = email.toLowerCase();
  const admin = createAdminClient();

  if (code.startsWith("ORD-")) {
    const { data } = await admin
      .from("orders")
      .select(
        "order_code, order_type, customer_email, total_amount, payment_status, fulfillment_status, created_at",
      )
      .eq("order_code", code)
      .maybeSingle();

    if (!data || data.customer_email.toLowerCase() !== normalizedEmail) {
      return {
        ok: false,
        error: "Transaksi tidak ditemukan atau email tidak cocok.",
      };
    }
    return {
      ok: true,
      data: {
        code: data.order_code,
        kind:
          data.order_type === "pre_order"
            ? "Pre-Order"
            : data.order_type === "service"
              ? "Usaha & Jasa"
              : "Merchandise",
        amount: Number(data.total_amount),
        payment_status: data.payment_status,
        progress_status: data.fulfillment_status,
        created_at: data.created_at,
      },
    };
  }

  if (code.startsWith("DON-")) {
    const { data } = await admin
      .from("donations")
      .select("donation_code, donor_email, amount, status, created_at")
      .eq("donation_code", code)
      .maybeSingle();

    if (
      !data ||
      !data.donor_email ||
      data.donor_email.toLowerCase() !== normalizedEmail
    ) {
      return {
        ok: false,
        error: "Donasi tidak ditemukan atau email tidak cocok.",
      };
    }
    return {
      ok: true,
      data: {
        code: data.donation_code,
        kind: "Donasi",
        amount: Number(data.amount),
        payment_status: data.status,
        progress_status: data.status,
        created_at: data.created_at,
      },
    };
  }

  const { data } = await admin
    .from("event_registrations")
    .select(
      "registration_code, participant_email, total_amount, payment_status, registration_status, created_at",
    )
    .eq("registration_code", code)
    .maybeSingle();

  if (!data || data.participant_email.toLowerCase() !== normalizedEmail) {
    return {
      ok: false,
      error: "Pendaftaran event tidak ditemukan atau email tidak cocok.",
    };
  }
  return {
    ok: true,
    data: {
      code: data.registration_code,
      kind: "Pendaftaran Event",
      amount: Number(data.total_amount),
      payment_status: data.payment_status,
      progress_status: data.registration_status,
      created_at: data.created_at,
    },
  };
}
