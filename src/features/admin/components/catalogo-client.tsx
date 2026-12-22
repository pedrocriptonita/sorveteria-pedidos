"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import {
  criarCategoria,
  criarProduto,
  criarSubcategoria,
  definirLayoutCategoria,
  excluirCategoria,
  excluirProduto,
  excluirSubcategoria,
  moverCategoria,
  renomearCategoria,
  renomearSubcategoria,
  toggleCategoriaAtivo,
  toggleProdutoDisponivel,
} from "@/features/admin/actions";
import type {
  CategoriaAdmin,
  ProdutoAdmin,
  SubcategoriaAdmin,
} from "@/features/admin/types";
import {
  ADMIN_INPUT_CLS,
  ADMIN_SELECT_CLS,
  ActionMenu,
  ConfirmDialog,
  Modal,
  isNextRedirect,
  useAdminToast,
} from "@/features/admin/components/admin-ui";
import { formatBRL } from "@/lib/format";

type FiltroCatalogo = "TODAS" | "ATIVAS" | "ESGOTADOS" | "INATIVAS";

type ModalState =
  | { type: "none" }
  | { type: "nova-categoria" }
  | { type: "renomear-categoria"; cat: CategoriaAdmin }
  | { type: "nova-subcategoria"; cat: CategoriaAdmin }
  | { type: "renomear-subcategoria"; sub: SubcategoriaAdmin }
  | { type: "novo-produto"; cat: CategoriaAdmin };

type ConfirmState =
  | { type: "none" }
  | { type: "excluir-categoria"; cat: CategoriaAdmin }
  | { type: "excluir-subcategoria"; sub: SubcategoriaAdmin }
  | { type: "excluir-produto"; prod: ProdutoAdmin };

export function CatalogoClient({
  categorias,
}: {
  categorias: CategoriaAdmin[];
}) {
  const { toast } = useAdminToast();
  const [pending, startTransition] = useTransition();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<FiltroCatalogo>("TODAS");
  const [colapsadas, setColapsadas] = useState<Record<string, boolean>>({});
  const [modal, setModal] = useState<ModalState>({ type: "none" });
  const [confirm, setConfirm] = useState<ConfirmState>({ type: "none" });

  // Form states for modals
  const [nomeInput, setNomeInput] = useState("");
  const [prodPreco, setProdPreco] = useState("");
  const [prodSubId, setProdSubId] = useState("");
  const [prodMontavel, setProdMontavel] = useState(false);

  function executar(fn: () => Promise<void>, sucessoMsg: string) {
    startTransition(async () => {
      try {
        await fn();
        toast.success(sucessoMsg);
      } catch (err) {
        if (isNextRedirect(err)) throw err;
        toast.error("Não foi possível concluir a ação. Tente novamente.");
      }
    });
  }

  function toggleColapso(id: string) {
    setColapsadas((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function expandirOuRecolherTodas() {
    const todasColapsadas =
      categorias.length > 0 && categorias.every((c) => colapsadas[c.id]);
    if (todasColapsadas) {
      setColapsadas({});
    } else {
      const next: Record<string, boolean> = {};
      for (const c of categorias) next[c.id] = true;
      setColapsadas(next);
    }
  }

  const categoriasFiltradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return categorias
      .filter((cat) => {
        if (filtro === "ATIVAS" && !cat.ativo) return false;
        if (filtro === "INATIVAS" && cat.ativo) return false;
        if (
          filtro === "ESGOTADOS" &&
          !cat.produtos.some((p) => !p.disponivel)
        ) {
          return false;
        }
        if (!q) return true;
        const matchCat = cat.nome.toLowerCase().includes(q);
        const matchSub = cat.subcategorias.some((s) =>
          s.nome.toLowerCase().includes(q),
        );
        const matchProd = cat.produtos.some((p) =>
          p.nome.toLowerCase().includes(q),
        );
        return matchCat || matchSub || matchProd;
      })
      .map((cat) => {
        if (!q || cat.nome.toLowerCase().includes(q)) return cat;
        return {
          ...cat,
          produtos: cat.produtos.filter(
            (p) =>
              p.nome.toLowerCase().includes(q) ||
              cat.subcategorias.some(
                (s) =>
                  s.id === p.subcategoriaId &&
                  s.nome.toLowerCase().includes(q),
              ),
          ),
        };
      });
  }, [categorias, busca, filtro]);

  const totalProdutos = categorias.reduce(
    (acc, c) => acc + c.produtos.length,
    0,
  );
  const totalEsgotados = categorias.reduce(
    (acc, c) => acc + c.produtos.filter((p) => !p.disponivel).length,
    0,
  );

  // Handlers de modais
  function abrirNovaCategoria() {
    setNomeInput("");
    setModal({ type: "nova-categoria" });
  }

  function abrirRenomearCategoria(cat: CategoriaAdmin) {
    setNomeInput(cat.nome);
    setModal({ type: "renomear-categoria", cat });
  }

  function abrirNovaSubcategoria(cat: CategoriaAdmin) {
    setNomeInput("");
    setModal({ type: "nova-subcategoria", cat });
  }

  function abrirRenomearSubcategoria(sub: SubcategoriaAdmin) {
    setNomeInput(sub.nome);
    setModal({ type: "renomear-subcategoria", sub });
  }

  function abrirNovoProduto(cat: CategoriaAdmin) {
    setNomeInput("");
    setProdPreco("");
    setProdSubId("");
    setProdMontavel(false);
    setModal({ type: "novo-produto", cat });
  }

  function handleSubmitModal(e: React.FormEvent) {
    e.preventDefault();
    if (modal.type === "nova-categoria") {
      const fd = new FormData();
      fd.set("nome", nomeInput);
      setModal({ type: "none" });
      executar(() => criarCategoria(fd), "Categoria criada.");
    } else if (modal.type === "renomear-categoria") {
      const fd = new FormData();
      fd.set("id", modal.cat.id);
      fd.set("nome", nomeInput);
      setModal({ type: "none" });
      executar(() => renomearCategoria(fd), "Categoria atualizada.");
    } else if (modal.type === "nova-subcategoria") {
      const fd = new FormData();
      fd.set("categoriaId", modal.cat.id);
      fd.set("nome", nomeInput);
      setModal({ type: "none" });
      executar(() => criarSubcategoria(fd), "Subcategoria adicionada.");
    } else if (modal.type === "renomear-subcategoria") {
      const fd = new FormData();
      fd.set("id", modal.sub.id);
      fd.set("nome", nomeInput);
      setModal({ type: "none" });
      executar(() => renomearSubcategoria(fd), "Subcategoria renomeada.");
    } else if (modal.type === "novo-produto") {
      const fd = new FormData();
      fd.set("categoriaId", modal.cat.id);
      fd.set("nome", nomeInput);
      if (!prodMontavel && prodPreco.trim()) fd.set("preco", prodPreco);
      if (prodSubId) fd.set("subcategoriaId", prodSubId);
      if (prodMontavel) fd.set("montavel", "on");
      const montavel = prodMontavel;
      setModal({ type: "none" });
      executar(
        () => criarProduto(fd),
        montavel
          ? "Produto criado. Abrindo editor de tamanhos e opções..."
          : "Produto adicionado ao catálogo.",
      );
    }
  }

  function handleConfirmDelete() {
    if (confirm.type === "excluir-categoria") {
      const fd = new FormData();
      fd.set("id", confirm.cat.id);
      setConfirm({ type: "none" });
      executar(() => excluirCategoria(fd), "Categoria excluída.");
    } else if (confirm.type === "excluir-subcategoria") {
      const fd = new FormData();
      fd.set("id", confirm.sub.id);
      setConfirm({ type: "none" });
      executar(() => excluirSubcategoria(fd), "Subcategoria excluída.");
    } else if (confirm.type === "excluir-produto") {
      const fd = new FormData();
      fd.set("id", confirm.prod.id);
      setConfirm({ type: "none" });
      executar(() => excluirProduto(fd), "Produto excluído.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Cabeçalho */}
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            Catálogo
          </h1>
          <p className="mt-0.5 text-sm text-neutral-500">
            Organize categorias, subcategorias, produtos e disponibilidade ({categorias.length}{" "}
            categoria(s), {totalProdutos} produto(s)
            {totalEsgotados > 0 ? `, ${totalEsgotados} esgotado(s)` : ""}).
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNovaCategoria}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-primary/90"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Adicionar categoria
        </button>
      </header>

      {/* Barra de pesquisa e filtros */}
      <div className="flex flex-col gap-3 rounded-xl border border-neutral-200/80 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <span className="material-symbols-outlined pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px] text-neutral-400">
            search
          </span>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar categoria, subcategoria ou produto..."
            className="w-full rounded-lg border border-neutral-200 bg-neutral-50/60 py-2 pr-8 pl-9 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15"
          />
          {busca ? (
            <button
              type="button"
              onClick={() => setBusca("")}
              aria-label="Limpar busca"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-neutral-400 hover:text-neutral-700"
            >
              <span className="material-symbols-outlined text-[16px]">
                close
              </span>
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "TODAS", label: "Todas" },
              { id: "ATIVAS", label: "Ativas" },
              { id: "ESGOTADOS", label: "Com esgotados" },
              { id: "INATIVAS", label: "Inativas" },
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

          {categorias.length > 1 ? (
            <button
              type="button"
              onClick={expandirOuRecolherTodas}
              className="ml-1 inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-medium text-neutral-600 transition hover:bg-neutral-50"
            >
              <span className="material-symbols-outlined text-[15px]">
                unfold_more
              </span>
              {categorias.every((c) => colapsadas[c.id])
                ? "Expandir"
                : "Recolher"}
            </button>
          ) : null}
        </div>
      </div>

      {/* Lista de categorias */}
      {categoriasFiltradas.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-white py-14 text-center">
          <span className="material-symbols-outlined text-[36px] text-neutral-300">
            icecream
          </span>
          <div>
            <p className="text-sm font-semibold text-neutral-800">
              {categorias.length === 0
                ? "Nenhuma categoria cadastrada"
                : "Nenhum resultado encontrado"}
            </p>
            <p className="mt-0.5 text-xs text-neutral-500">
              {categorias.length === 0
                ? "Crie sua primeira categoria para começar a montar o cardápio."
                : "Tente ajustar o termo de busca ou o filtro selecionado."}
            </p>
          </div>
          {categorias.length === 0 ? (
            <button
              type="button"
              onClick={abrirNovaCategoria}
              className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:bg-primary/90"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              Adicionar categoria
            </button>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {categoriasFiltradas.map((cat) => {
            const idxReal = categorias.findIndex((c) => c.id === cat.id);
            const isCollapsed = Boolean(colapsadas[cat.id]) && !busca.trim();

            const gruposProdutos = [
              ...cat.subcategorias.map((s) => ({
                chave: s.id,
                titulo: s.nome,
                produtos: cat.produtos.filter((p) => p.subcategoriaId === s.id),
              })),
              {
                chave: "__sem__",
                titulo:
                  cat.subcategorias.length > 0
                    ? "Sem subcategoria"
                    : "Produtos",
                produtos: cat.produtos.filter((p) => !p.subcategoriaId),
              },
            ].filter((g) => g.produtos.length > 0);

            return (
              <section
                key={cat.id}
                className={`rounded-xl border bg-white shadow-xs transition ${
                  cat.ativo
                    ? "border-neutral-200/80"
                    : "border-neutral-200/70 bg-neutral-50/50 opacity-90"
                }`}
              >
                {/* Cabeçalho do card da categoria */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3.5 sm:px-5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleColapso(cat.id)}
                      aria-label={
                        isCollapsed ? "Expandir categoria" : "Recolher categoria"
                      }
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900"
                    >
                      <span
                        className={`material-symbols-outlined text-[20px] transition-transform ${
                          isCollapsed ? "-rotate-90" : ""
                        }`}
                      >
                        expand_more
                      </span>
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-base font-bold text-neutral-900">
                          {cat.nome}
                        </h2>
                        <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600">
                          {cat.produtos.length}{" "}
                          {cat.produtos.length === 1 ? "produto" : "produtos"}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            cat.ativo
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-neutral-200/80 text-neutral-600"
                          }`}
                        >
                          {cat.ativo ? "Ativa" : "Inativa"}
                        </span>
                        <span className="hidden items-center gap-1 rounded-full border border-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-500 sm:inline-flex">
                          <span className="material-symbols-outlined text-[13px]">
                            {cat.layout === "GRADE"
                              ? "grid_view"
                              : "view_carousel"}
                          </span>
                          {cat.layout === "GRADE" ? "Grade" : "Carrossel"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => abrirNovoProduto(cat)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-primary/25 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        add
                      </span>
                      Novo produto
                    </button>

                    <ActionMenu
                      label={`Ações da categoria ${cat.nome}`}
                      items={[
                        {
                          label: "Renomear categoria",
                          icon: "edit",
                          onClick: () => abrirRenomearCategoria(cat),
                        },
                        {
                          label: "Adicionar subcategoria",
                          icon: "create_new_folder",
                          onClick: () => abrirNovaSubcategoria(cat),
                        },
                        {
                          label:
                            cat.layout === "GRADE"
                              ? "Exibir como Carrossel"
                              : "Exibir como Grade",
                          icon:
                            cat.layout === "GRADE"
                              ? "view_carousel"
                              : "grid_view",
                          onClick: () => {
                            const fd = new FormData();
                            fd.set("id", cat.id);
                            fd.set(
                              "layout",
                              cat.layout === "GRADE" ? "SCROLL" : "GRADE",
                            );
                            executar(
                              () => definirLayoutCategoria(fd),
                              `Exibição alterada para ${
                                cat.layout === "GRADE" ? "Carrossel" : "Grade"
                              }.`,
                            );
                          },
                        },
                        {
                          label: "Mover para cima",
                          icon: "arrow_upward",
                          disabled: idxReal <= 0 || pending,
                          onClick: () => {
                            const fd = new FormData();
                            fd.set("id", cat.id);
                            fd.set("dir", "cima");
                            executar(
                              () => moverCategoria(fd),
                              "Ordem atualizada.",
                            );
                          },
                        },
                        {
                          label: "Mover para baixo",
                          icon: "arrow_downward",
                          disabled:
                            idxReal < 0 ||
                            idxReal >= categorias.length - 1 ||
                            pending,
                          onClick: () => {
                            const fd = new FormData();
                            fd.set("id", cat.id);
                            fd.set("dir", "baixo");
                            executar(
                              () => moverCategoria(fd),
                              "Ordem atualizada.",
                            );
                          },
                        },
                        {
                          label: cat.ativo
                            ? "Desativar categoria"
                            : "Ativar categoria",
                          icon: cat.ativo ? "visibility_off" : "visibility",
                          onClick: () => {
                            const fd = new FormData();
                            fd.set("id", cat.id);
                            executar(
                              () => toggleCategoriaAtivo(fd),
                              cat.ativo
                                ? "Categoria desativada."
                                : "Categoria ativada.",
                            );
                          },
                        },
                        {
                          label: "Excluir categoria",
                          icon: "delete",
                          variant: "danger",
                          onClick: () =>
                            setConfirm({ type: "excluir-categoria", cat }),
                        },
                      ]}
                    />
                  </div>
                </div>

                {/* Corpo da categoria (subcategorias + produtos) */}
                {!isCollapsed ? (
                  <div className="flex flex-col gap-4 p-4 sm:p-5">
                    {/* Faixa de Subcategorias */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-neutral-50 px-3.5 py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-neutral-500">
                          Subcategorias:
                        </span>
                        {cat.subcategorias.length === 0 ? (
                          <span className="text-xs text-neutral-400">
                            Nenhuma (opcional)
                          </span>
                        ) : (
                          cat.subcategorias.map((sub) => (
                            <span
                              key={sub.id}
                              className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white py-1 pr-1.5 pl-2.5 text-xs font-medium text-neutral-700 shadow-2xs"
                            >
                              <span>{sub.nome}</span>
                              <button
                                type="button"
                                onClick={() => abrirRenomearSubcategoria(sub)}
                                title="Renomear subcategoria"
                                className="rounded p-0.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
                              >
                                <span className="material-symbols-outlined text-[14px]">
                                  edit
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirm({
                                    type: "excluir-subcategoria",
                                    sub,
                                  })
                                }
                                title="Excluir subcategoria"
                                className="rounded p-0.5 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                              >
                                <span className="material-symbols-outlined text-[14px]">
                                  close
                                </span>
                              </button>
                            </span>
                          ))
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => abrirNovaSubcategoria(cat)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-neutral-600 transition hover:bg-white hover:text-primary"
                      >
                        <span className="material-symbols-outlined text-[15px]">
                          add
                        </span>
                        Subcategoria
                      </button>
                    </div>

                    {/* Produtos agrupados por subcategoria */}
                    {gruposProdutos.length === 0 ? (
                      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-200 py-8 text-center">
                        <p className="text-sm text-neutral-500">
                          Nenhum produto nesta categoria ainda.
                        </p>
                        <button
                          type="button"
                          onClick={() => abrirNovoProduto(cat)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                        >
                          <span className="material-symbols-outlined text-[15px]">
                            add
                          </span>
                          Adicionar primeiro produto
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4">
                        {gruposProdutos.map((grupo) => (
                          <div key={grupo.chave} className="flex flex-col gap-2">
                            <div className="flex items-center gap-2 px-1">
                              <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                {grupo.titulo}
                              </span>
                              <span className="text-xs text-neutral-400">
                                ({grupo.produtos.length})
                              </span>
                            </div>

                            <ul className="divide-y divide-neutral-100 overflow-hidden rounded-xl border border-neutral-200/70">
                              {grupo.produtos.map((p) => (
                                <li
                                  key={p.id}
                                  className="flex flex-wrap items-center justify-between gap-3 bg-white px-3.5 py-2.5 transition hover:bg-neutral-50/70"
                                >
                                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span
                                          className={`truncate text-sm font-medium ${
                                            p.disponivel
                                              ? "text-neutral-900"
                                              : "text-neutral-500 line-through"
                                          }`}
                                        >
                                          {p.nome}
                                        </span>
                                        {p.montavel ? (
                                          <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-600">
                                            Montável
                                          </span>
                                        ) : null}
                                        {!p.disponivel ? (
                                          <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700">
                                            Esgotado
                                          </span>
                                        ) : null}
                                      </div>
                                      <p className="text-xs text-neutral-500">
                                        {p.montavel
                                          ? "Preços configurados por tamanho"
                                          : formatBRL(p.preco ?? 0)}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={pending}
                                      onClick={() => {
                                        const fd = new FormData();
                                        fd.set("id", p.id);
                                        executar(
                                          () => toggleProdutoDisponivel(fd),
                                          p.disponivel
                                            ? `"${p.nome}" marcado como esgotado.`
                                            : `"${p.nome}" disponibilizado.`,
                                        );
                                      }}
                                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                                        p.disponivel
                                          ? "border-emerald-200 bg-emerald-50/60 text-emerald-700 hover:bg-emerald-100"
                                          : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                                      }`}
                                    >
                                      <span className="material-symbols-outlined text-[15px]">
                                        {p.disponivel
                                          ? "check_circle"
                                          : "pause_circle"}
                                      </span>
                                      <span className="hidden sm:inline">
                                        {p.disponivel
                                          ? "Disponível"
                                          : "Esgotado"}
                                      </span>
                                    </button>

                                    <Link
                                      href={`/admin/produto/${p.id}`}
                                      className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50"
                                    >
                                      <span className="material-symbols-outlined text-[15px]">
                                        edit
                                      </span>
                                      Editar
                                    </Link>

                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirm({
                                          type: "excluir-produto",
                                          prod: p,
                                        })
                                      }
                                      aria-label={`Excluir ${p.nome}`}
                                      title="Excluir produto"
                                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-neutral-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                    >
                                      <span className="material-symbols-outlined text-[17px]">
                                        delete
                                      </span>
                                    </button>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      )}

      {/* Modal: Criar / Renomear Categoria ou Subcategoria / Novo Produto */}
      <Modal
        open={modal.type !== "none"}
        onClose={() => setModal({ type: "none" })}
        title={
          modal.type === "nova-categoria"
            ? "Nova categoria"
            : modal.type === "renomear-categoria"
              ? "Renomear categoria"
              : modal.type === "nova-subcategoria"
                ? `Nova subcategoria em ${modal.cat.nome}`
                : modal.type === "renomear-subcategoria"
                  ? "Renomear subcategoria"
                  : modal.type === "novo-produto"
                    ? `Novo produto em ${modal.cat.nome}`
                    : ""
        }
        description={
          modal.type === "novo-produto"
            ? "Produtos montáveis levam você ao editor para configurar tamanhos e opções."
            : undefined
        }
      >
        <form onSubmit={handleSubmitModal} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
            Nome
            <input
              value={nomeInput}
              onChange={(e) => setNomeInput(e.target.value)}
              placeholder={
                modal.type === "novo-produto"
                  ? "Ex.: Açaí no Copo"
                  : modal.type === "nova-subcategoria"
                    ? "Ex.: Linha Mega"
                    : "Ex.: Sorvetes"
              }
              className={ADMIN_INPUT_CLS}
              autoFocus
              required
            />
          </label>

          {modal.type === "novo-produto" ? (
            <>
              {modal.cat.subcategorias.length > 0 ? (
                <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
                  Subcategoria
                  <select
                    value={prodSubId}
                    onChange={(e) => setProdSubId(e.target.value)}
                    className={`${ADMIN_SELECT_CLS} w-full`}
                  >
                    <option value="">Sem subcategoria</option>
                    {modal.cat.subcategorias.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nome}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              <label className="flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 text-sm">
                <input
                  type="checkbox"
                  checked={prodMontavel}
                  onChange={(e) => setProdMontavel(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-neutral-300 accent-primary"
                />
                <div>
                  <span className="font-medium text-neutral-900">
                    Produto montável
                  </span>
                  <p className="text-xs text-neutral-500">
                    Cliente escolhe tamanho e sabores/acompanhamentos.
                  </p>
                </div>
              </label>

              {!prodMontavel ? (
                <label className="flex flex-col gap-1.5 text-sm font-medium text-neutral-700">
                  Preço (R$)
                  <input
                    value={prodPreco}
                    onChange={(e) => setProdPreco(e.target.value)}
                    placeholder="0,00"
                    inputMode="decimal"
                    className={ADMIN_INPUT_CLS}
                  />
                </label>
              ) : null}
            </>
          ) : null}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setModal({ type: "none" })}
              className="rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:opacity-60"
            >
              {modal.type.startsWith("renomear") ? "Salvar" : "Criar"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirmação de exclusão */}
      <ConfirmDialog
        open={confirm.type !== "none"}
        onClose={() => setConfirm({ type: "none" })}
        onConfirm={handleConfirmDelete}
        loading={pending}
        variant="danger"
        title={
          confirm.type === "excluir-categoria"
            ? `Excluir "${confirm.cat.nome}"?`
            : confirm.type === "excluir-subcategoria"
              ? `Excluir subcategoria "${confirm.sub.nome}"?`
              : confirm.type === "excluir-produto"
                ? `Excluir "${confirm.prod.nome}"?`
                : ""
        }
        description={
          confirm.type === "excluir-categoria"
            ? "A categoria será removida do cardápio."
            : confirm.type === "excluir-subcategoria"
              ? "Os produtos desta subcategoria permanecerão na categoria, sem vínculo."
              : confirm.type === "excluir-produto"
                ? "O produto será removido do cardápio imediatamente."
                : ""
        }
        confirmLabel="Excluir"
      />
    </div>
  );
}
