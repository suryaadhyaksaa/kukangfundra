import { CreditCard, Globe, Mail } from "lucide-react";
import { AdminModuleHeader } from "@/components/admin/module-header";
import { ContactMessageStatusButton } from "@/components/admin/modules/member-settings-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { SITE_CONFIG } from "@/lib/config/site";
import { hasPermission } from "@/lib/permissions/matrix";
import { getAdminSettingsData } from "@/services/admin-data";

export default async function AdminSettingsPage() {
  const ctx = await requirePagePermission("settings:manage");
  const canManageMessages = hasPermission(
    ctx.permissions,
    "contact_messages:manage",
  );
  const { messages, paymentAccounts } = await getAdminSettingsData();

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Pengaturan Sistem & Kotak Masuk"
        description="Ringkasan konfigurasi organisasi, kanal rekening publik aktif, serta tindak lanjut pesan dari halaman Kontak."
        badge={ctx.primaryRole?.name ?? "Admin"}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border-subtle bg-card-bg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-base">
              <Globe className="h-4 w-4 text-metallic-gold" />
              Identitas & Environment Aktif
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs text-text-secondary">
            <p>
              Nama Sistem:{" "}
              <span className="font-medium text-text-primary">
                {SITE_CONFIG.name}
              </span>
            </p>
            <p>
              Email Kontak:{" "}
              <span className="font-medium text-text-primary">
                {SITE_CONFIG.contact.email ?? "Belum diset di env"}
              </span>
            </p>
            <p>
              WhatsApp PIC:{" "}
              <span className="font-medium text-text-primary">
                {SITE_CONFIG.contact.whatsapp ?? "Belum diset di env"}
              </span>
            </p>
            <p>
              Website Utama:{" "}
              <span className="font-medium text-text-primary">
                {SITE_CONFIG.mainWebsiteUrl ?? "Belum diset di env"}
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="border-border-subtle bg-card-bg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-base">
              <CreditCard className="h-4 w-4 text-metallic-gold" />
              Rekening Pembayaran Terpublikasi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {paymentAccounts.length === 0 ? (
              <p className="text-text-secondary">
                Belum ada rekening aktif pada view{" "}
                <span className="font-mono">v_public_payment_instructions</span>
                .
              </p>
            ) : (
              paymentAccounts.map((acc) => (
                <div
                  key={acc.id}
                  className="rounded-md border border-border-subtle bg-bg-secondary p-3"
                >
                  <p className="font-semibold text-text-primary">
                    {acc.name} ({acc.bank_name ?? acc.account_type})
                  </p>
                  <p className="font-mono text-light-gold">
                    {acc.account_number_masked ?? "—"}
                  </p>
                  <p className="text-[11px] text-text-secondary">
                    a.n. {acc.account_holder_name ?? "—"}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading text-base">
            <Mail className="h-4 w-4 text-metallic-gold" />
            Kotak Masuk Pesan Kontak ({messages.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {messages.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada pesan masuk dari website publik.
            </p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary p-4 text-xs sm:flex-row sm:items-start"
              >
                <div className="space-y-1">
                  <p className="font-semibold text-text-primary">{m.subject}</p>
                  <p className="text-[11px] text-metallic-gold">
                    {m.sender_name} · {m.sender_email}{" "}
                    {m.sender_phone ? `· ${m.sender_phone}` : ""}
                  </p>
                  <p className="pt-1 leading-relaxed text-text-secondary">
                    {m.message}
                  </p>
                </div>
                <PermissionGate allowed={canManageMessages}>
                  <ContactMessageStatusButton id={m.id} status={m.status} />
                </PermissionGate>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
