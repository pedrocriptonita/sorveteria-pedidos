import { getConfigLojaAdmin, getZonas } from "@/features/admin/operacao-data";
import { ConfigClient } from "@/features/admin/components/config-client";

export const dynamic = "force-dynamic";

export default async function ConfigPage() {
  const [config, zonas] = await Promise.all([
    getConfigLojaAdmin(),
    getZonas(),
  ]);

  return <ConfigClient config={config} zonas={zonas} />;
}
