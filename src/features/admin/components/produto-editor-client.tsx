"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  criarGrupo,
  criarItem,
  criarTamanho,
  editarGrupo,
  editarItem,
  editarProduto,
  editarTamanho,
  excluirGrupo,
  excluirItem,
  excluirProduto,
  excluirTamanho,
  preencherSabores,
  preencherSaboresAcai,
  toggleItemDisponivel,
  toggleProdutoDisponivel,
} from "@/features/admin/actions";
import type { ProdutoAdminFull } from "@/features/admin/types";
import { FotoUpload } from "@/features/admin/components/foto-upload";
import {
  ADMIN_INPUT_CLS,
  ADMIN_SELECT_CLS,
  ConfirmDialog,
  isNextRedirect,
  useAdminToast,
} from "@/features/admin/components/admin-ui";

type ConfirmState =
  | { type: "none" }
  | { type: "excluir-produto" }
  | { type: "excluir-tamanho"; id: string; nome: string }
  | { type: "excluir-grupo"; id: string; nome: string }
  | { type: "excluir-item"; id: string; nome: string };

export function ProdutoEditorClient({
  produto,
}: {
  produto: ProdutoAdminFull;
}) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();
  const [confirm, setConfirm] = useState<ConfirmState>({ type: "none" });

  function run(fn: (fd: FormData) => Promise<void>, fd: FormData, msg: string) {
    startTransition(async () => {
      try {
        await fn(fd);
        toast.success(msg);
      } catch (err) {
        if (isNextRedirect(err)) throw err;
        toast.error("Não foi possível salvar a alteração.");
      }
    });
  }

  function handleConfirm() {
    if (confirm.type === "excluir-produto") {
      const fd = new FormData();
      fd.set("id", produto.id);
      setConfirm({ type: "none" });
      run(excluirProduto, fd, "Produto excluído.");
    } else if (confirm.type === "excluir-tamanho") {
      const fd = new FormData();
      fd.set("id", confirm.id);
      fd.set("produtoId", produto.id);
      setConfirm({ type: "none" });
      run(excluirTamanho, fd, "Tamanho removido.");
    } else if (confirm.type === "excluir-grupo") {
      const fd = new FormData();
      fd.set("id", confirm.id);
      fd.set("produtoId", produto.id);
      setConfirm({ type: "none" });
      run(excluirGrupo, fd, "Grupo excluído.");
    } else if (confirm.type === "excluir-item") {
      const fd = new FormData();
      fd.set("id", confirm.id);
      fd.set("produtoId", produto.id);
      setConfirm({ type: "none" });
      run(excluirItem, fd, "Opção removida.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb & Cabeçalho */}
      <div className="flex flex-col gap-3">
        <Link
          href="/admin/catalogo"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-neutral-500 transition hover:text-primary"
        >
          <span className="material-symbols-outlined text-[16px]">
            arrow_back
          </span>
          Voltar ao catálogo
        </Link>

        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
              {produto.nome}
            </h1>
            {produto.montavel ? (
              <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-600">
                Montável
              </span>
            ) : null}
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                produto.disponivel
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {produto.disponivel ? "Disponível" : "Esgotado"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                const fd = new FormData();
                fd.set("id", produto.id);
                run(
                  toggleProdutoDisponivel,
                  fd,
                  produto.disponivel
                    ? "Produto marcado como esgotado."
                    : "Produto disponibilizado.",
                );
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition disabled:opacity-50 ${
                produto.disponivel
                  ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {produto.disponivel ? "pause_circle" : "check_circle"}
              </span>
              {produto.disponivel ? "Marcar esgotado" : "Disponibilizar"}
            </button>

            <button
              type="button"
              disabled={pending}
              onClick={() => setConfirm({ type: "excluir-produto" })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[16px]">
                delete
              </span>
              Excluir produto
            </button>
          </div>
        </header>
      </div>

      {/* Informações básicas + Foto */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(
              editarProduto,
              new FormData(e.currentTarget),
              "Dados do produto salvos.",
            );
          }}
          className="flex flex-col gap-4 rounded-xl border border-neutral-200/80 bg-white p-5 shadow-xs lg:col-span-2"
        >
          <input type="hidden" name="id" value={produto.id} />
          <div>
            <h2 className="text-sm font-semibold text-neutral-900">
              Informações básicas
            </h2>
            <p className="text-xs text-neutral-500">
              Nome, descrição e preço exibidos no cardápio.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700 sm:col-span-2">
              Nome do produto
              <input
                name="nome"
                defaultValue={produto.nome}
                className={ADMIN_INPUT_CLS}
                required
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700 sm:col-span-2">
              Descrição
              <input
                name="descricao"
                defaultValue={produto.descricao ?? ""}
                placeholder="Ingredientes ou detalhes curtos (opcional)"
                className={ADMIN_INPUT_CLS}
              />
            </label>

            {produto.subcategorias.length > 0 ? (
              <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
                Subcategoria
                <select
                  name="subcategoriaId"
                  defaultValue={produto.subcategoriaId ?? ""}
                  className={`${ADMIN_SELECT_CLS} w-full`}
                >
                  <option value="">Sem subcategoria</option>
                  {produto.subcategorias.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nome}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <input
                type="hidden"
                name="subcategoriaId"
                defaultValue={produto.subcategoriaId ?? ""}
              />
            )}

            {!produto.montavel ? (
              <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
                Preço (R$)
                <input
                  name="preco"
                  defaultValue={produto.preco ?? ""}
                  inputMode="decimal"
                  className={ADMIN_INPUT_CLS}
                />
              </label>
            ) : null}
          </div>

          <div className="flex justify-end border-t border-neutral-100 pt-3">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:opacity-60"
            >
              {pending ? "Salvando..." : "Salvar alterações"}
            </button>
          </div>
        </form>

        <FotoUpload produtoId={produto.id} fotoAtual={produto.foto ?? null} />
      </div>

      {/* Seção Montável: Tamanhos + Grupos de opções */}
      {produto.montavel ? (
        <div className="flex flex-col gap-6">
          {/* Tamanhos */}
          <section className="flex flex-col gap-4 rounded-xl border border-neutral-200/80 bg-white p-5 shadow-xs">
            <div>
              <h2 className="text-sm font-semibold text-neutral-900">
                Tamanhos e preços base
              </h2>
              <p className="text-xs text-neutral-500">
                Defina os tamanhos disponíveis (ex.: 300ml, 500ml) e o valor
                inicial de cada um.
              </p>
            </div>

            {produto.tamanhos.length === 0 ? (
              <p className="rounded-lg border border-dashed border-neutral-200 py-4 text-center text-xs text-neutral-400">
                Nenhum tamanho cadastrado ainda.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {produto.tamanhos.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center gap-2 rounded-xl border border-neutral-100 bg-neutral-50/50 p-2.5"
                  >
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        run(
                          editarTamanho,
                          new FormData(e.currentTarget),
                          "Tamanho atualizado.",
                        );
                      }}
                      className="flex flex-1 flex-wrap items-center gap-2"
                    >
                      <input type="hidden" name="id" value={t.id} />
                      <input
                        type="hidden"
                        name="produtoId"
                        value={produto.id}
                      />
                      <input
                        name="nome"
                        defaultValue={t.nome}
                        className="min-w-[140px] flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-primary"
                        required
                      />
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-neutral-500">R$</span>
                        <input
                          name="precoBase"
                          defaultValue={t.precoBase}
                          inputMode="decimal"
                          className="w-24 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-primary"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={pending}
                        className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100"
                      >
                        Salvar
                      </button>
                    </form>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirm({
                          type: "excluir-tamanho",
                          id: t.id,
                          nome: t.nome,
                        })
                      }
                      aria-label={`Remover tamanho ${t.nome}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        delete
                      </span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                run(criarTamanho, new FormData(form), "Tamanho adicionado.");
                form.reset();
              }}
              className="flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-3"
            >
              <input type="hidden" name="produtoId" value={produto.id} />
              <input
                name="nome"
                placeholder="Novo tamanho (ex.: 500ml)"
                className="min-w-[180px] flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                required
              />
              <input
                name="precoBase"
                placeholder="Preço base (R$)"
                inputMode="decimal"
                className="w-32 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                required
              />
              <button
                type="submit"
                disabled={pending}
                className="inline-flex items-center gap-1 rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
              >
                <span className="material-symbols-outlined text-[16px]">
                  add
                </span>
                Adicionar tamanho
              </button>
            </form>
          </section>

          {/* Grupos de opções */}
          <section className="flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold text-neutral-900">
                Grupos de opções
              </h2>
              <p className="text-xs text-neutral-500">
                Configure sabores, coberturas, acompanhamentos e regras de
                seleção.
              </p>
            </div>

            {produto.grupos.map((g) => (
              <div
                key={g.id}
                className="flex flex-col gap-4 rounded-xl border border-neutral-200/80 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-neutral-900">
                      {g.nome}
                    </h3>
                    <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                      {g.tipo === "UNICO" ? "Escolha única" : "Múltipla escolha"}
                    </span>
                    {g.obrigatorio ? (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                        Obrigatório
                      </span>
                    ) : null}
                    {g.cotaGratis > 0 ? (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        {g.cotaGratis} grátis
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirm({
                        type: "excluir-grupo",
                        id: g.id,
                        nome: g.nome,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      delete
                    </span>
                    Excluir grupo
                  </button>
                </div>

                {/* Config do grupo */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    run(
                      editarGrupo,
                      new FormData(e.currentTarget),
                      "Configurações do grupo salvas.",
                    );
                  }}
                  className="grid grid-cols-2 gap-3 rounded-xl bg-neutral-50/70 p-3 sm:grid-cols-6"
                >
                  <input type="hidden" name="id" value={g.id} />
                  <input type="hidden" name="produtoId" value={produto.id} />

                  <label className="col-span-2 flex flex-col gap-1 text-xs font-medium text-neutral-600">
                    Nome do grupo
                    <input
                      name="nome"
                      defaultValue={g.nome}
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-xs font-medium text-neutral-600">
                    Tipo
                    <select
                      name="tipo"
                      defaultValue={g.tipo}
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary"
                    >
                      <option value="UNICO">Único</option>
                      <option value="MULTIPLO">Múltiplo</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 text-xs font-medium text-neutral-600">
                    Mínimo
                    <input
                      name="min"
                      type="number"
                      min={0}
                      defaultValue={g.min}
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-xs font-medium text-neutral-600">
                    Máximo
                    <input
                      name="max"
                      type="number"
                      min={0}
                      defaultValue={g.max ?? ""}
                      placeholder="Livre"
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1 text-xs font-medium text-neutral-600">
                    Cota grátis
                    <input
                      name="cotaGratis"
                      type="number"
                      min={0}
                      defaultValue={g.cotaGratis}
                      className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 outline-none focus:border-primary"
                    />
                  </label>

                  <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 sm:col-span-6">
                    <label className="flex items-center gap-2 text-xs font-medium text-neutral-700">
                      <input
                        type="checkbox"
                        name="obrigatorio"
                        defaultChecked={g.obrigatorio}
                        className="h-4 w-4 rounded border-neutral-300 accent-primary"
                      />
                      Seleção obrigatória
                    </label>
                    <button
                      type="submit"
                      disabled={pending}
                      className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-100"
                    >
                      Salvar regras do grupo
                    </button>
                  </div>
                </form>

                {/* Itens do grupo */}
                {g.itens.length > 0 ? (
                  <ul className="divide-y divide-neutral-100 rounded-xl border border-neutral-200/70">
                    {g.itens.map((it) => (
                      <li
                        key={it.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
                      >
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            run(
                              editarItem,
                              new FormData(e.currentTarget),
                              "Opção atualizada.",
                            );
                          }}
                          className="flex flex-1 flex-wrap items-center gap-2"
                        >
                          <input type="hidden" name="id" value={it.id} />
                          <input
                            type="hidden"
                            name="produtoId"
                            value={produto.id}
                          />
                          <input
                            name="nome"
                            defaultValue={it.nome}
                            className={`min-w-[140px] flex-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-primary ${
                              !it.disponivel ? "text-neutral-400 line-through" : ""
                            }`}
                          />
                          <input
                            name="precoExtra"
                            defaultValue={
                              it.precoExtra > 0 ? it.precoExtra : ""
                            }
                            placeholder="+ R$ 0,00"
                            inputMode="decimal"
                            className="w-24 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-primary"
                          />
                          <button
                            type="submit"
                            disabled={pending}
                            className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
                          >
                            Salvar
                          </button>
                        </form>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => {
                              const fd = new FormData();
                              fd.set("id", it.id);
                              fd.set("produtoId", produto.id);
                              run(
                                toggleItemDisponivel,
                                fd,
                                it.disponivel
                                  ? `"${it.nome}" esgotado.`
                                  : `"${it.nome}" disponível.`,
                              );
                            }}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                              it.disponivel
                                ? "border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100"
                                : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                            }`}
                          >
                            {it.disponivel ? "Disponível" : "Esgotado"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirm({
                                type: "excluir-item",
                                id: it.id,
                                nome: it.nome,
                              })
                            }
                            aria-label={`Remover ${it.nome}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <span className="material-symbols-outlined text-[17px]">
                              delete
                            </span>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {/* Atalhos de preenchimento + Adicionar opção */}
                <div className="flex flex-col gap-3 border-t border-neutral-100 pt-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-neutral-400">
                      Preenchimento rápido:
                    </span>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => {
                        const fd = new FormData();
                        fd.set("grupoId", g.id);
                        fd.set("produtoId", produto.id);
                        run(
                          preencherSabores,
                          fd,
                          "Sabores de sorvete adicionados.",
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100"
                    >
                      🍦 Sabores de Sorvete
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => {
                        const fd = new FormData();
                        fd.set("grupoId", g.id);
                        fd.set("produtoId", produto.id);
                        run(
                          preencherSaboresAcai,
                          fd,
                          "Sabores de açaí adicionados.",
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-100"
                    >
                      🍇 Sabores de Açaí
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      run(criarItem, new FormData(form), "Opção adicionada.");
                      form.reset();
                    }}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <input type="hidden" name="grupoId" value={g.id} />
                    <input type="hidden" name="produtoId" value={produto.id} />
                    <input
                      name="nome"
                      placeholder="Nova opção (ex.: Leite Ninho)"
                      className="min-w-[180px] flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                      required
                    />
                    <input
                      name="precoExtra"
                      placeholder="+ R$ extra"
                      inputMode="decimal"
                      className="w-28 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                    />
                    <button
                      type="submit"
                      disabled={pending}
                      className="inline-flex items-center gap-1 rounded-lg bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-800"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        add
                      </span>
                      Adicionar opção
                    </button>
                  </form>
                </div>
              </div>
            ))}

            {/* Novo grupo */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                run(criarGrupo, new FormData(form), "Grupo de opções criado.");
                form.reset();
              }}
              className="flex flex-col gap-3 rounded-xl border border-dashed border-neutral-300 bg-white p-5"
            >
              <input type="hidden" name="produtoId" value={produto.id} />
              <p className="text-sm font-semibold text-neutral-900">
                Novo grupo de opções
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                <input
                  name="nome"
                  placeholder="Nome (ex.: Acompanhamentos)"
                  className="col-span-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                  required
                />
                <select
                  name="tipo"
                  defaultValue="MULTIPLO"
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                >
                  <option value="UNICO">Único</option>
                  <option value="MULTIPLO">Múltiplo</option>
                </select>
                <input
                  name="min"
                  type="number"
                  min={0}
                  defaultValue={0}
                  title="Mínimo"
                  placeholder="Mín"
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <input
                  name="max"
                  type="number"
                  min={0}
                  placeholder="Máx"
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <input
                  name="cotaGratis"
                  type="number"
                  min={0}
                  defaultValue={0}
                  title="Cota grátis"
                  placeholder="Grátis"
                  className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs font-medium text-neutral-600">
                  <input
                    type="checkbox"
                    name="obrigatorio"
                    className="h-4 w-4 rounded border-neutral-300 accent-primary"
                  />
                  Seleção obrigatória
                </label>
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary/90"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    add
                  </span>
                  Criar grupo
                </button>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      {/* Confirmação de exclusão */}
      <ConfirmDialog
        open={confirm.type !== "none"}
        onClose={() => setConfirm({ type: "none" })}
        onConfirm={handleConfirm}
        loading={pending}
        variant="danger"
        title={
          confirm.type === "excluir-produto"
            ? `Excluir "${produto.nome}"?`
            : confirm.type === "excluir-tamanho"
              ? `Remover tamanho "${confirm.nome}"?`
              : confirm.type === "excluir-grupo"
                ? `Excluir grupo "${confirm.nome}"?`
                : confirm.type === "excluir-item"
                  ? `Remover opção "${confirm.nome}"?`
                  : ""
        }
        description="Esta ação remove o item do cardápio imediatamente."
        confirmLabel="Excluir"
      />
    </div>
  );
}
