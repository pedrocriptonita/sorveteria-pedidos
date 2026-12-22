import {
  getDashboardHoje,
  getHistoricoMensal,
  getPedidosAdmin,
  mesesDisponiveis,
} from "@/features/admin/operacao-data";
import { PedidosClient } from "@/features/admin/components/pedidos-client";

export const dynamic = "force-dynamic";

export default async function PedidosAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const meses = mesesDisponiveis();
  const { mes: mesParam } = await searchParams;
  // Só aceita meses dentro da janela permitida (últimos 3); senão usa o atual.
  const mesSelecionado =
    mesParam && meses.some((m) => m.valor === mesParam)
      ? mesParam
      : meses[0].valor;

  const [pedidos, hoje, faturamento] = await Promise.all([
    getPedidosAdmin(),
    getDashboardHoje(),
    getHistoricoMensal(mesSelecionado),
  ]);

  return (
    <PedidosClient
      pedidos={pedidos}
      hoje={hoje}
      faturamento={faturamento}
      meses={meses}
      mesSelecionado={mesSelecionado}
    />
  );
}
