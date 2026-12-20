import { createClient } from "@/lib/supabase/server";

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export async function getAdminDashboardData(opts: {
  canViewFinance: boolean;
  canVerifyPayments: boolean;
  canViewAudit: boolean;
}) {
  const supabase = await createClient();

  const [
    programsRes,
    lowStockRes,
    kpiRes,
    monthlyRes,
    pendingPayRes,
    auditRes,
    unreadMsgRes,
  ] = await Promise.all([
    supabase
      .from("programs")
      .select("id, name, status, target_amount, collected_amount")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("product_variants")
      .select("id, sku, variant_name, stock_quantity, products ( name )")
      .eq("is_active", true)
      .lte("stock_quantity", 5)
      .order("stock_quantity", { ascending: true })
      .limit(8),
    opts.canViewFinance
      ? supabase.from("v_admin_dashboard_kpi").select("*").maybeSingle()
      : Promise.resolve({ data: null }),
    opts.canViewFinance
      ? supabase
          .from("v_public_monthly_cashflow")
          .select("*")
          .order("month_start", { ascending: true })
      : Promise.resolve({ data: [] }),
    opts.canVerifyPayments
      ? supabase
          .from("payments")
          .select(
            "id, payment_code, source_type, payer_name, amount, payment_method, status, created_at",
          )
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(6)
      : Promise.resolve({ data: [] }),
    opts.canViewAudit
      ? supabase
          .from("audit_logs")
          .select("id, action, table_name, created_at")
          .order("created_at", { ascending: false })
          .limit(8)
      : Promise.resolve({ data: [] }),
    supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("status", "unread"),
  ]);

  const kpi = kpiRes.data
    ? {
        total_income: num(kpiRes.data.total_income),
        total_expense: num(kpiRes.data.total_expense),
        current_balance: num(kpiRes.data.current_balance),
        approved_transaction_count: num(
          kpiRes.data.approved_transaction_count ??
            kpiRes.data.transaction_count ??
            0,
        ),
        pending_payments_count: num(kpiRes.data.pending_payments_count ?? 0),
      }
    : null;

  return {
    programs: (programsRes.data ?? []).map((p) => ({
      ...p,
      target_amount: num(p.target_amount),
      collected_amount: num(p.collected_amount),
    })),
    lowStock: lowStockRes.data ?? [],
    kpi,
    monthly: (monthlyRes.data ?? []).map((m) => ({
      month_start: m.month_start,
      total_income: num(m.total_income),
      total_expense: num(m.total_expense),
    })),
    pendingPayments: (pendingPayRes.data ?? []).map((p) => ({
      ...p,
      amount: num(p.amount),
    })),
    recentAudit: auditRes.data ?? [],
    unreadMessagesCount: unreadMsgRes.count ?? 0,
  };
}

export async function getAdminPrograms() {
  const supabase = await createClient();
  const [{ data: programs }, { data: updates }] = await Promise.all([
    supabase
      .from("programs")
      .select(
        "id, slug, name, category, short_summary, description, target_amount, collected_amount, start_date, end_date, poster_path, status, is_published, is_featured, created_at",
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("program_updates")
      .select(
        "id, program_id, title, content, is_published, published_at, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return {
    programs: (programs ?? []).map((p) => ({
      ...p,
      target_amount: num(p.target_amount),
      collected_amount: num(p.collected_amount),
    })),
    updates: updates ?? [],
  };
}

export async function getAdminProducts() {
  const supabase = await createClient();
  const [{ data: products }, { data: programs }] = await Promise.all([
    supabase
      .from("products")
      .select(
        `id, program_id, slug, name, category, description, base_price, is_pre_order,
         po_start_at, po_end_at, po_estimated_days, thumbnail_path, status, is_featured, created_at,
         product_variants ( id, product_id, sku, variant_name, size, color, price_override, stock_quantity, is_active )`,
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("programs")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  return {
    products: (products ?? []).map((p) => ({
      ...p,
      base_price: num(p.base_price),
      product_variants: Array.isArray(p.product_variants)
        ? p.product_variants.map((v) => ({
            ...v,
            price_override:
              v.price_override !== null ? num(v.price_override) : null,
            stock_quantity: num(v.stock_quantity),
          }))
        : [],
    })),
    programs: programs ?? [],
  };
}

export async function getAdminInventory() {
  const supabase = await createClient();
  const { data: variants } = await supabase
    .from("product_variants")
    .select(
      `id, product_id, sku, variant_name, size, color, price_override, stock_quantity, is_active,
       products ( id, name, category, base_price, is_pre_order, status )`,
    )
    .order("stock_quantity", { ascending: true });

  return (variants ?? []).map((v) => ({
    ...v,
    price_override: v.price_override !== null ? num(v.price_override) : null,
    stock_quantity: num(v.stock_quantity),
  }));
}

export async function getAdminOrders(
  filterType?: string,
  filterStatus?: string,
) {
  const supabase = await createClient();
  let query = supabase
    .from("orders")
    .select(
      `id, order_code, order_type, customer_name, customer_email, customer_phone,
       shipping_address, brief_file_path, service_notes, total_amount, payment_status,
       fulfillment_status, notes, created_at,
       order_items ( id, item_name_snapshot, variant_label_snapshot, sku_snapshot, unit_price_snapshot, quantity )`,
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (filterType && filterType !== "all") {
    query = query.eq("order_type", filterType);
  }
  if (filterStatus && filterStatus !== "all") {
    query = query.eq("fulfillment_status", filterStatus);
  }

  const { data } = await query;
  return (data ?? []).map((o) => ({
    ...o,
    total_amount: num(o.total_amount),
    order_items: Array.isArray(o.order_items)
      ? o.order_items.map((i) => ({
          ...i,
          unit_price_snapshot: num(i.unit_price_snapshot),
          quantity: num(i.quantity),
        }))
      : [],
  }));
}

export async function getAdminSponsorshipData() {
  const supabase = await createClient();
  const [sponsorsRes, packagesRes, dealsRes, programsRes] = await Promise.all([
    supabase
      .from("sponsors")
      .select(
        "id, company_name, industry, contact_person, contact_email, contact_phone, website_url, allow_public_display, status, notes, created_at",
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("sponsorship_packages")
      .select(
        "id, code, name, min_amount, max_amount, benefits, description, proposal_path, quota, sort_order, is_active",
      )
      .order("sort_order", { ascending: true }),
    supabase
      .from("sponsorship_deals")
      .select(
        `id, deal_code, sponsor_id, package_id, program_id, title, committed_amount, paid_amount, deal_status, notes, created_at,
         sponsors ( company_name ), sponsorship_packages ( name )`,
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("programs")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  return {
    sponsors: sponsorsRes.data ?? [],
    packages: (packagesRes.data ?? []).map((p) => ({
      ...p,
      min_amount: num(p.min_amount),
      max_amount: p.max_amount !== null ? num(p.max_amount) : null,
    })),
    deals: (dealsRes.data ?? []).map((d) => ({
      ...d,
      committed_amount: num(d.committed_amount),
      paid_amount: num(d.paid_amount),
    })),
    programs: programsRes.data ?? [],
  };
}

export async function getAdminDonations(statusFilter?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("donations")
    .select(
      `id, donation_code, program_id, donor_name, donor_email, donor_phone, is_anonymous,
       amount, message, payment_method, proof_file_path, status, verified_at, created_at,
       programs ( name )`,
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const [{ data: donations }, { data: programs }] = await Promise.all([
    query,
    supabase
      .from("programs")
      .select("id, name")
      .eq("status", "active")
      .order("name"),
  ]);

  return {
    donations: (donations ?? []).map((d) => ({ ...d, amount: num(d.amount) })),
    programs: programs ?? [],
  };
}

export async function getAdminEvents() {
  const supabase = await createClient();
  const [{ data: events }, { data: registrations }, { data: programs }] =
    await Promise.all([
      supabase
        .from("program_events")
        .select(
          "id, program_id, slug, title, description, location, event_start_at, event_end_at, registration_open_at, registration_close_at, ticket_price, capacity, poster_path, status, is_published, created_at",
        )
        .order("event_start_at", { ascending: false }),
      supabase
        .from("event_registrations")
        .select(
          `id, registration_code, event_id, participant_name, participant_email, participant_phone,
         institution, ticket_quantity, total_amount, payment_status, registration_status, created_at,
         program_events ( title )`,
        )
        .order("created_at", { ascending: false })
        .limit(100),
      supabase.from("programs").select("id, name").order("name"),
    ]);

  return {
    events: (events ?? []).map((e) => ({
      ...e,
      ticket_price: num(e.ticket_price),
    })),
    registrations: (registrations ?? []).map((r) => ({
      ...r,
      ticket_quantity: num(r.ticket_quantity),
      total_amount: num(r.total_amount),
    })),
    programs: programs ?? [],
  };
}

export async function getAdminServices() {
  const supabase = await createClient();
  const [{ data: services }, { data: requests }, { data: programs }] =
    await Promise.all([
      supabase
        .from("services")
        .select(
          "id, program_id, slug, name, category, description, pricing_type, base_price, estimated_duration, is_active, created_at",
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("orders")
        .select(
          "id, order_code, customer_name, customer_email, customer_phone, service_notes, brief_file_path, total_amount, payment_status, fulfillment_status, created_at",
        )
        .eq("order_type", "service")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase.from("programs").select("id, name").order("name"),
    ]);

  return {
    services: (services ?? []).map((s) => ({
      ...s,
      base_price: s.base_price !== null ? num(s.base_price) : null,
    })),
    requests: (requests ?? []).map((r) => ({
      ...r,
      total_amount: num(r.total_amount),
    })),
    programs: programs ?? [],
  };
}

export async function getAdminDocuments(canViewRestricted: boolean) {
  const supabase = await createClient();
  let query = supabase
    .from("documents")
    .select(
      "id, title, document_type, description, period_label, bucket_name, file_path, mime_type, file_size_bytes, visibility, created_at",
    )
    .order("created_at", { ascending: false });

  if (!canViewRestricted) {
    query = query.in("visibility", ["public", "internal"]);
  }

  const { data } = await query;
  return data ?? [];
}

export async function getAdminMembers() {
  const supabase = await createClient();
  const [{ data: profiles }, { data: roles }] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        `id, email, full_name, nim, phone, position, is_active, created_at,
         user_roles!user_roles_user_id_fkey ( role_id, roles ( id, code, name, level ) )`,
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("roles")
      .select("id, code, name, level")
      .order("level", { ascending: false }),
  ]);

  return {
    members: profiles ?? [],
    roles: roles ?? [],
  };
}

export async function getAdminAuditLogs(tableFilter?: string) {
  const supabase = await createClient();
  let query = supabase
    .from("audit_logs")
    .select(
      "id, actor_id, action, table_name, record_id, old_data, new_data, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(120);

  if (tableFilter && tableFilter !== "all") {
    query = query.eq("table_name", tableFilter);
  }

  const { data } = await query;
  return data ?? [];
}

export async function getAdminSettingsData() {
  const supabase = await createClient();
  const [messagesRes, accountsRes] = await Promise.all([
    supabase
      .from("contact_messages")
      .select(
        "id, sender_name, sender_email, sender_phone, subject, message, status, created_at",
      )
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("v_public_payment_instructions")
      .select(
        "id, code, name, account_type, bank_name, account_holder_name, account_number_masked",
      ),
  ]);

  return {
    messages: messagesRes.data ?? [],
    paymentAccounts: accountsRes.data ?? [],
  };
}
