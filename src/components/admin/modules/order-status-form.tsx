"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateOrderFulfillmentAction } from "@/lib/actions/admin-operations";

export function OrderFulfillmentForm({
  orderId,
  currentStatus,
  isService,
  currentTotal,
}: {
  orderId: string;
  currentStatus: string;
  isService?: boolean;
  currentTotal?: number;
}) {
  const router = useRouter();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("order_id", orderId);
    startTransition(async () => {
      const res = await updateOrderFulfillmentAction(fd);
      if (res.ok) {
        setFeedback("Updated");
        router.refresh();
      } else {
        setFeedback(res.error);
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-1.5">
      <select
        name="fulfillment_status"
        defaultValue={currentStatus}
        className="h-8 rounded border border-border-subtle bg-bg-secondary px-2 text-[11px]"
      >
        <option value="awaiting_payment">Menunggu Bayar</option>
        <option value="in_quote">Penawaran (Quote)</option>
        <option value="confirmed">Dikonfirmasi</option>
        <option value="in_production">Produksi / Pengerjaan</option>
        <option value="ready_for_pickup">Siap Diambil</option>
        <option value="shipped">Dikirim</option>
        <option value="completed">Selesai</option>
        <option value="cancelled">Dibatalkan</option>
      </select>

      {isService ? (
        <Input
          name="quoted_total"
          type="number"
          min={0}
          defaultValue={currentTotal ?? 0}
          placeholder="Harga deal (Rp)"
          className="h-8 w-28 border-border-subtle bg-bg-secondary text-xs"
        />
      ) : null}

      <Input
        name="note"
        placeholder="Resi / catatan"
        className="h-8 w-36 border-border-subtle bg-bg-secondary text-xs"
      />
      <Button
        type="submit"
        size="sm"
        disabled={isPending}
        className="h-8 bg-primary-red text-[11px] hover:bg-deep-red"
      >
        {isPending ? "..." : "Simpan"}
      </Button>
      {feedback ? (
        <span className="text-[11px] text-light-gold">{feedback}</span>
      ) : null}
    </form>
  );
}
