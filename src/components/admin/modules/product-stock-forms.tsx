"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  adjustStockAction,
  createProductAction,
  createVariantAction,
} from "@/lib/actions/admin-operations";

export function CreateProductForm({
  programs,
}: {
  programs: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPreOrder, setIsPreOrder] = useState(false);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("is_pre_order", String(isPreOrder));
    startTransition(async () => {
      const res = await createProductAction(fd);
      if (res.ok) {
        setFeedback(
          "Produk tersimpan. Jangan lupa tambahkan minimal 1 varian SKU.",
        );
        form.reset();
        router.refresh();
      } else {
        setFeedback(res.error);
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {feedback ? (
        <p className="rounded border border-metallic-gold/40 bg-bg-secondary px-3 py-2 text-xs text-light-gold">
          {feedback}
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Nama Produk</Label>
          <Input
            name="name"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Kategori</Label>
          <Input
            name="category"
            placeholder="Apparel / Aksesoris / Stiker"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Harga Dasar (Rp)
          </Label>
          <Input
            name="base_price"
            type="number"
            min={0}
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Status</Label>
          <select
            name="status"
            defaultValue="active"
            className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs"
          >
            <option value="draft">Draft</option>
            <option value="active">Aktif</option>
            <option value="out_of_stock">Stok Habis</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Program Terkait</Label>
          <select
            name="program_id"
            defaultValue=""
            className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs"
          >
            <option value="">Umum</option>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">Deskripsi Produk</Label>
        <Textarea
          name="description"
          rows={2}
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>

      <label className="flex items-center gap-2 text-xs text-text-secondary">
        <input
          type="checkbox"
          checked={isPreOrder}
          onChange={(e) => setIsPreOrder(e.target.checked)}
        />
        <span>Aktifkan mode Pre-Order (PO)</span>
      </label>

      {isPreOrder ? (
        <div className="grid gap-3 rounded-md border border-border-subtle bg-bg-secondary p-3 sm:grid-cols-3">
          <div className="space-y-1">
            <Label className="text-[11px] text-text-secondary">PO Mulai</Label>
            <Input
              name="po_start_at"
              type="datetime-local"
              required
              className="border-border-subtle bg-card-bg text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-text-secondary">PO Tutup</Label>
            <Input
              name="po_end_at"
              type="datetime-local"
              required
              className="border-border-subtle bg-card-bg text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] text-text-secondary">
              Estimasi Produksi (hari)
            </Label>
            <Input
              name="po_estimated_days"
              type="number"
              min={1}
              defaultValue={14}
              className="border-border-subtle bg-card-bg text-xs"
            />
          </div>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">
          Foto Utama (JPG/PNG/WebP)
        </Label>
        <Input
          name="thumbnail_file"
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <input type="hidden" name="is_featured" value="false" />

      <Button
        type="submit"
        disabled={isPending}
        className="bg-primary-red text-xs font-semibold hover:bg-deep-red"
      >
        {isPending ? (
          <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
        ) : (
          <Plus className="mr-2 h-3.5 w-3.5" />
        )}
        Tambah Produk
      </Button>
    </form>
  );
}

export function CreateVariantForm({
  products,
}: {
  products: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  if (products.length === 0) return null;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const res = await createVariantAction(fd);
      if (res.ok) {
        setFeedback("Varian SKU berhasil ditambahkan.");
        form.reset();
        router.refresh();
      } else {
        setFeedback(res.error);
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      {feedback ? <p className="text-xs text-light-gold">{feedback}</p> : null}
      <select
        name="product_id"
        required
        className="flex h-9 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs"
      >
        {products.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
      <div className="grid gap-2 sm:grid-cols-2">
        <Input
          name="sku"
          placeholder="SKU (cth: KEV-TS-L)"
          required
          className="border-border-subtle bg-bg-secondary font-mono text-xs uppercase"
        />
        <Input
          name="variant_name"
          placeholder="Nama varian (cth: Hitam L)"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Input
          name="size"
          placeholder="Ukuran"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="color"
          placeholder="Warna"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
        <Input
          name="stock_quantity"
          type="number"
          min={0}
          defaultValue={10}
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>
      <Input
        name="price_override"
        type="number"
        min={0}
        placeholder="Harga khusus varian (kosongkan jika ikut harga dasar)"
        className="border-border-subtle bg-bg-secondary text-xs"
      />
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="bg-primary-red text-xs hover:bg-deep-red"
      >
        {isPending ? (
          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
        ) : null}
        Simpan Varian
      </Button>
    </form>
  );
}

export function StockAdjustForm({ variantId }: { variantId: string }) {
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("variant_id", variantId);
    startTransition(async () => {
      const res = await adjustStockAction(fd);
      if (res.ok) {
        setMsg("Tersimpan");
        form.reset();
        router.refresh();
      } else {
        setMsg(res.error);
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-1.5">
      <select
        name="adjustment_type"
        defaultValue="restock"
        className="h-8 rounded border border-border-subtle bg-bg-secondary px-2 text-[11px]"
      >
        <option value="restock">+ Tambah</option>
        <option value="deduct">- Kurangi</option>
        <option value="set">= Set Total</option>
      </select>
      <Input
        name="quantity"
        type="number"
        min={0}
        defaultValue={1}
        required
        className="h-8 w-16 border-border-subtle bg-bg-secondary text-xs"
      />
      <Input
        name="notes"
        placeholder="Alasan (cth: restock vendor)"
        required
        className="h-8 w-40 border-border-subtle bg-bg-secondary text-xs"
      />
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="h-8 bg-primary-red text-[11px] hover:bg-deep-red"
      >
        {isPending ? "..." : "Update"}
      </Button>
      {msg ? <span className="text-[11px] text-light-gold">{msg}</span> : null}
    </form>
  );
}
