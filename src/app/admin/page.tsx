import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import {
  getConfigLojaAdmin,
  getDashboardHoje,
  getPedidosAdmin,
} from "@/features/admin/operacao-data";
import { ORDER_STATUS_STYLE } from "@/features/admin/status-styles";
import { STATUS_LABEL_CURTO } from "@/features/pedido/status";
import type { StatusPedidoView } from "@/features/pedido/types";
import { formatBRL } from "@/lib/format";

export const dynamic = "force-dynamic";

function horaCurta(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function AdminHome() {
  const [user, hoje, pedidosRecentes, config] = await Promise.all([
    requireAdmin(),
    getDashboardHoje(),
    getPedidosAdmin(6),
    getConfigLojaAdmin(),
  ]);

  const kpis = [
    {
      label: "Pedidos recebidos",
      valor: String(hoje.recebidos),
      desc: "Total recebido hoje",
      icon: "receipt_long",
      iconBg: "bg-neutral-100 text-neutral-700",
    },
    {
      label: "Em andamento",
      valor: String(hoje.emAndamento),
      desc: "Na fila, preparo ou rota",
      icon: "skillet",
      iconBg: "bg-amber-50 text-amber-600",
    },
    {
      label: "Concluídos",
      valor: String(hoje.entregues),
      desc:
        hoje.cancelados > 0
          ? `${hoje.cancelados} cancelado(s) hoje`
          : "Entregues hoje",
      icon: "check_circle",
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Faturamento do dia",
      valor: formatBRL(hoje.faturamentoHoje),
      desc: "Pedidos confirmados hoje",
      icon: "payments",
      iconBg: "bg-primary/10 text-primary",
    },
  ];

  const atalhos = [
    {
      href: "/cozinha",
      icon: "skillet",
      titulo: "Painel da Cozinha (KDS)",
      desc: "Acompanhar preparo e reimpressão",
    },
    {
      href: "/admin/catalogo",
      icon: "icecream",
      titulo: "Catálogo",
      desc: "Categorias, produtos e estoque",
    },
    {
      href: "/admin/pedidos",
      icon: "receipt_long",
      titulo: "Pedidos",
      desc: "Acompanhar, filtrar e cancelar",
    },
    {
      href: "/admin/clientes",
      icon: "group",
      titulo: "Clientes",
      desc: "Histórico e bloqueio anti-trote",
    },
    {
      href: "/admin/config",
      icon: "settings",
      titulo: "Configurações",
      desc: "Taxas, bairros e horários",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho */}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            Visão geral
          </h1>
          <p className="mt-0.5 text-sm text-neutral-500">
            Olá, {user.nome}. Acompanhe a operação de hoje
            {config.nomeLoja ? ` em ${config.nomeLoja}` : ""}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/cozinha"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-primary/90"
          >
            <span className="material-symbols-outlined text-[16px]">
              skillet
            </span>
            Abrir Cozinha (KDS)
          </Link>

          <Link
            href="/admin/config"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              config.pausado
                ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                config.pausado ? "bg-amber-500" : "bg-emerald-500"
              }`}
            />
            {config.pausado ? "Loja pausada" : "Recebendo pedidos"}
          </Link>
        </div>
      </header>

      {/* Indicadores do dia */}
      <section
        aria-label="Indicadores de hoje"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {kpis.map((k) => (
          <div
            key={k.label}
            className="flex flex-col justify-between gap-3 rounded-xl border border-neutral-200/80 bg-white p-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-500">
                {k.label}
              </span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${k.iconBg}`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {k.icon}
                </span>
              </span>
            </div>
            <div>
              <p className="text-2xl font-bold tracking-tight text-neutral-900">
                {k.valor}
              </p>
              <p className="mt-0.5 text-xs text-neutral-500">{k.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Conteúdo operacional: Pedidos recentes + Atalhos */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Pedidos recentes */}
        <section className="flex flex-col rounded-xl border border-neutral-200/80 bg-white shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Pedidos recentes
              </h2>
              <p className="text-xs text-neutral-500">
                Últimas movimentações registradas no sistema
              </p>
            </div>
            <Link
              href="/admin/pedidos"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Ver todos
              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </Link>
          </div>

          {pedidosRecentes.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <span className="material-symbols-outlined text-[32px] text-neutral-300">
                receipt_long
              </span>
              <p className="text-sm text-neutral-500">
                Nenhum pedido registrado ainda.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {pedidosRecentes.map((p) => {
                const st =
                  ORDER_STATUS_STYLE[p.status as StatusPedidoView] ??
                  ORDER_STATUS_STYLE.AGUARDANDO_PAGAMENTO;
                return (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-neutral-50/70"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="text-sm font-bold text-neutral-900">
                        #{p.numero}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-neutral-800">
                          {p.clienteNome}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {p.tipoEntrega === "DELIVERY"
                            ? "Entrega"
                            : "Retirada"}{" "}
                          · {p.formaPagamento === "DINHEIRO" ? "Dinheiro" : "PIX"}{" "}
                          · {horaCurta(p.criadoEm)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${st.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                        {STATUS_LABEL_CURTO[p.status as StatusPedidoView] ??
                          p.status}
                      </span>
                      <span className="w-20 text-right text-sm font-semibold text-neutral-900">
                        {formatBRL(p.total)}
                      </span>
                      <Link
                        href={`/admin/pedidos/${p.id}`}
                        className="rounded-lg border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100"
                      >
                        Ver
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Coluna lateral: Atalhos + Repasse entregador */}
        <div className="flex flex-col gap-4">
          <section className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-xs">
            <h2 className="mb-3 text-sm font-semibold text-neutral-900">
              Acesso rápido
            </h2>
            <div className="flex flex-col gap-2">
              {atalhos.map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="group flex items-center gap-3 rounded-xl border border-neutral-100 p-2.5 transition hover:border-primary/25 hover:bg-primary/[0.03]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 transition group-hover:bg-primary/10 group-hover:text-primary">
                    <span className="material-symbols-outlined text-[19px]">
                      {a.icon}
                    </span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-neutral-900">
                      {a.titulo}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {a.desc}
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-neutral-300 transition group-hover:text-primary">
                    chevron_right
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-neutral-200/80 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-500">
                Repasse ao entregador (hoje)
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <span className="material-symbols-outlined text-[16px]">
                  two_wheeler
                </span>
              </span>
            </div>
            <p className="mt-2 text-xl font-bold text-neutral-900">
              {formatBRL(hoje.taxasEntregaHoje)}
            </p>
            <p className="mt-0.5 text-xs text-neutral-500">
              {hoje.qtdEntregasHoje} entrega(s) concluída(s) hoje
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
