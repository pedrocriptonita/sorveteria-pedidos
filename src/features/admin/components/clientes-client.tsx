"use client";

import { useMemo, useState, useTransition } from "react";
import { toggleClienteBloqueado } from "@/features/admin/operacao-actions";
import type { ClienteAdmin } from "@/features/admin/types";
import {
  ConfirmDialog,
  isNextRedirect,
  useAdminToast,
} from "@/features/admin/components/admin-ui";

type FiltroCliente = "TODOS" | "ATIVOS" | "BLOQUEADOS";

export function ClientesClient({ clientes }: { clientes: ClienteAdmin[] }) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroCliente>("TODOS");
  const [alvo, setAlvo] = useState<ClienteAdmin | null>(null);

  const clientesFiltrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return clientes.filter((c) => {
      if (filtro === "ATIVOS" && c.bloqueado) return false;
      if (filtro === "BLOQUEADOS" && !c.bloqueado) return false;
      if (!q) return true;
      return (
        c.nome.toLowerCase().includes(q) ||
        c.telefone.toLowerCase().includes(q)
      );
    });
  }, [clientes, busca, filtro]);

  const totalBloqueados = clientes.filter((c) => c.bloqueado).length;

  function confirmarToggle() {
    if (!alvo) return;
    const c = alvo;
    const fd = new FormData();
    fd.set("id", c.id);
    setAlvo(null);
    startTransition(async () => {
      try {
        await toggleClienteBloqueado(fd);
        toast.success(
          c.bloqueado
            ? `${c.nome} desbloqueado(a).`
            : `${c.nome} bloqueado(a) para pagamento em dinheiro.`,
        );
      } catch (err) {
        if (isNextRedirect(err)) throw err;
        toast.error("Não foi possível atualizar o status do cliente.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            Clientes
          </h1>
          <p className="mt-0.5 text-sm text-neutral-500">
            Bloquear impede o cliente de pagar em dinheiro (mitigação anti-trote).{" "}
            {clientes.length} cadastrado(s)
            {totalBloqueados > 0 ? `, ${totalBloqueados} bloqueado(s)` : ""}.
          </p>
        </div>
      </header>

      <section className="flex flex-col rounded-xl border border-neutral-200/80 bg-white shadow-xs">
        {/* Busca e filtro */}
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <span className="material-symbols-outlined pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-neutral-400">
              search
            </span>
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar por nome ou telefone..."
              className="w-full rounded-lg border border-neutral-200 bg-neutral-50/60 py-2 pr-8 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "TODOS", label: "Todos" },
                { id: "ATIVOS", label: "Ativos" },
                { id: "BLOQUEADOS", label: "Bloqueados" },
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

        {clientesFiltrados.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-14 text-center">
            <span className="material-symbols-outlined text-[34px] text-neutral-300">
              group
            </span>
            <p className="text-sm font-medium text-neutral-600">
              {clientes.length === 0
                ? "Nenhum cliente cadastrado ainda."
                : "Nenhum cliente encontrado."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {clientesFiltrados.map((c) => (
              <li
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-neutral-50/70 sm:px-5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      c.bloqueado
                        ? "bg-red-50 text-red-600"
                        : "bg-neutral-100 text-neutral-700"
                    }`}
                  >
                    {c.nome.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-neutral-900">
                        {c.nome}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          c.bloqueado
                            ? "bg-red-50 text-red-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {c.bloqueado ? "Bloqueado" : "Ativo"}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500">
                      {c.telefone} · {c.qtdPedidos}{" "}
                      {c.qtdPedidos === 1 ? "pedido" : "pedidos"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={pending}
                  onClick={() => setAlvo(c)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                    c.bloqueado
                      ? "border-emerald-200 bg-emerald-50/60 text-emerald-700 hover:bg-emerald-100"
                      : "border-red-200 bg-white text-red-600 hover:bg-red-50"
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]">
                    {c.bloqueado ? "lock_open" : "block"}
                  </span>
                  {c.bloqueado ? "Desbloquear" : "Bloquear"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={alvo !== null}
        onClose={() => setAlvo(null)}
        onConfirm={confirmarToggle}
        loading={pending}
        variant={alvo?.bloqueado ? "default" : "warning"}
        title={
          alvo
            ? alvo.bloqueado
              ? `Desbloquear ${alvo.nome}?`
              : `Bloquear ${alvo.nome}?`
            : ""
        }
        description={
          alvo?.bloqueado
            ? "O cliente poderá voltar a escolher pagamento em dinheiro."
            : "O cliente continuará podendo pedir via PIX, mas não poderá selecionar pagamento em dinheiro."
        }
        confirmLabel={alvo?.bloqueado ? "Desbloquear" : "Bloquear"}
      />
    </div>
  );
}
