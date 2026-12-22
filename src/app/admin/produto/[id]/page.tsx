import { notFound } from "next/navigation";
import { getProdutoAdmin } from "@/features/admin/data";
import { ProdutoEditorClient } from "@/features/admin/components/produto-editor-client";

export const dynamic = "force-dynamic";

export default async function ProdutoEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const produto = await getProdutoAdmin(id);
  if (!produto) notFound();

  return <ProdutoEditorClient produto={produto} />;
}
