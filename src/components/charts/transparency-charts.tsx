"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { formatRupiah } from "@/lib/utils";
import type {
  PublicCategoryBreakdown,
  PublicMonthlyCashflow,
  PublicProgramTransparency,
} from "@/services/public-data";

const GOLD_PALETTE = ["#C6A64A", "#E0C46B", "#9E8236", "#7A6429", "#B59A4B", "#D1B866"];
const RED_PALETTE = ["#B51217", "#850D12", "#D43F43", "#640A0E", "#A1272B", "#E06366"];

const tooltipStyle = {
  backgroundColor: "#171717",
  border: "1px solid #2A2A2A",
  borderRadius: "8px",
  color: "#F5F5F5",
  fontSize: "12px",
};

function EmptyChart({ text }: { text: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center rounded-md border border-dashed border-border-subtle bg-bg-secondary/50 px-4 text-center text-xs text-text-secondary">
      {text}
    </div>
  );
}

export function MonthlyCashflowChart({ data }: { data: PublicMonthlyCashflow[] }) {
  if (data.length === 0) {
    return (
      <EmptyChart text="Belum ada transaksi yang dipublikasikan untuk ditampilkan pada grafik arus kas bulanan." />
    );
  }

  const chartData = data.map((row) => ({
    label: format(new Date(row.month_start), "MMM yyyy", { locale: idLocale }),
    Pemasukan: row.total_income,
    Pengeluaran: row.total_expense,
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" vertical={false} />
          <XAxis dataKey="label" stroke="#A3A3A3" fontSize={11} tickLine={false} />
          <YAxis
            stroke="#A3A3A3"
            fontSize={11}
            tickLine={false}
            tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => formatRupiah(Number(value ?? 0))}
          />
          <Legend wrapperStyle={{ fontSize: "12px", color: "#A3A3A3" }} />
          <Bar dataKey="Pemasukan" fill="#C6A64A" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Pengeluaran" fill="#B51217" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryPieChart({
  data,
  type,
}: {
  data: PublicCategoryBreakdown[];
  type: "income" | "expense";
}) {
  const filtered = data.filter((d) => d.transaction_type === type && d.total_amount > 0);
  if (filtered.length === 0) {
    return (
      <EmptyChart
        text={
          type === "income"
            ? "Belum ada pemasukan terpublikasi per kategori."
            : "Belum ada pengeluaran terpublikasi per kategori."
        }
      />
    );
  }

  const palette = type === "income" ? GOLD_PALETTE : RED_PALETTE;
  const chartData = filtered.map((d) => ({
    name: d.category_name,
    value: d.total_amount,
  }));

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={56}
            outerRadius={92}
            paddingAngle={3}
          >
            {chartData.map((entry, idx) => (
              <Cell key={entry.name} fill={palette[idx % palette.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => formatRupiah(Number(value ?? 0))}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ProgramComparisonChart({ data }: { data: PublicProgramTransparency[] }) {
  if (data.length === 0) {
    return <EmptyChart text="Belum ada program terpublikasi untuk perbandingan target dan realisasi." />;
  }

  const chartData = data.slice(0, 8).map((p) => ({
    name: p.name.length > 18 ? `${p.name.slice(0, 18)}…` : p.name,
    Target: p.target_amount,
    Realisasi: p.collected_amount,
    Pengeluaran: p.total_expense,
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" vertical={false} />
          <XAxis dataKey="name" stroke="#A3A3A3" fontSize={11} tickLine={false} />
          <YAxis
            stroke="#A3A3A3"
            fontSize={11}
            tickLine={false}
            tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(value) => formatRupiah(Number(value ?? 0))}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="Target" fill="#3A3A3A" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Realisasi" fill="#C6A64A" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Pengeluaran" fill="#B51217" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}