import { getCardapio } from "@/features/catalogo/data";
import { getConfigLojaView } from "@/features/pedido/config";
import { CategoriasNav } from "@/features/catalogo/components/categorias-nav";
import { ListaProdutos } from "@/features/catalogo/components/lista-produtos";
import { SubcategoriaCollapsible } from "@/features/catalogo/components/subcategoria-collapsible";

export const dynamic = "force-dynamic";

export default async function CardapioPage() {
  const [cardapio, config] = await Promise.all([
    getCardapio(),
    getConfigLojaView(),
  ]);

  const fechada = config ? config.pausado || !config.aberta : false;

  if (cardapio.length === 0) {
    return (
      <div className="rounded-2xl border border-[#F0E1DC] bg-white px-6 py-16 text-center shadow-xs">
        <p className="text-lg font-bold text-[#1F1412]">
          Cardápio em preparação 🍦
        </p>
        <p className="mt-1 text-sm text-[#6B5E5B]">
          Em breve nossos sabores estarão disponíveis por aqui.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Barra de categorias fixa */}
      <CategoriasNav
        categorias={cardapio.map((c) => ({ id: c.id, nome: c.nome }))}
      />

      {/* Status da loja */}
      {fechada ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#FFD100]/70 bg-[#FFF8D6] px-4 py-3 text-sm text-[#5C4300]">
          <span className="material-symbols-outlined mt-0.5 text-[18px] text-[#B8860B]">
            schedule
          </span>
          <div>
            <span className="font-bold">
              {config?.pausado ? "Loja pausada." : "Loja fechada agora."}
            </span>{" "}
            Você pode explorar o cardápio, mas novos pedidos estão temporariamente
            indisponíveis.
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-2xl border border-[#F0E1DC] bg-white px-4 py-2.5 text-xs shadow-[0_2px_10px_rgba(31,20,18,0.03)]">
          <span className="inline-flex items-center gap-2 font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Aberto agora — faça seu pedido!
          </span>
          <span className="rounded-full bg-[#FFD100]/30 px-2.5 py-0.5 font-bold text-[#6D4C00]">
            Qbombom
          </span>
        </div>
      )}

      {/* Seções por categoria */}
      {cardapio.map((categoria, idx) => (
        <section
          key={categoria.id}
          id={`cat-${categoria.id}`}
          className="scroll-mt-48 flex flex-col gap-3 sm:scroll-mt-52 md:scroll-mt-56"
        >
          <div className="flex items-center justify-between gap-2 px-0.5">
            <h2 className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#1F1412]">
              <span
                className="h-5 w-1.5 rounded-full bg-gradient-to-b from-[#D61A1F] to-[#FFD100]"
                aria-hidden
              />
              {categoria.nome}
            </h2>
          </div>

          {/* Produtos soltos (sem subcategoria) */}
          {categoria.produtos.length > 0 ? (
            <ListaProdutos
              produtos={categoria.produtos}
              layout={categoria.layout}
              priorityFirst={idx === 0}
            />
          ) : null}

          {/* Subcategorias recolhíveis */}
          {categoria.subcategorias.map((sub) => (
            <SubcategoriaCollapsible
              key={sub.id}
              subcategoria={sub}
              layout={categoria.layout}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
