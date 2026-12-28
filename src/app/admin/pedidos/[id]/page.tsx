import Link from "next/link";
import { notFound } from "next/navigation";
import { getPedidoAdminDetalhe } from "@/features/admin/operacao-data";
import { ORDER_STATUS_STYLE } from "@/features/admin/status-styles";
import { PedidoDetalheActions } from "@/features/admin/components/pedido-detalhe-actions";
import { STATUS_LABEL_CURTO } from "@/features/pedido/status";
import type { StatusPedidoView } from "@/features/pedido/types";
import { formatBRL } from "@/lib/format";

export const dynamic = "force-dynamic";

function dataCompleta(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function PedidoAdminDetalhePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pedido = await getPedidoAdminDetalhe(id);
  if (!pedido) notFound();

  const st =
    ORDER_STATUS_STYLE[pedido.status as StatusPedidoView] ??
    ORDER_STATUS_STYLE.AGUARDANDO_PAGAMENTO;

  return (
    <div className="flex flex-col gap-6">
      {/* Navegação de volta */}
      <div className="flex flex-col gap-3">
        <Link
          href="/admin/pedidos"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-neutral-500 transition hover:text-primary"
        >
          <span className="material-symbols-outlined text-[16px]">
            arrow_back
          </span>
          Voltar para pedidos
        </Link>

        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
                Pedido #{pedido.numero}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${st.badge}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                {STATUS_LABEL_CURTO[pedido.status as StatusPedidoView] ??
                  pedido.status}
              </span>
            </div>
            <p className="text-xs text-neutral-500">
              Recebido em {dataCompleta(pedido.criadoEm)}
            </p>
          </div>

          <PedidoDetalheActions
            pedidoId={pedido.id}
            numero={pedido.numero}
            formaPagamento={pedido.formaPagamento}
            podeCancelar={pedido.podeCancelar}
          />
        </header>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Itens do pedido */}
        <section className="flex flex-col rounded-xl border border-neutral-200/80 bg-white shadow-xs lg:col-span-2">
          <div className="border-b border-neutral-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-neutral-900">
              Itens do pedido ({pedido.itens.length})
            </h2>
          </div>

          <ul className="divide-y divide-neutral-100">
            {pedido.itens.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-4 px-5 py-3.5"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-sm font-semibold text-neutral-900">
                    {item.quantidade}× {item.nome}
                    {item.tamanho ? (
                      <span className="font-normal text-neutral-500">
                        {" "}
                        ({item.tamanho})
                      </span>
                    ) : null}
                  </p>
                  {item.opcoes.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {item.opcoes.map((op, idx) => (
                        <li
                          key={idx}
                          className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600"
                        >
                          {op.nome}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {item.observacao ? (
                    <p className="text-xs italic text-amber-700">
                      Obs.: {item.observacao}
                    </p>
                  ) : null}
                </div>

                <span className="shrink-0 text-sm font-semibold text-neutral-900">
                  {formatBRL(item.precoTotal)}
                </span>
              </li>
            ))}
          </ul>

          {pedido.observacao ? (
            <div className="border-t border-neutral-100 bg-amber-50/50 px-5 py-3">
              <p className="text-xs font-semibold text-amber-800">
                Observação geral do pedido
              </p>
              <p className="mt-0.5 text-sm text-amber-900">
                {pedido.observacao}
              </p>
            </div>
          ) : null}
        </section>

        {/* Coluna lateral: Cliente + Entrega + Pagamento */}
        <div className="flex flex-col gap-4">
          <section className="rounded-xl border border-neutral-200/80 bg-white p-5 shadow-xs">
            <h2 className="mb-3 text-sm font-semibold text-neutral-900">
              Cliente e entrega
            </h2>
            <div className="flex flex-col gap-2 text-sm">
              <div>
                <p className="font-semibold text-neutral-900">
                  {pedido.clienteNome}
                </p>
                <p className="text-xs text-neutral-500">
                  {pedido.clienteTelefone}
                </p>
              </div>
              <div className="border-t border-neutral-100 pt-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700">
                  <span className="material-symbols-outlined text-[15px]">
                    {pedido.tipoEntrega === "DELIVERY"
                      ? "two_wheeler"
                      : "storefront"}
                  </span>
                  {pedido.tipoEntrega === "DELIVERY" ? "Entrega" : "Retirada"}
                </span>
                {pedido.tipoEntrega === "DELIVERY" && pedido.enderecoSnapshot ? (
                  <div className="mt-2 flex flex-col gap-0.5 text-xs text-neutral-600">
                    <p>{pedido.enderecoSnapshot}</p>
                    {pedido.complementoSnapshot ? (
                      <p>Compl.: {pedido.complementoSnapshot}</p>
                    ) : null}
                    {pedido.bairroSnapshot ? (
                      <p>Bairro: {pedido.bairroSnapshot}</p>
                    ) : null}
                    {pedido.referenciaSnapshot ? (
                      <p>Ref.: {pedido.referenciaSnapshot}</p>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-neutral-200/80 bg-white p-5 shadow-xs">
            <h2 className="mb-3 text-sm font-semibold text-neutral-900">
              Pagamento
            </h2>
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between text-neutral-600">
                <span>Forma</span>
                <span className="font-semibold text-neutral-900">
                  {pedido.formaPagamento === "DINHEIRO" ? "Dinheiro" : "PIX"}
                </span>
              </div>
              {pedido.pagamentoStatus ? (
                <div className="flex items-center justify-between text-neutral-600">
                  <span>Status pagto.</span>
                  <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-700">
                    {pedido.pagamentoStatus}
                  </span>
                </div>
              ) : null}
              {pedido.trocoPara ? (
                <div className="flex items-center justify-between text-neutral-600">
                  <span>Troco para</span>
                  <span className="font-medium text-neutral-900">
                    {formatBRL(pedido.trocoPara)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between border-t border-neutral-100 pt-2 text-neutral-600">
                <span>Subtotal</span>
                <span>{formatBRL(pedido.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-neutral-600">
                <span>Taxa de entrega</span>
                <span>{formatBRL(pedido.taxaEntrega)}</span>
              </div>
              <div className="flex items-center justify-between border-t border-neutral-100 pt-2 text-base font-bold text-neutral-900">
                <span>Total</span>
                <span>{formatBRL(pedido.total)}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
