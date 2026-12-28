"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { cancelarPedido } from "@/features/admin/operacao-actions";
import { ORDER_STATUS_STYLE } from "@/features/admin/status-styles";
import type {
  DashboardHoje,
  FaturamentoMes,
  MesOpcao,
  PedidoAdminResumo,
} from "@/features/admin/types";
import {
  ConfirmDialog,
  isNextRedirect,
  useAdminToast,
} from "@/features/admin/components/admin-ui";
import { STATUS_LABEL_CURTO } from "@/features/pedido/status";
import type { StatusPedidoView } from "@/features/pedido/types";
import { formatBRL } from "@/lib/format";

type FiltroPedido = "TODOS" | "ANDAMENTO" | "ENTREGUES" | "CANCELADOS";

function dataCurta(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PedidosClient({
  pedidos,
  hoje,
  faturamento,
  meses,
  mesSelecionado,
}: {
  pedidos: PedidoAdminResumo[];
  hoje: DashboardHoje;
  faturamento: FaturamentoMes;
  meses: MesOpcao[];
  mesSelecionado: string;
}) {
  const router = useRouter();
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroPedido>("TODOS");
  const [cancelTarget, setCancelTarget] = useState<PedidoAdminResumo | null>(
    null,
  );

  const pedidosFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase().replace(/^#/, "");
    return pedidos.filter((p) => {
      if (
        filtro === "ANDAMENTO" &&
        (p.status === "ENTREGUE" || p.status === "CANCELADO")
      ) {
        return false;
      }
      if (filtro === "ENTREGUES" && p.status !== "ENTREGUE") return false;
      if (filtro === "CANCELADOS" && p.status !== "CANCELADO") return false;
      if (!q) return true;
      return (
        String(p.numero).includes(q) ||
        p.clienteNome.toLowerCase().includes(q) ||
        p.clienteTelefone.toLowerCase().includes(q)
      );
    });
  }, [pedidos, busca, filtro]);

  function confirmarCancelamento() {
    if (!cancelTarget) return;
    const alvo = cancelTarget;
    const fd = new FormData();
    fd.set("id", alvo.id);
    setCancelTarget(null);
    startTransition(async () => {
      try {
        await cancelarPedido(fd);
        toast.success(`Pedido #${alvo.numero} cancelado.`);
      } catch (err) {
        if (isNextRedirect(err)) throw err;
        toast.error("Não foi possível cancelar o pedido.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          Pedidos
        </h1>
        <p className="mt-0.5 text-sm text-neutral-500">
          Acompanhe os pedidos recentes, faturamento e repasse ao entregador.
        </p>
      </header>

      {/* Resumo de hoje + Faturamento mensal */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-neutral-500">
            Recebidos hoje
          </span>
          <p className="mt-1.5 text-2xl font-bold text-neutral-900">
            {hoje.recebidos}
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-neutral-500">
            Entregues hoje
          </span>
          <p className="mt-1.5 text-2xl font-bold text-emerald-600">
            {hoje.entregues}
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-xs">
          <span className="text-xs font-medium text-neutral-500">
            Cancelados hoje
          </span>
          <p className="mt-1.5 text-2xl font-bold text-red-600">
            {hoje.cancelados}
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs font-medium text-neutral-500">
              Repasse entregador
            </span>
            <span className="material-symbols-outlined text-[16px] text-blue-600">
              two_wheeler
            </span>
          </div>
          <p className="mt-1.5 text-xl font-bold text-neutral-900">
            {formatBRL(hoje.taxasEntregaHoje)}
          </p>
          <p className="text-[11px] text-neutral-500">
            {hoje.qtdEntregasHoje} entrega(s) hoje
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-neutral-500">
              Faturamento
            </span>
            <select
              aria-label="Selecionar mês"
              value={mesSelecionado}
              onChange={(e) =>
                router.push(`/admin/pedidos?mes=${e.target.value}`)
              }
              className="rounded-md border border-neutral-200 bg-neutral-50 px-1.5 py-0.5 text-[11px] font-medium text-neutral-700 outline-none focus:border-primary"
            >
              {meses.map((m) => (
                <option key={m.valor} value={m.valor}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-1.5 text-xl font-bold text-emerald-700">
            {formatBRL(faturamento.total)}
          </p>
          <p className="text-[11px] text-neutral-500">
            {faturamento.quantidade} pedido(s) confirmado(s)
          </p>
        </div>
      </section>

      {/* Filtros + Lista de pedidos */}
      <section className="flex flex-col rounded-xl border border-neutral-200/80 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <span className="material-symbols-outlined pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-neutral-400">
              search
            </span>
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por #número, nome ou telefone..."
              className="w-full rounded-lg border border-neutral-200 bg-neutral-50/60 py-2 pr-8 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "TODOS", label: "Todos" },
                { id: "ANDAMENTO", label: "Em andamento" },
                { id: "ENTREGUES", label: "Entregues" },
                { id: "CANCELADOS", label: "Cancelados" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFiltro(f.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  filtro === f.id
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {pedidosFiltrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
            <span className="material-symbols-outlined text-[34px] text-neutral-300">
              receipt_long
            </span>
            <p className="text-sm font-medium text-neutral-600">
              {pedidos.length === 0
                ? "Nenhum pedido registrado ainda."
                : "Nenhum pedido encontrado com esses filtros."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {pedidosFiltrados.map((p) => {
              const st =
                ORDER_STATUS_STYLE[p.status as StatusPedidoView] ??
                ORDER_STATUS_STYLE.AGUARDANDO_PAGAMENTO;

              return (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-neutral-50/70 sm:px-5"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-neutral-900">
                        #{p.numero}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${st.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                        {STATUS_LABEL_CURTO[p.status as StatusPedidoView] ??
                          p.status}
                      </span>
                      <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                        {p.formaPagamento === "DINHEIRO" ? "Dinheiro" : "PIX"}
                      </span>
                      <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                        {p.tipoEntrega === "DELIVERY" ? "Entrega" : "Retirada"}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-neutral-500">
                      <span className="font-medium text-neutral-700">
                        {p.clienteNome}
                      </span>
                      <span>·</span>
                      <span>{p.clienteTelefone}</span>
                      <span>·</span>
                      <span>{dataCurta(p.criadoEm)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-neutral-900">
                      {formatBRL(p.total)}
                    </span>

                    <Link
                      href={`/admin/pedidos/${p.id}`}
                      className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
                    >
                      Ver
                    </Link>

                    {p.podeCancelar ? (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => setCancelTarget(p)}
                        className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        Cancelar
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="border-t border-neutral-100 px-5 py-3 text-xs text-neutral-400">
          Mostrando os pedidos mais recentes. Cancelar um pedido PIX já pago
          dispara o estorno total no PSP.
        </div>
      </section>

      <ConfirmDialog
        open={cancelTarget !== null}
        onClose={() => setCancelTarget(null)}
        onConfirm={confirmarCancelamento}
        loading={pending}
        variant="danger"
        title={
          cancelTarget ? `Cancelar pedido #${cancelTarget.numero}?` : ""
        }
        description={
          cancelTarget?.formaPagamento === "PIX"
            ? "Se o PIX já foi pago, o sistema tentará realizar o estorno total automaticamente no PSP antes de cancelar."
            : "O pedido será marcado como cancelado imediatamente."
        }
        confirmLabel="Confirmar cancelamento"
      />
    </div>
  );
}
