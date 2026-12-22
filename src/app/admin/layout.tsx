import Link from "next/link";
import { requireAdmin } from "@/lib/auth/session";
import { LogoutButton } from "@/components/logout-button";
import {
  AdminMobileHeader,
  AdminNav,
} from "@/features/admin/components/admin-nav";
import { AdminToastProvider } from "@/features/admin/components/admin-ui";

// Painel autenticado: sempre renderizado por requisição (lê sessão dos cookies).
export const dynamic = "force-dynamic";

/**
 * Layout do painel administrativo. Exige papel ADMIN (requireAdmin redireciona
 * cozinha → /cozinha e visitante → /login). A proteção grossa já roda no
 * middleware; aqui validamos o PAPEL.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();

  return (
    <AdminToastProvider>
      <div className="flex min-h-screen bg-neutral-50/80 text-neutral-900">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-neutral-200/80 bg-white px-4 py-5 md:flex">
          <Link href="/admin" className="mb-7 flex items-center gap-2.5 px-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <span className="material-symbols-outlined text-[20px]">
                icecream
              </span>
            </span>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-neutral-900">
                DevoraFood
              </span>
              <span className="text-[11px] font-medium text-neutral-400">
                Painel Administrativo
              </span>
            </div>
          </Link>

          <div className="flex-1 overflow-y-auto">
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
              Gestão
            </p>
            <AdminNav />
          </div>

          <div className="mt-4 border-t border-neutral-100 pt-4">
            <div className="mb-3 flex items-center gap-2.5 rounded-xl bg-neutral-50 px-2.5 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                {(user.nome || user.email).slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-neutral-900">
                  {user.nome}
                </p>
                <p className="truncate text-[11px] text-neutral-500">
                  {user.email}
                </p>
              </div>
            </div>
            <LogoutButton fullWidth />
          </div>
        </aside>

        {/* Área principal */}
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminMobileHeader
            userName={user.nome}
            userEmail={user.email}
            logoutSlot={<LogoutButton fullWidth />}
          />

          <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </AdminToastProvider>
  );
}
