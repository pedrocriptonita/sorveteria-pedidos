"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useCart } from "../cart/cart-provider";
import { useHero } from "./hero-context";

/**
 * Gradiente do Hero conforme o tipo de produto (pela palavra no nome):
 *  - "açaí"   → roxo suave da fruta
 *  - padrão   → vermelho vibrante Qbombom
 */
function gradienteDoProduto(nome: string): string {
  const n = nome
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (n.includes("acai")) {
    return "bg-gradient-to-t from-[#3B1045]/95 via-[#3B1045]/35 to-black/20";
  }
  return "bg-gradient-to-t from-[#9E0F14]/95 via-[#D61A1F]/30 to-black/20";
}

export function StoreHeader() {
  const { totalItens, pronto } = useCart();
  const { produtoHero } = useHero();
  const [logoError, setLogoError] = useState(false);

  const modoProduto = produtoHero !== null;

  return (
    <header
      className={`fixed top-0 z-50 w-full overflow-hidden rounded-b-3xl bg-gradient-to-br from-[#D61A1F] via-[#C8102E] to-[#A30D12] shadow-[0_6px_24px_rgba(214,26,31,0.22)] transition-[height] duration-500 ease-out ${
        modoProduto
          ? "h-48 border-b-0 sm:h-52"
          : "h-28 border-b-[3px] border-[#FFD100] sm:h-32 md:h-36"
      }`}
    >
      {/* Brilho decorativo sutil no modo cardápio */}
      {!modoProduto ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-[#FFD100]/15 blur-2xl"
        />
      ) : null}

      {/* ===== Camada FOTO DO PRODUTO (modo produto) ===== */}
      <div
        className={`absolute inset-0 transition-all duration-500 ease-out ${
          modoProduto
            ? "scale-100 opacity-100"
            : "pointer-events-none scale-95 opacity-0"
        }`}
      >
        {produtoHero?.foto ? (
          <Image
            src={produtoHero.foto}
            alt={produtoHero.nome}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#D61A1F] to-[#A30D12] text-6xl">
            🍧
          </div>
        )}
        <div
          className={`absolute inset-0 ${gradienteDoProduto(produtoHero?.nome ?? "")}`}
        />
        <div className="absolute right-4 bottom-4 left-4 mx-auto max-w-lg">
          <h1 className="line-clamp-2 text-2xl font-extrabold tracking-tight text-white drop-shadow-md">
            {produtoHero?.nome}
          </h1>
        </div>
      </div>

      {/* ===== Barra de controles (sempre visível, por cima) ===== */}
      <div className="relative z-10 mx-auto flex h-28 max-w-lg items-center justify-between px-4 sm:h-32 md:h-36">
        {/* Esquerda: ícone da marca OU voltar */}
        {modoProduto ? (
          <Link
            href="/"
            aria-label="Voltar ao cardápio"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1F1412] shadow-md backdrop-blur-sm transition hover:bg-white active:scale-95"
          >
            <span className="material-symbols-outlined text-[22px]">
              arrow_back
            </span>
          </Link>
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFD100]/20 text-[#FFD100]">
            <span className="material-symbols-outlined text-[22px]">
              icecream
            </span>
          </div>
        )}

        {/* Centro: logo Qbombom (some no modo produto) */}
        <Link
          href="/"
          className={`flex items-center justify-center transition-opacity duration-300 ${
            modoProduto ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
          style={{ perspective: "600px" }}
        >
          {!logoError ? (
            <Image
              src="/logo.svg"
              alt="Qbombom Sorvetes"
              width={163}
              height={82}
              priority
              className="object-contain transition-transform duration-300 hover:scale-105"
              style={{
                height: "62px",
                width: "auto",
                transform: "rotateX(5deg) rotateY(-6deg)",
                filter:
                  "drop-shadow(3px 5px 8px rgba(0,0,0,0.38)) drop-shadow(0px 1px 2px rgba(0,0,0,0.25))",
                transformStyle: "preserve-3d",
              }}
              onError={() => setLogoError(true)}
            />
          ) : (
            <span className="text-2xl font-extrabold tracking-tight text-white">
              Qbombom Sorvetes
            </span>
          )}
        </Link>

        {/* Direita: carrinho com badge amarelo ouro */}
        <Link
          href="/carrinho"
          aria-label="Abrir carrinho"
          className={`relative flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95 ${
            modoProduto
              ? "bg-white/90 text-[#1F1412] shadow-md backdrop-blur-sm hover:bg-white"
              : "bg-white/15 text-white hover:bg-white/25"
          }`}
        >
          <span className="material-symbols-outlined text-[22px]">
            shopping_cart
          </span>
          {pronto && totalItens > 0 ? (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FFD100] px-1 text-[10px] font-extrabold text-[#1F1412] shadow-xs">
              {totalItens}
            </span>
          ) : null}
        </Link>
      </div>
    </header>
  );
}
