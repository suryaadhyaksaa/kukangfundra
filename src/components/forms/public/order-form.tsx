"use client";

import { useState, useTransition } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShoppingBag,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitPublicOrderAction } from "@/lib/actions/public";
import { formatRupiah } from "@/lib/utils";
import type { PublicVariant } from "@/services/public-data";

export function OrderForm({
  productId,
  productName,
  basePrice,
  orderType,
  variants,
  poOpen = true,
}: {
  productId: string;
  productName: string;
  basePrice: number;
  orderType: "merchandise" | "pre_order";
  variants: PublicVariant[];
  poOpen?: boolean;
}) {
  const firstAvailable =
    orderType === "pre_order"
      ? variants[0]
      : (variants.find((v) => v.stock_quantity > 0) ?? variants[0]);

  const [variantId, setVariantId] = useState(firstAvailable?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    order_code: string;
    total_amount: number;
    payment_status: string;
    payment_code: string | null;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const selectedVariant = variants.find((v) => v.id === variantId);
  const unitPrice = selectedVariant?.price_override ?? basePrice;
  const estimateTotal =
    unitPrice * (Number.isFinite(quantity) && quantity > 0 ? quantity : 1);
  const outOfStock =
    orderType === "merchandise" &&
    (!selectedVariant || selectedVariant.stock_quantity <= 0);
  const disabled = isPending || !poOpen || variants.length === 0 || outOfStock;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("order_type", orderType);
    formData.set("product_id", productId);
    formData.set("variant_id", variantId);
    formData.set("quantity", String(quantity));

    startTransition(async () => {
      const res = await submitPublicOrderAction(formData);
      if (res.ok) setSuccess(res.data);
      else setError(res.error);
    });
  };

  if (success) {
    return (
      <div className="space-y-3 rounded-lg border border-metallic-gold/40 bg-metallic-gold/10 p-5 text-sm">
        <div className="flex items-center gap-2 font-heading font-bold text-light-gold">
          <CheckCircle2 className="h-5 w-5" />
          Pesanan Berhasil Dicatat
        </div>
        <p className="text-xs text-text-secondary">
          Simpan kode pesanan Anda untuk melacak status verifikasi dan produksi:
        </p>
        <div className="rounded-md border border-border-subtle bg-bg-secondary p-3 font-mono text-sm text-text-primary">
          Kode Pesanan:{" "}
          <span className="font-bold text-light-gold">
            {success.order_code}
          </span>
          {success.payment_code ? (
            <div className="mt-1 text-xs text-text-secondary">
              Kode Pembayaran: {success.payment_code}
            </div>
          ) : null}
          <div className="mt-1 text-xs text-text-secondary">
            Total: {formatRupiah(success.total_amount)} · Status:{" "}
            {success.payment_status === "pending_verification"
              ? "Menunggu verifikasi Bendahara"
              : "Belum dibayar"}
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setSuccess(null)}
          className="border-border-subtle bg-card-bg text-xs"
        >
          Buat Pesanan Baru
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!poOpen ? (
        <div className="rounded-md border border-primary-red/50 bg-deep-red/20 p-3 text-xs text-text-primary">
          Periode pre-order sedang ditutup.
        </div>
      ) : null}

      {error ? (
        <div className="flex items-start gap-2 rounded-md border border-primary-red/50 bg-deep-red/20 p-3 text-xs text-text-primary">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary-red" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label
          htmlFor={`variant-${productId}`}
          className="text-xs text-text-secondary"
        >
          Pilih Varian ({productName})
        </Label>
        <select
          id={`variant-${productId}`}
          value={variantId}
          onChange={(e) => setVariantId(e.target.value)}
          className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary focus:ring-1 focus:ring-metallic-gold focus:outline-none"
          required
        >
          {variants.map((v) => (
            <option key={v.id} value={v.id}>
              {v.variant_name}
              {v.size ? ` · ${v.size}` : ""}
              {v.color ? ` · ${v.color}` : ""} —{" "}
              {formatRupiah(v.price_override ?? basePrice)}
              {orderType === "merchandise"
                ? ` (stok: ${v.stock_quantity})`
                : " (PO)"}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label
            htmlFor={`qty-${productId}`}
            className="text-xs text-text-secondary"
          >
            Jumlah
          </Label>
          <Input
            id={`qty-${productId}`}
            type="number"
            min={1}
            max={
              orderType === "merchandise"
                ? Math.max(1, selectedVariant?.stock_quantity ?? 1)
                : 100
            }
            value={quantity}
            onChange={(e) =>
              setQuantity(Math.max(1, Number(e.target.value) || 1))
            }
            className="border-border-subtle bg-bg-secondary text-xs"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Estimasi Total</Label>
          <div className="flex h-10 items-center rounded-md border border-metallic-gold/30 bg-bg-secondary px-3 font-heading text-sm font-bold text-light-gold">
            {formatRupiah(estimateTotal)}
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">Nama Lengkap</Label>
          <Input
            name="customer_name"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            WhatsApp / No. HP
          </Label>
          <Input
            name="customer_phone"
            required
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">Email</Label>
        <Input
          name="customer_email"
          type="email"
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">
          Alamat Pengiriman / Titik Ambil
        </Label>
        <Textarea
          name="shipping_address"
          rows={2}
          required
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Metode Pembayaran
          </Label>
          <select
            name="payment_method"
            defaultValue="bank_transfer"
            className="flex h-10 w-full rounded-md border border-border-subtle bg-bg-secondary px-3 text-xs text-text-primary focus:ring-1 focus:ring-metallic-gold focus:outline-none"
          >
            <option value="bank_transfer">Transfer Bank</option>
            <option value="qris">QRIS</option>
            <option value="ewallet">E-Wallet</option>
            <option value="cash">Tunai</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-text-secondary">
            Nama Pengirim (opsional)
          </Label>
          <Input
            name="payer_name"
            className="border-border-subtle bg-bg-secondary text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5 text-xs text-text-secondary">
          <Upload className="h-3.5 w-3.5 text-metallic-gold" />
          Upload Bukti Transfer (opsional, maks. 5 MB: JPG/PNG/WebP/PDF)
        </Label>
        <Input
          name="proof_file"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          className="border-border-subtle bg-bg-secondary text-xs file:mr-3 file:rounded file:border-0 file:bg-card-bg file:px-2.5 file:py-1 file:text-xs file:text-text-primary"
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs text-text-secondary">
          Catatan (opsional)
        </Label>
        <Input
          name="notes"
          className="border-border-subtle bg-bg-secondary text-xs"
        />
      </div>

      <Button
        type="submit"
        disabled={disabled}
        className="w-full bg-primary-red font-semibold hover:bg-deep-red"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Memproses Pesanan...
          </>
        ) : (
          <>
            <ShoppingBag className="mr-2 h-4 w-4" />
            {outOfStock
              ? "Stok Tidak Tersedia"
              : orderType === "pre_order"
                ? "Kirim Pre-Order"
                : "Buat Pesanan"}
          </>
        )}
      </Button>
    </form>
  );
}
