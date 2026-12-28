import { notFound } from "next/navigation";
import { getProduto } from "@/features/catalogo/data";
import { MontagemForm } from "@/features/catalogo/components/montagem-form";
import { SetProdutoHero } from "@/features/catalogo/components/set-produto-hero";
import { formatBRL } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ProdutoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ editar?: string }>;
}) {
  const { id } = await params;
  const { editar } = await searchParams;
  const produto = await getProduto(id);

  if (!produto || !produto.disponivel) notFound();

  const precoBase =
    produto.tamanhos.length > 0
      ? Math.min(...produto.tamanhos.map((t) => t.precoBase))
      : 0;

  return (
    <div className="flex flex-col gap-4">
      <SetProdutoHero foto={produto.foto} nome={produto.nome} />

      {/* Card resumo do produto */}
      <div className="flex flex-col gap-2 rounded-2xl border border-[#F0E1DC] bg-white p-4 shadow-[0_4px_16px_rgba(31,20,18,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {produto.montavel ? (
            <span className="text-sm font-medium text-[#6B5E5B]">
              A partir de{" "}
              <span className="text-xl font-extrabold text-[#D61A1F]">
                {formatBRL(precoBase)}
              </span>
            </span>
          ) : (
            <span className="text-2xl font-extrabold text-[#D61A1F]">
              {formatBRL(produto.preco ?? 0)}
            </span>
          )}

          {produto.montavel ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD100] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1F1412]">
              <span className="material-symbols-outlined text-[13px]">
                auto_awesome
              </span>
              Monte do seu jeito
            </span>
          ) : null}
        </div>

        {produto.descricao ? (
          <p className="text-sm leading-relaxed text-[#6B5E5B]">
            {produto.descricao}
          </p>
        ) : null}
      </div>

      <MontagemForm produto={produto} linhaIdEdicao={editar ?? null} />
    </div>
  );
}
