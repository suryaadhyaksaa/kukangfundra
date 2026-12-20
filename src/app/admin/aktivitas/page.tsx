import Link from "next/link";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { AdminModuleHeader } from "@/components/admin/module-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { getAdminAuditLogs } from "@/services/admin-data";

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ table?: string }>;
}) {
  await requirePagePermission("audit:view");
  const params = await searchParams;
  const logs = await getAdminAuditLogs(params.table);

  const tables = [
    "all",
    "programs",
    "products",
    "orders",
    "donations",
    "payments",
    "financial_transactions",
    "user_roles",
  ];

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Audit Log & Jejak Aktivitas"
        description="Rekaman kronologis perubahan data sensitif (read-only). Hanya dapat diakses oleh Super Admin, Ketua Divisi, dan Bendahara."
        badge={`${logs.length} Entri Terbaru`}
      />

      <div className="flex flex-wrap gap-1.5">
        {tables.map((t) => (
          <Button
            key={t}
            asChild
            size="sm"
            variant={(params.table ?? "all") === t ? "default" : "outline"}
            className={
              (params.table ?? "all") === t
                ? "bg-primary-red text-xs hover:bg-deep-red"
                : "border-border-subtle bg-card-bg text-xs text-text-secondary"
            }
          >
            <Link
              href={
                t === "all" ? "/admin/aktivitas" : `/admin/aktivitas?table=${t}`
              }
            >
              {t}
            </Link>
          </Button>
        ))}
      </div>

      <Card className="border-border-subtle bg-card-bg">
        <CardContent className="overflow-x-auto p-5">
          {logs.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada catatan audit pada filter ini.
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle text-[11px] text-text-secondary uppercase">
                <tr>
                  <th className="py-2 pr-3">Waktu</th>
                  <th className="py-2 pr-3">Aksi</th>
                  <th className="py-2 pr-3">Tabel</th>
                  <th className="py-2 pr-3">Record ID</th>
                  <th className="py-2">Actor ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/60">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-3 whitespace-nowrap text-text-secondary">
                      {format(new Date(log.created_at), "d MMM yyyy HH:mm:ss", {
                        locale: idLocale,
                      })}
                    </td>
                    <td className="py-2.5 pr-3">
                      <Badge className="border border-metallic-gold/40 bg-metallic-gold/10 font-mono text-[10px] text-light-gold">
                        {log.action}
                      </Badge>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-text-primary">
                      {log.table_name}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-text-secondary">
                      {log.record_id ? String(log.record_id).slice(0, 8) : "—"}
                    </td>
                    <td className="py-2.5 font-mono text-[11px] text-text-secondary">
                      {log.actor_id
                        ? String(log.actor_id).slice(0, 8)
                        : "system"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
