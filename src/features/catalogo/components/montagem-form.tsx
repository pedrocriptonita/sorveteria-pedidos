"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "../cart/cart-provider";
import { calcularPreco, nomeTamanho, resumirOpcoes } from "../pricing";
import type { GrupoOpcaoView, ProdutoView, SelecaoConfig } from "../types";
import { formatBRL } from "@/lib/format";
import { agendarToast } from "./toast-global";

export function MontagemForm({
  produto,
  linhaIdEdicao = null,
}: {
  produto: ProdutoView;
  linhaIdEdicao?: string | null;
}) {
  const router = useRouter();
  const { adicionar, substituir, itens, pronto } = useCart();

  const linhaEdicao = linhaIdEdicao
    ? itens.find((i) => i.linhaId === linhaIdEdicao)
    : undefined;
  const editando = linhaEdicao !== undefined;

  const [config, setConfig] = useState<SelecaoConfig>(
    () =>
      linhaEdicao?.config ?? {
        tamanhoId: produto.tamanhos[0]?.id ?? null,
        selecoes: {},
      },
  );
  const [quantidade, setQuantidade] = useState(
    () => linhaEdicao?.quantidade ?? 1,
  );
  const [observacao, setObservacao] = useState(
    () => linhaEdicao?.observacao ?? "",
  );
  const [gruposColapsados, setGruposColapsados] = useState<Set<string>>(
    () => new Set<string>(),
  );

  function toggleColapso(grupoId: string) {
    setGruposColapsados((prev) => {
      const next = new Set(prev);
      if (next.has(grupoId)) next.delete(grupoId);
      else next.add(grupoId);
      return next;
    });
  }

  const resultado = useMemo(
    () => calcularPreco(produto, config),
    [produto, config],
  );
  const valido = resultado.erros.length === 0;

  if (linhaIdEdicao && !pronto) {
    return (
      <p className="py-16 text-center text-sm text-[#6B5E5B]">Carregando…</p>
    );
  }

  function setTamanho(id: string) {
    setConfig((c) => ({ ...c, tamanhoId: id }));
  }

  function toggleItem(grupo: GrupoOpcaoView, itemId: string) {
    setConfig((c) => {
      const atual = c.selecoes[grupo.id] ?? [];

      if (grupo.tipo === "UNICO") {
        const proximo = atual.includes(itemId) ? [] : [itemId];
        return { ...c, selecoes: { ...c.selecoes, [grupo.id]: proximo } };
      }

      let proximo: string[];
      if (atual.includes(itemId)) {
        proximo = atual.filter((id) => id !== itemId);
      } else {
        if (grupo.max !== null && atual.length >= grupo.max) return c;
        proximo = [...atual, itemId];
      }
      return { ...c, selecoes: { ...c.selecoes, [grupo.id]: proximo } };
    });
  }

  function adicionarAoCarrinho() {
    if (!valido) return;
    const item = {
      produtoId: produto.id,
      nomeProduto: produto.nome,
      montavel: produto.montavel,
      tamanhoNome: nomeTamanho(produto, config),
      opcoesResumo: resumirOpcoes(produto, config),
      quantidade,
      precoUnitario: resultado.precoUnitario,
      observacao: observacao.trim() || undefined,
      config,
    };
    if (editando) {
      substituir(linhaIdEdicao!, item);
      router.push("/carrinho");
    } else {
      adicionar(item);
      agendarToast("Adicionado ao carrinho!");
      router.push("/");
    }
  }

  const passoBase = produto.tamanhos.length > 0 ? 1 : 0;

  return (
    <div className="flex flex-col gap-4 pb-44">
      {/* Tamanhos */}
      {produto.tamanhos.length > 0 ? (
        <fieldset className="overflow-hidden rounded-2xl border border-[#F0E1DC] bg-white shadow-[0_3px_14px_rgba(31,20,18,0.04)]">
          <legend className="sr-only">Tamanho</legend>
          <div className="flex items-center justify-between gap-2 border-b border-[#F7EAE6] bg-[#FFF9F5] px-4 py-3">
            <div>
              <p className="text-sm font-extrabold text-[#1F1412]">
                1. Escolha o tamanho
              </p>
              <p className="text-xs text-[#6B5E5B]">Selecione 1 opção</p>
            </div>
            <span className="rounded-full bg-[#FFD100] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1F1412]">
              Obrigatório
            </span>
          </div>

          <div className="flex flex-col gap-2 p-3">
            {produto.tamanhos.map((t) => {
              const ativo = config.tamanhoId === t.id;
              return (
                <label
                  key={t.id}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border-2 px-3.5 py-3 transition-all active:scale-[0.99] ${
                    ativo
                      ? "border-[#D61A1F] bg-[#FFF1F1] shadow-[0_2px_10px_rgba(214,26,31,0.08)]"
                      : "border-[#F0E1DC] bg-white hover:border-[#D61A1F]/40"
                  }`}
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="tamanho"
                    checked={ativo}
                    onChange={() => setTamanho(t.id)}
                  />
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        ativo
                          ? "border-[#D61A1F] bg-[#D61A1F]"
                          : "border-[#CBB9B4] bg-white"
                      }`}
                    >
                      {ativo ? (
                        <span className="h-2 w-2 rounded-full bg-white" />
                      ) : null}
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        ativo ? "text-[#1F1412]" : "text-[#4E3E3B]"
                      }`}
                    >
                      {t.nome}
                    </span>
                  </span>
                  <span
                    className={`text-sm font-extrabold ${
                      ativo ? "text-[#D61A1F]" : "text-[#1F1412]"
                    }`}
                  >
                    {formatBRL(t.precoBase)}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      {/* Grupos de opções (sabores, acompanhamentos, etc.) */}
      {produto.grupos.map((grupo, idx) => {
        const selecionados = config.selecoes[grupo.id] ?? [];
        const noMaximo =
          grupo.max !== null && selecionados.length >= grupo.max;
        const colapsado = gruposColapsados.has(grupo.id);
        const minNecessario = grupo.obrigatorio ? Math.max(1, grupo.min) : grupo.min;
        const completo =
          minNecessario > 0
            ? selecionados.length >= minNecessario
            : selecionados.length > 0;
        const titulo =
          grupo.nome.charAt(0).toUpperCase() + grupo.nome.slice(1);
        const usarGrade =
          grupo.tipo === "MULTIPLO" &&
          grupo.itens.every((it) => it.nome.length <= 22);

        return (
          <fieldset
            key={grupo.id}
            className="overflow-hidden rounded-2xl border border-[#F0E1DC] bg-white shadow-[0_3px_14px_rgba(31,20,18,0.04)]"
          >
            <legend className="sr-only">{titulo}</legend>

            <button
              type="button"
              onClick={() => toggleColapso(grupo.id)}
              aria-expanded={!colapsado}
              className="flex w-full items-center justify-between gap-2 border-b border-[#F7EAE6] bg-[#FFF9F5] px-4 py-3 text-left transition hover:bg-[#FFF3EC]"
            >
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#1F1412]">
                  {passoBase + idx + 1}. {titulo}
                </p>
                <p className="mt-0.5 text-xs text-[#6B5E5B]">
                  {grupo.tipo === "UNICO" ? "Escolha 1 opção" : "Escolha vários"}
                  {grupo.cotaGratis > 0 ? ` · ${grupo.cotaGratis} grátis` : ""}
                  {grupo.max !== null ? ` · até ${grupo.max}` : ""}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {grupo.max !== null ? (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      completo
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-white text-[#6B5E5B] ring-1 ring-[#EBDAD4]"
                    }`}
                  >
                    {selecionados.length}/{grupo.max}
                  </span>
                ) : selecionados.length > 0 ? (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    {selecionados.length} sel.
                  </span>
                ) : null}

                {grupo.obrigatorio ? (
                  completo ? (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      <span className="material-symbols-outlined text-[12px]">
                        check
                      </span>
                      OK
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#FFD100] px-2.5 py-0.5 text-[10px] font-extrabold text-[#1F1412]">
                      Obrigatório
                    </span>
                  )
                ) : null}

                <span
                  className={`material-symbols-outlined text-[20px] text-[#8A7A76] transition-transform duration-200 ${
                    colapsado ? "" : "rotate-180"
                  }`}
                  aria-hidden
                >
                  expand_more
                </span>
              </div>
            </button>

            {!colapsado ? (
              <div
                className={`p-3 ${
                  usarGrade
                    ? "grid grid-cols-1 gap-2 sm:grid-cols-2"
                    : "flex flex-col gap-2"
                }`}
              >
                {grupo.itens.map((item) => {
                  const marcado = selecionados.includes(item.id);
                  const desabilitado =
                    !item.disponivel ||
                    (grupo.tipo === "MULTIPLO" && noMaximo && !marcado);

                  return (
                    <label
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border-2 px-3 py-2.5 transition-all ${
                        desabilitado
                          ? "cursor-not-allowed border-[#F3EAE7] bg-[#FAF6F4] opacity-55"
                          : marcado
                            ? "cursor-pointer border-[#D61A1F] bg-[#FFF1F1] shadow-[0_2px_8px_rgba(214,26,31,0.08)]"
                            : "cursor-pointer border-[#F0E1DC] bg-white hover:border-[#D61A1F]/40 active:scale-[0.99]"
                      }`}
                    >
                      <input
                        className="sr-only"
                        type={grupo.tipo === "UNICO" ? "radio" : "checkbox"}
                        name={`grupo-${grupo.id}`}
                        checked={marcado}
                        disabled={desabilitado}
                        onChange={() => toggleItem(grupo, item.id)}
                      />
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center border-2 transition ${
                            grupo.tipo === "UNICO" ? "rounded-full" : "rounded-md"
                          } ${
                            marcado
                              ? "border-[#D61A1F] bg-[#D61A1F] text-white"
                              : "border-[#CBB9B4] bg-white"
                          }`}
                        >
                          {marcado ? (
                            <span className="material-symbols-outlined text-[14px] font-bold">
                              check
                            </span>
                          ) : null}
                        </span>
                        <span
                          className={`truncate text-sm ${
                            marcado
                              ? "font-bold text-[#1F1412]"
                              : "font-medium text-[#4E3E3B]"
                          }`}
                        >
                          {item.nome}
                        </span>
                      </span>

                      {!item.disponivel ? (
                        <span className="shrink-0 rounded-full bg-neutral-200 px-2 py-0.5 text-[10px] font-semibold text-neutral-600">
                          Esgotado
                        </span>
                      ) : item.precoExtra > 0 ? (
                        <span
                          className={`shrink-0 text-xs font-bold ${
                            marcado ? "text-[#D61A1F]" : "text-[#6B5E5B]"
                          }`}
                        >
                          + {formatBRL(item.precoExtra)}
                        </span>
                      ) : null}
                    </label>
                  );
                })}
              </div>
            ) : null}
          </fieldset>
        );
      })}

      {/* Observação do item */}
      <div className="flex flex-col gap-2 rounded-2xl border border-[#F0E1DC] bg-white p-4 shadow-[0_3px_14px_rgba(31,20,18,0.04)]">
        <label
          htmlFor="obs-item"
          className="flex items-center gap-1.5 text-sm font-bold text-[#1F1412]"
        >
          <span className="material-symbols-outlined text-[18px] text-[#D61A1F]">
            edit_note
          </span>
          Alguma observação?
          <span className="text-xs font-normal text-[#8A7A76]">(opcional)</span>
        </label>
        <textarea
          id="obs-item"
          rows={2}
          maxLength={200}
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
          placeholder="Ex.: sem granola, caprichar no leite condensado…"
          className="w-full rounded-xl border border-[#EBDAD4] bg-[#FFF9F5]/60 px-3 py-2.5 text-sm text-[#1F1412] outline-none transition placeholder:text-[#9D8D89] focus:border-[#D61A1F] focus:bg-white focus:ring-2 focus:ring-[#D61A1F]/15"
        />
      </div>

      {/* Barra de ação FIXA flutuante acima do BottomNav */}
      <div className="fixed inset-x-0 bottom-20 z-40 border-t border-[#F0E1DC] bg-white/95 shadow-[0_-8px_24px_rgba(31,20,18,0.1)] backdrop-blur-md">
        <div className="mx-auto flex max-w-lg flex-col gap-2 px-4 py-3">
          {!valido ? (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#D61A1F]">
              <span className="material-symbols-outlined text-[15px]">
                info
              </span>
              {resultado.erros[0]}
            </p>
          ) : null}

          <div className="flex items-center gap-3">
            {/* Seletor de quantidade */}
            <div className="flex items-center rounded-xl border border-[#EBDAD4] bg-[#FFF9F5] p-1">
              <button
                type="button"
                onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
                aria-label="Diminuir quantidade"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-lg font-bold text-[#D61A1F] transition hover:bg-white active:scale-90"
              >
                −
              </button>
              <span className="w-7 text-center text-sm font-extrabold text-[#1F1412]">
                {quantidade}
              </span>
              <button
                type="button"
                onClick={() => setQuantidade((q) => q + 1)}
                aria-label="Aumentar quantidade"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-lg font-bold text-[#D61A1F] transition hover:bg-white active:scale-90"
              >
                +
              </button>
            </div>

            {/* Botão CTA principal */}
            <button
              type="button"
              onClick={adicionarAoCarrinho}
              disabled={!valido}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#D61A1F] px-4 text-sm font-extrabold text-white shadow-[0_4px_14px_rgba(214,26,31,0.3)] transition hover:bg-[#B81419] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#E7A2A4] disabled:shadow-none"
            >
              <span>{editando ? "Salvar" : "Adicionar"}</span>
              <span className="rounded-md bg-white/20 px-2 py-0.5 text-xs font-extrabold">
                {formatBRL(resultado.precoUnitario * quantidade)}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
