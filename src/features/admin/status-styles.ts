import type { StatusPedidoView } from "@/features/pedido/types";

export const ORDER_STATUS_STYLE: Record<
  StatusPedidoView,
  { badge: string; dot: string }
> = {
  AGUARDANDO_PAGAMENTO: {
    badge: "border-neutral-200 bg-neutral-100 text-neutral-700",
    dot: "bg-neutral-400",
  },
  PAGO: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
  },
  NA_FILA: {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  IMPRESSO: {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  EM_PREPARO: {
    badge: "border-orange-200 bg-orange-50 text-orange-800",
    dot: "bg-orange-500",
  },
  PRONTO: {
    badge: "border-blue-200 bg-blue-50 text-blue-700",
    dot: "bg-blue-500",
  },
  SAIU_PARA_ENTREGA: {
    badge: "border-indigo-200 bg-indigo-50 text-indigo-700",
    dot: "bg-indigo-500",
  },
  ENTREGUE: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-600",
  },
  CANCELADO: {
    badge: "border-red-200 bg-red-50 text-red-700",
    dot: "bg-red-500",
  },
};
