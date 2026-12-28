"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cancelarPedido } from "@/features/admin/operacao-actions";
import {
  ConfirmDialog,
  isNextRedirect,
  useAdminToast,
} from "@/features/admin/components/admin-ui";

export function PedidoDetalheActions({
  pedidoId,
  numero,
  formaPagamento,
  podeCancelar,
}: {
  pedidoId: string;
  numero: number;
  formaPagamento: "PIX" | "DINHEIRO";
  podeCancelar: boolean;
}) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  if (!podeCancelar) return null;

  function confirmarCancelamento() {
    const fd = new FormData();
    fd.set("id", pedidoId);
    setOpen(false);
    startTransition(async () => {
      try {
        await cancelarPedido(fd);
        toast.success(`Pedido #${numero} cancelado.`);
        router.refresh();
      } catch (err) {
        if (isNextRedirect(err)) throw err;
        toast.error("Não foi possível cancelar o pedido.");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
      >
        <span className="material-symbols-outlined text-[16px]">cancel</span>
        {pending ? "Cancelando..." : "Cancelar pedido"}
      </button>

      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={confirmarCancelamento}
        loading={pending}
        variant="danger"
        title={`Cancelar pedido #${numero}?`}
        description={
          formaPagamento === "PIX"
            ? "Se o PIX já foi pago, o sistema tentará realizar o estorno total automaticamente no PSP antes de cancelar."
            : "O pedido será marcado como cancelado imediatamente."
        }
        confirmLabel="Confirmar cancelamento"
      />
    </>
  );
}
