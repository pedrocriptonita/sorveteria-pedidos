"use client";

import { useState } from "react";
import { ListaProdutos } from "./lista-produtos";
import type { LayoutCategoria, SubcategoriaView } from "../types";

export function SubcategoriaCollapsible({
  subcategoria,
  layout,
  defaultAberta = true,
}: {
  subcategoria: SubcategoriaView;
  layout: LayoutCategoria;
  defaultAberta?: boolean;
}) {
  const [aberta, setAberta] = useState(defaultAberta);
  const conteudoId = `sub-${subcategoria.id}`;

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-[#F0E1DC] bg-white shadow-[0_3px_14px_rgba(31,20,18,0.04)]">
      <button
        type="button"
        onClick={() => setAberta((v) => !v)}
        aria-expanded={aberta}
        aria-controls={conteudoId}
        className="flex items-center justify-between gap-2 px-4 py-3.5 text-left transition hover:bg-[#FFF9F5]"
      >
        <span className="flex items-center gap-2.5 text-sm font-bold text-[#1F1412] sm:text-base">
          {subcategoria.nome}
          <span className="rounded-full bg-[#FFD100]/30 px-2.5 py-0.5 text-xs font-extrabold text-[#6D4C00]">
            {subcategoria.produtos.length}
          </span>
        </span>
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF1F1] text-[#D61A1F] transition-transform duration-200 ${
            aberta ? "rotate-180" : ""
          }`}
          aria-hidden
        >
          <span className="material-symbols-outlined text-[20px]">
            expand_more
          </span>
        </span>
      </button>

      {aberta ? (
        <div
          id={conteudoId}
          className="border-t border-[#F7EAE6] bg-[#FFF9F5]/40 p-3"
        >
          <ListaProdutos produtos={subcategoria.produtos} layout={layout} />
        </div>
      ) : null}
    </div>
  );
}
