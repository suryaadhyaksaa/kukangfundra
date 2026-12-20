import { Download, FileText } from "lucide-react";
import { AdminModuleHeader } from "@/components/admin/module-header";
import { UploadDocumentForm } from "@/components/admin/modules/event-service-donation-forms";
import { PermissionGate } from "@/components/admin/permission-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requirePagePermission } from "@/lib/auth/guards";
import { hasPermission } from "@/lib/permissions/matrix";
import { getPublicStorageUrl } from "@/lib/supabase/storage";
import { getAdminDocuments } from "@/services/admin-data";

export default async function AdminDocumentsPage() {
  const ctx = await requirePagePermission("documents:view");
  const canManage = hasPermission(ctx.permissions, "documents:manage");
  const canViewRestricted = hasPermission(
    ctx.permissions,
    "documents:view_restricted",
  );
  const docs = await getAdminDocuments(canViewRestricted);

  return (
    <div className="space-y-6">
      <AdminModuleHeader
        title="Arsip Digital & Dokumen"
        description="Simpan laporan keuangan publik, LPJ internal, proposal, serta dokumen MoU restricted secara terklasifikasi."
        badge={`${docs.length} Dokumen`}
      />

      <PermissionGate allowed={canManage}>
        <Card className="border-metallic-gold/30 bg-card-bg">
          <CardHeader>
            <CardTitle className="font-heading text-base">
              Unggah Dokumen Baru
            </CardTitle>
          </CardHeader>
          <CardContent>
            <UploadDocumentForm canUploadRestricted={canViewRestricted} />
          </CardContent>
        </Card>
      </PermissionGate>

      <Card className="border-border-subtle bg-card-bg">
        <CardHeader>
          <CardTitle className="font-heading text-base">Daftar Arsip</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {docs.length === 0 ? (
            <p className="text-xs text-text-secondary">
              Belum ada dokumen diarsipkan.
            </p>
          ) : (
            docs.map((doc) => {
              const downloadHref =
                doc.bucket_name === "public-assets"
                  ? (getPublicStorageUrl("public-assets", doc.file_path) ?? "#")
                  : `/api/admin/files?bucket=${encodeURIComponent(doc.bucket_name)}&path=${encodeURIComponent(doc.file_path)}&visibility=${encodeURIComponent(doc.visibility)}`;

              return (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-secondary p-3.5 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <FileText className="mt-0.5 h-4 w-4 shrink-0 text-metallic-gold" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-text-primary">
                          {doc.title}
                        </p>
                        <Badge className="border border-border-subtle bg-card-bg text-[10px] text-text-secondary uppercase">
                          {doc.visibility}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-text-secondary">
                        {doc.document_type}{" "}
                        {doc.period_label ? `· ${doc.period_label}` : ""}
                      </p>
                    </div>
                  </div>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="border-metallic-gold/40 bg-transparent text-[11px] text-light-gold"
                  >
                    <a
                      href={downloadHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Download className="mr-1.5 h-3.5 w-3.5" />
                      Buka / Unduh
                    </a>
                  </Button>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
