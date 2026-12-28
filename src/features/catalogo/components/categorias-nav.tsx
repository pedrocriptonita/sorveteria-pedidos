"use client";

import { useEffect, useRef, useState } from "react";

interface CategoriaNavItem {
  id: string;
  nome: string;
}

export function CategoriasNav({
  categorias,
}: {
  categorias: CategoriaNavItem[];
}) {
  const [ativo, setAtivo] = useState<string | null>(categorias[0]?.id ?? null);
  const navRef = useRef<HTMLDivElement>(null);
  const pillsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (categorias.length === 0) return;

    function aoRolar() {
      const linha = (navRef.current?.getBoundingClientRect().bottom ?? 160) + 8;
      let atual = categorias[0]?.id ?? null;
      for (const c of categorias) {
        const el = document.getElementById(`cat-${c.id}`);
        if (el && el.getBoundingClientRect().top <= linha) atual = c.id;
      }
      setAtivo((prev) => (prev === atual ? prev : atual));
    }

    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
    };
  }, [categorias]);

  useEffect(() => {
    const container = pillsRef.current;
    if (!ativo || !container) return;
    const pill = container.querySelector<HTMLElement>(`[data-cat="${ativo}"]`);
    if (!pill) return;
    const c = container.getBoundingClientRect();
    const p = pill.getBoundingClientRect();
    const delta = p.left + p.width / 2 - (c.left + c.width / 2);
    container.scrollBy({ left: delta, behavior: "smooth" });
  }, [ativo]);

  if (categorias.length === 0) return null;

  function aoClicar(id: string) {
    setAtivo(id);
    document
      .getElementById(`cat-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <div aria-hidden className="h-[58px]" />
      <div
        ref={navRef}
        className="fixed inset-x-0 top-28 z-40 h-[58px] border-b border-[#F0E1DC] bg-[#FFF9F5]/95 shadow-[0_4px_14px_rgba(31,20,18,0.05)] backdrop-blur-md sm:top-32 md:top-36"
      >
        <div className="mx-auto flex h-full max-w-lg items-center px-4">
          <div
            ref={pillsRef}
            className="no-scrollbar flex gap-2.5 overflow-x-auto py-1"
          >
            {categorias.map((cat) => {
              const isAtivo = cat.id === ativo;
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-cat={cat.id}
                  onClick={() => aoClicar(cat.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all active:scale-95 ${
                    isAtivo
                      ? "bg-[#D61A1F] text-white shadow-[0_3px_10px_rgba(214,26,31,0.28)]"
                      : "border border-[#EBDAD4] bg-white text-[#4E3E3B] hover:border-[#D61A1F]/40 hover:text-[#D61A1F]"
                  }`}
                >
                  {isAtivo ? (
                    <span
                      aria-hidden
                      className="h-1.5 w-1.5 rounded-full bg-[#FFD100]"
                    />
                  ) : null}
                  {cat.nome}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
