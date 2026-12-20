import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export interface PublicProgram {
  id: string;
  slug: string;
  name: string;
  category: string;
  short_summary: string | null;
  description: string;
  target_amount: number;
  collected_amount: number;
  start_date: string;
  end_date: string | null;
  poster_path: string | null;
  status: string;
  is_featured: boolean;
}

export interface PublicProgramUpdate {
  id: string;
  title: string;
  content: string;
  published_at: string | null;
  created_at: string;
}

export interface PublicVariant {
  id: string;
  product_id: string;
  sku: string;
  variant_name: string;
  size: string | null;
  color: string | null;
  price_override: number | null;
  stock_quantity: number;
  is_active: boolean;
}

export interface PublicProduct {
  id: string;
  program_id: string | null;
  slug: string;
  name: string;
  category: string;
  description: string;
  base_price: number;
  is_pre_order: boolean;
  po_start_at: string | null;
  po_end_at: string | null;
  po_estimated_days: number | null;
  thumbnail_path: string | null;
  gallery_paths: string[];
  status: string;
  is_featured: boolean;
  product_variants: PublicVariant[];
}

export interface PublicSponsorshipPackage {
  id: string;
  code: string;
  name: string;
  min_amount: number;
  max_amount: number | null;
  benefits: unknown;
  description: string | null;
  proposal_path: string | null;
  quota: number | null;
  sort_order: number;
}

export interface PublicSponsor {
  id: string;
  company_name: string;
  industry: string | null;
  website_url: string | null;
  logo_path: string | null;
}

export interface PublicEvent {
  id: string;
  program_id: string | null;
  slug: string;
  title: string;
  description: string;
  location: string;
  event_start_at: string;
  event_end_at: string | null;
  registration_open_at: string | null;
  registration_close_at: string | null;
  ticket_price: number;
  capacity: number | null;
  poster_path: string | null;
  status: string;
}

export interface PublicService {
  id: string;
  program_id: string | null;
  slug: string;
  name: string;
  category: string;
  description: string;
  pricing_type: "fixed" | "starting_from" | "custom_quote";
  base_price: number | null;
  estimated_duration: string | null;
  thumbnail_path: string | null;
}

export interface PublicPaymentInstruction {
  id: string;
  code: string;
  name: string;
  account_type: string;
  bank_name: string | null;
  account_holder_name: string | null;
  account_number_masked: string | null;
}

export interface PublicTransparencySummary {
  total_income: number;
  total_expense: number;
  current_balance: number;
  published_transaction_count: number;
  last_transaction_date: string | null;
}

export interface PublicMonthlyCashflow {
  month_start: string;
  total_income: number;
  total_expense: number;
}

export interface PublicCategoryBreakdown {
  code: string;
  category_name: string;
  transaction_type: "income" | "expense";
  total_amount: number;
  transaction_count: number;
}

export interface PublicProgramTransparency {
  id: string;
  slug: string;
  name: string;
  category: string;
  status: string;
  target_amount: number;
  collected_amount: number;
  achievement_percent: number;
  total_expense: number;
  start_date: string;
  end_date: string | null;
}

export interface PublicRecentDonation {
  id: string;
  program_name: string | null;
  display_name: string;
  is_anonymous: boolean;
  amount: number;
  message: string | null;
  verified_at: string | null;
}

export interface PublicDocument {
  id: string;
  title: string;
  document_type: string;
  description: string | null;
  period_label: string | null;
  mime_type: string | null;
  file_size_bytes: number | null;
  created_at: string;
}

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export async function getPublicPrograms(): Promise<PublicProgram[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("programs")
    .select(
      "id, slug, name, category, short_summary, description, target_amount, collected_amount, start_date, end_date, poster_path, status, is_featured",
    )
    .eq("is_published", true)
    .in("status", ["active", "paused", "completed"])
    .order("is_featured", { ascending: false })
    .order("start_date", { ascending: false });

  return (data ?? []).map((p) => ({
    ...p,
    target_amount: num(p.target_amount),
    collected_amount: num(p.collected_amount),
  }));
}

export async function getPublicProgramBySlug(
  slug: string,
): Promise<{ program: PublicProgram; updates: PublicProgramUpdate[] } | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data: program } = await supabase
    .from("programs")
    .select(
      "id, slug, name, category, short_summary, description, target_amount, collected_amount, start_date, end_date, poster_path, status, is_featured",
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .in("status", ["active", "paused", "completed"])
    .maybeSingle();

  if (!program) return null;

  const { data: updates } = await supabase
    .from("program_updates")
    .select("id, title, content, published_at, created_at")
    .eq("program_id", program.id)
    .eq("is_published", true)
    .order("published_at", { ascending: false })
    .order("created_at", { ascending: false });

  return {
    program: {
      ...program,
      target_amount: num(program.target_amount),
      collected_amount: num(program.collected_amount),
    },
    updates: updates ?? [],
  };
}

export async function getPublicProducts(opts?: {
  preOrderOnly?: boolean;
}): Promise<PublicProduct[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select(
      `id, program_id, slug, name, category, description, base_price, is_pre_order,
       po_start_at, po_end_at, po_estimated_days, thumbnail_path, gallery_paths,
       status, is_featured,
       product_variants ( id, product_id, sku, variant_name, size, color, price_override, stock_quantity, is_active )`,
    )
    .in("status", ["active", "out_of_stock"])
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (opts?.preOrderOnly) {
    query = query.eq("is_pre_order", true);
  }

  const { data } = await query;
  return (data ?? []).map((p) => ({
    ...p,
    base_price: num(p.base_price),
    gallery_paths: Array.isArray(p.gallery_paths) ? p.gallery_paths : [],
    product_variants: Array.isArray(p.product_variants)
      ? p.product_variants
          .filter((v) => v.is_active)
          .map((v) => ({
            ...v,
            price_override:
              v.price_override !== null ? num(v.price_override) : null,
            stock_quantity: num(v.stock_quantity),
          }))
      : [],
  }));
}

export async function getPublicProductBySlug(
  slug: string,
): Promise<PublicProduct | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data: p } = await supabase
    .from("products")
    .select(
      `id, program_id, slug, name, category, description, base_price, is_pre_order,
       po_start_at, po_end_at, po_estimated_days, thumbnail_path, gallery_paths,
       status, is_featured,
       product_variants ( id, product_id, sku, variant_name, size, color, price_override, stock_quantity, is_active )`,
    )
    .eq("slug", slug)
    .in("status", ["active", "out_of_stock"])
    .maybeSingle();

  if (!p) return null;

  return {
    ...p,
    base_price: num(p.base_price),
    gallery_paths: Array.isArray(p.gallery_paths) ? p.gallery_paths : [],
    product_variants: Array.isArray(p.product_variants)
      ? p.product_variants
          .filter((v) => v.is_active)
          .map((v) => ({
            ...v,
            price_override:
              v.price_override !== null ? num(v.price_override) : null,
            stock_quantity: num(v.stock_quantity),
          }))
      : [],
  };
}

export async function getPublicSponsorshipData(): Promise<{
  packages: PublicSponsorshipPackage[];
  sponsors: PublicSponsor[];
}> {
  if (!isSupabaseConfigured()) return { packages: [], sponsors: [] };
  const supabase = await createClient();
  const [{ data: packages }, { data: sponsors }] = await Promise.all([
    supabase
      .from("sponsorship_packages")
      .select(
        "id, code, name, min_amount, max_amount, benefits, description, proposal_path, quota, sort_order",
      )
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("v_public_sponsors")
      .select("id, company_name, industry, website_url, logo_path"),
  ]);

  return {
    packages: (packages ?? []).map((pkg) => ({
      ...pkg,
      min_amount: num(pkg.min_amount),
      max_amount: pkg.max_amount !== null ? num(pkg.max_amount) : null,
    })),
    sponsors: sponsors ?? [],
  };
}

export async function getPublicEvents(): Promise<PublicEvent[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("program_events")
    .select(
      "id, program_id, slug, title, description, location, event_start_at, event_end_at, registration_open_at, registration_close_at, ticket_price, capacity, poster_path, status",
    )
    .eq("is_published", true)
    .in("status", ["upcoming", "ongoing", "completed"])
    .order("event_start_at", { ascending: true });

  return (data ?? []).map((e) => ({
    ...e,
    ticket_price: num(e.ticket_price),
  }));
}

export async function getPublicServices(): Promise<PublicService[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("services")
    .select(
      "id, program_id, slug, name, category, description, pricing_type, base_price, estimated_duration, thumbnail_path",
    )
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  return (data ?? []).map((s) => ({
    ...s,
    base_price: s.base_price !== null ? num(s.base_price) : null,
  }));
}

export async function getPublicPaymentInstructions(): Promise<
  PublicPaymentInstruction[]
> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("v_public_payment_instructions")
    .select(
      "id, code, name, account_type, bank_name, account_holder_name, account_number_masked",
    );

  return data ?? [];
}

export async function getPublicTransparencyData(): Promise<{
  summary: PublicTransparencySummary | null;
  monthly: PublicMonthlyCashflow[];
  categories: PublicCategoryBreakdown[];
  programs: PublicProgramTransparency[];
  recentDonations: PublicRecentDonation[];
  reports: PublicDocument[];
}> {
  if (!isSupabaseConfigured()) {
    return {
      summary: null,
      monthly: [],
      categories: [],
      programs: [],
      recentDonations: [],
      reports: [],
    };
  }

  const supabase = await createClient();
  const [summaryRes, monthlyRes, catRes, progRes, donRes, docRes] =
    await Promise.all([
      supabase.from("v_public_transparency_summary").select("*").maybeSingle(),
      supabase
        .from("v_public_monthly_cashflow")
        .select("*")
        .order("month_start", { ascending: true }),
      supabase.from("v_public_category_breakdown").select("*"),
      supabase.from("v_public_program_transparency").select("*"),
      supabase.from("v_public_recent_donations").select("*").limit(12),
      supabase
        .from("documents")
        .select(
          "id, title, document_type, description, period_label, mime_type, file_size_bytes, created_at",
        )
        .eq("visibility", "public")
        .order("created_at", { ascending: false }),
    ]);

  const summary = summaryRes.data
    ? {
        total_income: num(summaryRes.data.total_income),
        total_expense: num(summaryRes.data.total_expense),
        current_balance: num(summaryRes.data.current_balance),
        published_transaction_count: num(
          summaryRes.data.published_transaction_count,
        ),
        last_transaction_date: summaryRes.data.last_transaction_date ?? null,
      }
    : null;

  return {
    summary,
    monthly: (monthlyRes.data ?? []).map((m) => ({
      month_start: m.month_start,
      total_income: num(m.total_income),
      total_expense: num(m.total_expense),
    })),
    categories: (catRes.data ?? []).map((c) => ({
      code: c.code,
      category_name: c.category_name,
      transaction_type: c.transaction_type as "income" | "expense",
      total_amount: num(c.total_amount),
      transaction_count: num(c.transaction_count),
    })),
    programs: (progRes.data ?? []).map((p) => ({
      ...p,
      target_amount: num(p.target_amount),
      collected_amount: num(p.collected_amount),
      achievement_percent: num(p.achievement_percent),
      total_expense: num(p.total_expense),
    })),
    recentDonations: (donRes.data ?? []).map((d) => ({
      ...d,
      amount: num(d.amount),
    })),
    reports: docRes.data ?? [],
  };
}
