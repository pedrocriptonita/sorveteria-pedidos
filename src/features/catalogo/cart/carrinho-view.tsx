"use client";

import Link from "next/link";
import { useCart } from "./cart-provider";
import { formatBRL } from "@/lib/format";

/**
 * UI do carrinho no tema Qbombom. Recebe o pedido mínimo da loja (server) e
 * BLOQUEIA o avanço para o checkout enquanto o subtotal estiver abaixo dele.
 */
export function CarrinhoView({ pedidoMinimo }: { pedidoMinimo: number | null }) {
  const { itens, subtotal, alterarQuantidade, remover, limpar, pronto } =
    useCart();

  if (!pronto) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-20 text-[#6B5E5B]">
        <span className="material-symbols-outlined animate-spin text-[28px] text-[#D61A1F]">
          progress_activity
        </span>
        <p className="text-sm font-medium">Carregando carrinho…</p>
      </div>
    );
  }

  if (itens.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-[#F0E1DC] bg-white px-6 py-16 text-center shadow-[0_4px_18px_rgba(31,20,18,0.05)]">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF1F1] text-[#D61A1F]">
          <span className="material-symbols-outlined text-[32px]">
            shopping_cart
          </span>
        </div>
        <div>
          <h1 className="text-lg font-extrabold text-[#1F1412]">
            Seu carrinho está vazio
          </h1>
          <p className="mt-1 text-sm text-[#6B5E5B]">
            Explore o cardápio e escolha seus sorvetes, picolés ou açaí.
          </p>
        </div>
        <Link
          href="/"
          className="mt-1 inline-flex items-center gap-2 rounded-xl bg-[#D61A1F] px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_14px_rgba(214,26,31,0.28)] transition hover:bg-[#B81419] active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[18px]">
            restaurant_menu
          </span>
          Ver cardápio
        </Link>
      </div>
    );
  }

  const totalUnidades = itens.reduce((acc, it) => acc + it.quantidade, 0);
  const abaixoDoMinimo = pedidoMinimo !== null && subtotal < pedidoMinimo;
  const faltam = pedidoMinimo !== null ? pedidoMinimo - subtotal : 0;

  return (
    <div className="flex flex-col gap-5 pb-4">
      {/* Cabeçalho */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="h-6 w-1.5 rounded-full bg-gradient-to-b from-[#D61A1F] to-[#FFD100]"
            aria-hidden
          />
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#1F1412]">
              Seu carrinho
            </h1>
            <p className="text-xs text-[#6B5E5B]">
              {totalUnidades} {totalUnidades === 1 ? "item" : "itens"} adicionado
              {totalUnidades === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={limpar}
          className="inline-flex items-center gap-1 rounded-full border border-[#EBDAD4] bg-white px-3 py-1.5 text-xs font-semibold text-[#6B5E5B] transition hover:border-[#D61A1F]/40 hover:bg-[#FFF1F1] hover:text-[#D61A1F]"
        >
          <span className="material-symbols-outlined text-[15px]">
            delete_sweep
          </span>
          Limpar
        </button>
      </header>

      {/* Lista de itens */}
      <ul className="flex flex-col gap-3">
        {itens.map((item) => (
          <li
            key={item.linhaId}
            className="flex flex-col gap-3 rounded-2xl border border-[#F0E1DC] bg-white p-4 shadow-[0_3px_14px_rgba(31,20,18,0.04)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-extrabold text-[#1F1412]">
                    {item.nomeProduto}
                  </p>
                  {item.montavel ? (
                    <span className="rounded-full bg-[#FFD100]/45 px-2 py-0.5 text-[10px] font-extrabold text-[#6D4C00]">
                      Montável
                    </span>
                  ) : null}
                </div>

                {item.tamanhoNome ? (
                  <p className="mt-0.5 text-xs font-semibold text-[#6B5E5B]">
                    Tamanho: {item.tamanhoNome}
                  </p>
                ) : null}

                {item.opcoesResumo.length > 0 ? (
                  <div className="mt-1.5 flex flex-col gap-1">
                    {item.opcoesResumo.map((op) => (
                      <p
                        key={op.grupoNome}
                        className="text-xs leading-snug text-[#6B5E5B]"
                      >
                        <span className="font-semibold text-[#4E3E3B]">
                          {op.grupoNome}:
                        </span>{" "}
                        {op.itens.join(", ")}
                      </p>
                    ))}
                  </div>
                ) : null}

                {item.observacao ? (
                  <p className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-[#FFF8D6] px-2 py-1 text-xs italic text-[#5C4300]">
                    <span className="material-symbols-outlined text-[14px]">
                      edit_note
                    </span>
                    “{item.observacao}”
                  </p>
                ) : null}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {item.montavel ? (
                  <Link
                    href={`/produto/${item.produtoId}?editar=${item.linhaId}`}
                    aria-label={`Editar ${item.nomeProduto}`}
                    title="Editar"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EBDAD4] bg-[#FFF9F5] text-[#4E3E3B] transition hover:border-[#D61A1F]/40 hover:bg-[#FFF1F1] hover:text-[#D61A1F]"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      edit
                    </span>
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => remover(item.linhaId)}
                  aria-label={`Remover ${item.nomeProduto}`}
                  title="Remover"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#8A7A76] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    delete
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#F7EAE6] pt-3">
              {/* Stepper de quantidade */}
              <div className="flex items-center rounded-xl border border-[#EBDAD4] bg-[#FFF9F5] p-0.5">
                <button
                  type="button"
                  onClick={() =>
                    alterarQuantidade(item.linhaId, item.quantidade - 1)
                  }
                  aria-label="Diminuir quantidade"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-base font-bold text-[#D61A1F] transition hover:bg-white active:scale-90"
                >
                  −
                </button>
                <span className="w-7 text-center text-sm font-extrabold text-[#1F1412]">
                  {item.quantidade}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    alterarQuantidade(item.linhaId, item.quantidade + 1)
                  }
                  aria-label="Aumentar quantidade"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-base font-bold text-[#D61A1F] transition hover:bg-white active:scale-90"
                >
                  +
                </button>
              </div>

              <div className="text-right">
                {item.quantidade > 1 ? (
                  <p className="text-[11px] text-[#8A7A76]">
                    {formatBRL(item.precoUnitario)} cada
                  </p>
                ) : null}
                <span className="text-base font-extrabold text-[#D61A1F]">
                  {formatBRL(item.precoUnitario * item.quantidade)}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Resumo + Ações */}
      <section className="flex flex-col gap-3 rounded-2xl border border-[#F0E1DC] bg-white p-4 shadow-[0_4px_18px_rgba(31,20,18,0.05)]">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-[#6B5E5B]">Subtotal</span>
          <span className="text-xl font-extrabold text-[#1F1412]">
            {formatBRL(subtotal)}
          </span>
        </div>

        <Link
          href="/"
          className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#F0E1DC] bg-[#FFF9F5] text-sm font-bold text-[#4E3E3B] transition hover:border-[#D61A1F]/40 hover:bg-[#FFF1F1] hover:text-[#D61A1F]"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Adicionar mais itens
        </Link>

        {abaixoDoMinimo ? (
          <>
            <div className="flex items-start gap-2 rounded-xl border border-[#FFD100]/70 bg-[#FFF8D6] px-3.5 py-2.5 text-xs text-[#5C4300]">
              <span className="material-symbols-outlined mt-0.5 text-[16px] text-[#B8860B]">
                info
              </span>
              <span>
                Pedido mínimo de{" "}
                <strong className="font-bold">
                  {formatBRL(pedidoMinimo!)}
                </strong>
                . Faltam{" "}
                <strong className="font-bold">{formatBRL(faltam)}</strong> para
                finalizar.
              </span>
            </div>
            <button
              type="button"
              disabled
              className="flex h-12 w-full cursor-not-allowed items-center justify-center rounded-xl bg-[#E7A2A4] text-sm font-extrabold text-white"
            >
              Finalizar pedido
            </button>
          </>
        ) : (
          <Link
            href="/pedidos"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D61A1F] text-sm font-extrabold text-white shadow-[0_4px_14px_rgba(214,26,31,0.3)] transition hover:bg-[#B81419] active:scale-[0.98]"
          >
            Finalizar pedido
            <span className="material-symbols-outlined text-[18px]">
              arrow_forward
            </span>
          </Link>
        )}
      </section>
    </div>
  );
}
