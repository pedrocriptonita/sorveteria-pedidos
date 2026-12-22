import { getCategoriasComProdutos } from "@/features/admin/data";
import { CatalogoClient } from "@/features/admin/components/catalogo-client";

export const dynamic = "force-dynamic";

export default async function CatalogoAdminPage() {
  const categorias = await getCategoriasComProdutos();

  return <CatalogoClient categorias={categorias} />;
}
