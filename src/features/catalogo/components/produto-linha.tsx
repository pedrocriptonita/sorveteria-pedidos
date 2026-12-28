"use client";

import Link from "next/link";
import Image from "next/image";
import type { ProdutoView } from "../types";
import { formatBRL } from "@/lib/format";

function precoBaseMontavel(produto: ProdutoView): number {
  if (produto.tamanhos.length === 0) return 0;
  return Math.min(...produto.tamanhos.map((t) => t.precoBase));
}

export function ProdutoLinha({
  produto,
  priority = false,
}: {
  produto: ProdutoView;
  priority?: boolean;
}) {
  const indisponivel = !produto.disponivel;

  const conteudo = (
    <>
      {/* Foto */}
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#FFF1F1]">
        {produto.foto ? (
          <Image
            src={produto.foto}
            alt={produto.nome}
            fill
            priority={priority}
            className="object-cover"
            sizes="64px"
            placeholder="blur"
            blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iI2ZmZjFmMSIvPjwvc3ZnPg=="
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-2xl">
            🍧
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="line-clamp-2 text-sm font-bold leading-tight text-[#1F1412]">
            {produto.nome}
          </h3>
          {produto.montavel && !indisponivel ? (
            <span className="rounded-full bg-[#FFD100]/40 px-1.5 py-0.5 text-[10px] font-extrabold text-[#6D4C00]">
              Montável
            </span>
          ) : null}
        </div>
        <span className="text-sm font-extrabold text-[#D61A1F]">
          {produto.montavel
            ? `a partir de ${formatBRL(precoBaseMontavel(produto))}`
            : formatBRL(produto.preco ?? 0)}
        </span>
        {indisponivel ? (
          <span className="text-xs font-medium text-[#8A7A76]">Esgotado</span>
        ) : null}
      </div>

      {/* Botão "+" visual */}
      {indisponivel ? null : (
        <span
          aria-hidden
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF1F1] text-[#D61A1F] transition group-hover:bg-[#D61A1F] group-hover:text-white"
        >
          <span className="material-symbols-outlined text-[19px]">add</span>
        </span>
      )}
    </>
  );

  const base =
    "group flex items-center gap-3 rounded-xl border border-[#F0E1DC] bg-white p-2.5 shadow-[0_2px_10px_rgba(31,20,18,0.03)]";

  if (indisponivel) {
    return <div className={`${base} opacity-60`}>{conteudo}</div>;
  }

  return (
    <Link
      href={`/produto/${produto.id}`}
      aria-label={`Ver ${produto.nome}`}
      className={`${base} transition-all hover:border-[#D61A1F]/40 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-[#D61A1F]`}
    >
      {conteudo}
    </Link>
  );
}
