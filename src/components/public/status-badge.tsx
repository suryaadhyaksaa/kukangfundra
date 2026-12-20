import { Badge } from "@/components/ui/badge";

const STATUS_STYLE: Record<string, { label: string; className: string }> = {
  active: {
    label: "Aktif",
    className: "border-metallic-gold/50 bg-metallic-gold/15 text-light-gold",
  },
  paused: {
    label: "Dijeda",
    className: "border-border-subtle bg-bg-secondary text-text-secondary",
  },
  completed: {
    label: "Selesai",
    className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  },
  upcoming: {
    label: "Akan Datang",
    className: "border-metallic-gold/50 bg-metallic-gold/15 text-light-gold",
  },
  ongoing: {
    label: "Berlangsung",
    className: "border-primary-red/60 bg-primary-red/15 text-text-primary",
  },
  out_of_stock: {
    label: "Stok Habis",
    className: "border-primary-red/50 bg-deep-red/30 text-text-primary",
  },
  pending: {
    label: "Menunggu Verifikasi",
    className: "border-metallic-gold/40 bg-metallic-gold/10 text-light-gold",
  },
  pending_verification: {
    label: "Menunggu Verifikasi",
    className: "border-metallic-gold/40 bg-metallic-gold/10 text-light-gold",
  },
  verified: {
    label: "Terverifikasi",
    className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  },
  paid: {
    label: "Lunas",
    className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  },
  free: {
    label: "Gratis",
    className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  },
  confirmed: {
    label: "Terkonfirmasi",
    className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  },
  unpaid: {
    label: "Belum Bayar",
    className: "border-border-subtle bg-bg-secondary text-text-secondary",
  },
  in_quote: {
    label: "Menunggu Penawaran",
    className: "border-metallic-gold/40 bg-metallic-gold/10 text-light-gold",
  },
  in_production: {
    label: "Sedang Diproduksi",
    className: "border-metallic-gold/40 bg-metallic-gold/10 text-light-gold",
  },
  shipped: {
    label: "Dikirim",
    className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  },
  rejected: {
    label: "Ditolak",
    className: "border-primary-red/60 bg-deep-red/30 text-text-primary",
  },
  cancelled: {
    label: "Dibatalkan",
    className: "border-primary-red/60 bg-deep-red/30 text-text-primary",
  },
};

export function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_STYLE[status] ?? {
    label: status.replaceAll("_", " "),
    className: "border-border-subtle bg-bg-secondary text-text-secondary",
  };
  return (
    <Badge
      className={`border text-[10px] font-semibold tracking-wide uppercase hover:bg-transparent ${cfg.className}`}
    >
      {cfg.label}
    </Badge>
  );
}
