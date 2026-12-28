import { createClient } from "@/lib/supabase/server";

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0);

export interface ReportFilter {
  from?: string;
  to?: string;
  programId?: string;
  type?: string;
}

export async function getAdminVerificationData(statusFilter = "pending") {
  const supabase = await createClient();

  let payQuery = supabase
    .from("payments")
    .select(
      `id, payment_code, source_type, payer_name, payment_method, amount,
       proof_file_path, status, verification_notes, paid_at, verified_at, created_at`,
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (statusFilter !== "all") {
    payQuery = payQuery.eq("status", statusFilter);
  }

  const [paymentsRes, accountsRes, pendingCountRes] = await Promise.all([
    payQuery,
    supabase
      .from("financial_accounts")
      .select("id, code, name, account_type, bank_name, is_active")
      .eq("is_active", true)
      .order("name", { ascending: true }),
    supabase
      .from("payments")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
  ]);

  return {
    payments: (paymentsRes.data ?? []).map((p) => ({
      ...p,
      amount: num(p.amount),
    })),
    accounts: accountsRes.data ?? [],
    pendingCount: pendingCountRes.count ?? 0,
  };
}

export async function getAdminFinanceData(filters: {
  type?: string;
  status?: string;
  programId?: string;
}) {
  const supabase = await createClient();

  let txQuery = supabase
    .from("financial_transactions")
    .select(
      `id, transaction_code, account_id, category_id, program_id, payment_id,
       transaction_type, amount, transaction_date, description, proof_file_path,
       status, approved_at, created_at,
       financial_accounts ( name, account_type ),
       financial_categories ( name ),
       programs ( name )`,
    )
    .order("transaction_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(150);

  if (filters.type && filters.type !== "all") {
    txQuery = txQuery.eq("transaction_type", filters.type);
  }
  if (filters.status && filters.status !== "all") {
    txQuery = txQuery.eq("status", filters.status);
  }
  if (filters.programId && filters.programId !== "all") {
    txQuery = txQuery.eq("program_id", filters.programId);
  }

  const [txRes, accountsRes, programsRes, approvedAllRes] = await Promise.all([
    txQuery,
    supabase
      .from("financial_accounts")
      .select(
        "id, code, name, account_type, bank_name, account_holder_name, account_number_masked, is_public_instruction, is_active",
      )
      .order("name", { ascending: true }),
    supabase
      .from("programs")
      .select("id, name")
      .order("name", { ascending: true }),
    supabase
      .from("financial_transactions")
      .select("account_id, transaction_type, amount")
      .eq("status", "approved"),
  ]);

  const approvedRows = approvedAllRes.data ?? [];
  let totalIncome = 0;
  let totalExpense = 0;
  const accountDeltas = new Map<string, number>();

  for (const row of approvedRows) {
    const amt = num(row.amount);
    if (row.transaction_type === "income") {
      totalIncome += amt;
      if (row.account_id) {
        accountDeltas.set(
          row.account_id,
          (accountDeltas.get(row.account_id) ?? 0) + amt,
        );
      }
    } else {
      totalExpense += amt;
      if (row.account_id) {
        accountDeltas.set(
          row.account_id,
          (accountDeltas.get(row.account_id) ?? 0) - amt,
        );
      }
    }
  }

  const accounts = (accountsRes.data ?? []).map((acc) => {
    const opening = 0;
    const computedBalance = opening + (accountDeltas.get(acc.id) ?? 0);
    return {
      ...acc,
      opening_balance: opening,
      computed_balance: computedBalance,
    };
  });

  const totalOpening = accounts.reduce((sum, a) => sum + a.opening_balance, 0);

  return {
    transactions: (txRes.data ?? []).map((t) => {
      const cat = Array.isArray(t.financial_categories)
        ? t.financial_categories[0]
        : t.financial_categories;
      return {
        ...t,
        category: (cat as { name?: string } | null)?.name ?? "Umum",
        amount: num(t.amount),
      };
    }),
    accounts,
    programs: programsRes.data ?? [],
    summary: {
      totalIncome,
      totalExpense,
      netCashflow: totalIncome - totalExpense,
      currentBalance: totalOpening + totalIncome - totalExpense,
    },
  };
}

export async function getFinancialReportData(filter: ReportFilter) {
  const supabase = await createClient();

  let txQuery = supabase
    .from("financial_transactions")
    .select(
      `id, transaction_code, transaction_type, category_id, amount,
       transaction_date, description, status, program_id, account_id,
       financial_accounts ( name ),
       financial_categories ( name ),
       programs ( name, target_amount )`,
    )
    .eq("status", "approved")
    .order("transaction_date", { ascending: true })
    .order("created_at", { ascending: true });

  if (filter.from) txQuery = txQuery.gte("transaction_date", filter.from);
  if (filter.to) txQuery = txQuery.lte("transaction_date", filter.to);
  if (filter.programId && filter.programId !== "all") {
    txQuery = txQuery.eq("program_id", filter.programId);
  }
  if (filter.type && filter.type !== "all") {
    txQuery = txQuery.eq("transaction_type", filter.type);
  }

  const [txRes, programsRes] = await Promise.all([
    txQuery,
    supabase
      .from("programs")
      .select("id, name, target_amount, collected_amount, status")
      .order("name"),
  ]);

  const rows = (txRes.data ?? []).map((r) => {
    const acc = Array.isArray(r.financial_accounts)
      ? r.financial_accounts[0]
      : r.financial_accounts;
    const cat = Array.isArray(r.financial_categories)
      ? r.financial_categories[0]
      : r.financial_categories;
    const prog = Array.isArray(r.programs) ? r.programs[0] : r.programs;
    return {
      id: r.id,
      transaction_code: r.transaction_code ?? r.id.slice(0, 8).toUpperCase(),
      transaction_date: r.transaction_date,
      transaction_type: r.transaction_type as "income" | "expense",
      category: (cat as { name?: string } | null)?.name ?? "Umum",
      amount: num(r.amount),
      description: r.description ?? "",
      account_name: (acc as { name?: string } | null)?.name ?? "—",
      program_name: (prog as { name?: string } | null)?.name ?? "Dana Umum",
    };
  });

  let totalIncome = 0;
  let totalExpense = 0;

  const categoryMap = new Map<
    string,
    {
      category: string;
      type: "income" | "expense";
      total: number;
      count: number;
    }
  >();
  const programMap = new Map<
    string,
    { program_name: string; income: number; expense: number; net: number }
  >();

  for (const r of rows) {
    if (r.transaction_type === "income") totalIncome += r.amount;
    else totalExpense += r.amount;

    const catKey = `${r.transaction_type}:${r.category}`;
    const existingCat = categoryMap.get(catKey) ?? {
      category: r.category,
      type: r.transaction_type,
      total: 0,
      count: 0,
    };
    existingCat.total += r.amount;
    existingCat.count += 1;
    categoryMap.set(catKey, existingCat);

    const existingProg = programMap.get(r.program_name) ?? {
      program_name: r.program_name,
      income: 0,
      expense: 0,
      net: 0,
    };
    if (r.transaction_type === "income") existingProg.income += r.amount;
    else existingProg.expense += r.amount;
    existingProg.net = existingProg.income - existingProg.expense;
    programMap.set(r.program_name, existingProg);
  }

  return {
    rows,
    programs: (programsRes.data ?? []).map((p) => ({
      ...p,
      target_amount: num(p.target_amount),
      collected_amount: num(p.collected_amount),
    })),
    totals: {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      transactionCount: rows.length,
    },
    byCategory: Array.from(categoryMap.values()).sort(
      (a, b) => b.total - a.total,
    ),
    byProgram: Array.from(programMap.values()).sort(
      (a, b) => b.income - a.income,
    ),
  };
}