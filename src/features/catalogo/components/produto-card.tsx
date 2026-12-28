"use client";

import Link from "next/link";
import Image from "next/image";
import type { ProdutoView } from "../types";
import { formatBRL } from "@/lib/format";

function precoBaseMontavel(produto: ProdutoView): number {
  if (produto.tamanhos.length === 0) return 0;
  return Math.min(...produto.tamanhos.map((t) => t.precoBase));
}

function FotoPlaceholder() {
  return (
    <div className="flex h-full w-full items-center justify-center text-5xl">
      🍧
    </div>
  );
}

export function ProdutoCard({
  produto,
  priority = false,
}: {
  produto: ProdutoView;
  priority?: boolean;
}) {
  const indisponivel = !produto.disponivel;

  const conteudo = (
    <>
      {/* Área da foto */}
      <div className="relative aspect-square overflow-hidden rounded-t-2xl bg-[#FFF1F1]">
        {produto.foto ? (
          <Image
            src={produto.foto}
            alt={produto.nome}
            fill
            priority={priority}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, 220px"
            placeholder="blur"
            blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjQwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZmZmMWYxIi8+PC9zdmc+"
          />
        ) : (
          <FotoPlaceholder />
        )}

        {produto.montavel && !indisponivel ? (
          <span className="absolute top-2 left-2 rounded-full bg-[#FFD100] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#1F1412] shadow-xs">
            Monte
          </span>
        ) : null}

        {indisponivel ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-[1px]">
            <span className="rounded-full border border-[#EBDAD4] bg-white px-2.5 py-1 text-xs font-bold text-[#6B5E5B]">
              Esgotado
            </span>
          </div>
        ) : null}
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-between gap-2 p-3">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-[#1F1412]">
          {produto.nome}
        </h3>

        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-col">
            {produto.montavel ? (
              <span className="text-[10px] font-medium text-[#8A7A76]">
                a partir de
              </span>
            ) : null}
            <span className="text-sm font-extrabold text-[#D61A1F]">
              {produto.montavel
                ? formatBRL(precoBaseMontavel(produto))
                : formatBRL(produto.preco ?? 0)}
            </span>
          </div>

          {!indisponivel ? (
            <span
              aria-hidden
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D61A1F] text-white shadow-xs transition-transform group-hover:scale-105"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
            </span>
          ) : null}
        </div>
      </div>
    </>
  );

  const base =
    "group relative flex flex-col overflow-hidden rounded-2xl border border-[#F0E1DC] bg-white shadow-[0_4px_18px_rgba(31,20,18,0.05)]";

  if (indisponivel) {
    return <div className={`${base} opacity-65`}>{conteudo}</div>;
  }

  return (
    <Link
      href={`/produto/${produto.id}`}
      aria-label={`Ver ${produto.nome}`}
      className={`${base} transition-all hover:border-[#D61A1F]/40 hover:shadow-[0_6px_22px_rgba(214,26,31,0.12)] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#D61A1F] focus:ring-offset-2`}
    >
      {conteudo}
    </Link>
  );
}
