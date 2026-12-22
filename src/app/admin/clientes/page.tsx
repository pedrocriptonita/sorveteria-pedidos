import { getClientes } from "@/features/admin/operacao-data";
import { ClientesClient } from "@/features/admin/components/clientes-client";

export const dynamic = "force-dynamic";

export default async function ClientesAdminPage() {
  const clientes = await getClientes();

  return <ClientesClient clientes={clientes} />;
}
