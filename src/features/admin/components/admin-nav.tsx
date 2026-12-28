"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export const ADMIN_NAV_ITEMS = [
  { href: "/admin", icon: "space_dashboard", label: "Visão geral", exact: true },
  {
    href: "/admin/catalogo",
    icon: "icecream",
    label: "Catálogo",
    matchPrefix: ["/admin/catalogo", "/admin/produto"],
  },
  { href: "/admin/pedidos", icon: "receipt_long", label: "Pedidos" },
  { href: "/admin/clientes", icon: "group", label: "Clientes" },
  { href: "/admin/config", icon: "settings", label: "Configurações" },
  { href: "/cozinha", icon: "skillet", label: "Cozinha (KDS)", externalHint: true },
];

function isItemActive(
  pathname: string,
  item: (typeof ADMIN_NAV_ITEMS)[number],
): boolean {
  if (item.exact) return pathname === item.href;
  if (item.matchPrefix) {
    return item.matchPrefix.some(
      (p) => pathname === p || pathname.startsWith(`${p}/`),
    );
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/**
 * Navegação lateral (desktop) do painel administrativo.
 */
export function AdminNav({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1" aria-label="Menu administrativo">
      {ADMIN_NAV_ITEMS.map((it) => {
        const ativo = isItemActive(pathname, it);
        return (
          <Link
            key={it.href}
            href={it.href}
            onClick={onNavigate}
            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
              ativo
                ? "bg-primary/10 font-semibold text-primary"
                : "text-neutral-600 hover:bg-neutral-100/80 hover:text-neutral-900"
            }`}
          >
            {ativo ? (
              <span
                aria-hidden="true"
                className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary"
              />
            ) : null}
            <span
              className={`material-symbols-outlined text-[20px] transition-colors ${
                ativo
                  ? "text-primary"
                  : "text-neutral-400 group-hover:text-neutral-700"
              }`}
            >
              {it.icon}
            </span>
            <span className="flex-1">{it.label}</span>
            {it.externalHint ? (
              <span className="material-symbols-outlined text-[15px] text-neutral-300 group-hover:text-neutral-500">
                open_in_new
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Cabeçalho mobile com botão de menu (drawer lateral) + barra de acesso rápido.
 */
export function AdminMobileHeader({
  userName,
  userEmail,
  logoutSlot,
}: {
  userName: string;
  userEmail: string;
  logoutSlot: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const currentItem =
    ADMIN_NAV_ITEMS.find((it) => isItemActive(pathname, it)) ??
    ADMIN_NAV_ITEMS[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/95 backdrop-blur md:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Abrir menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-50"
            >
              <span className="material-symbols-outlined text-[20px]">
                menu
              </span>
            </button>
            <Link href="/admin" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
                <span className="material-symbols-outlined text-[16px]">
                  icecream
                </span>
              </span>
              <span className="text-sm font-bold tracking-tight text-neutral-900">
                DevoraFood
              </span>
            </Link>
          </div>
          <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600">
            {currentItem.label}
          </span>
        </div>

        {/* Faixa rolável compacta para troca rápida com 1 toque no celular */}
        <nav
          className="no-scrollbar flex gap-1 overflow-x-auto border-t border-neutral-100 px-3 py-2"
          aria-label="Atalhos mobile"
        >
          {ADMIN_NAV_ITEMS.map((it) => {
            const ativo = isItemActive(pathname, it);
            return (
              <Link
                key={it.href}
                href={it.href}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                  ativo
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-neutral-600 hover:bg-neutral-100"
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {it.icon}
                </span>
                {it.label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Drawer lateral mobile */}
      {open ? (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação"
        >
          <div
            className="fixed inset-0 bg-neutral-950/40 backdrop-blur-[1px]"
            onClick={() => setOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white p-4 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">
                    icecream
                  </span>
                </span>
                <div className="flex flex-col">
                  <span className="text-sm font-bold tracking-tight text-neutral-900">
                    DevoraFood
                  </span>
                  <span className="text-[11px] font-medium text-neutral-400">
                    Painel Admin
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fechar menu"
                className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              >
                <span className="material-symbols-outlined text-[20px]">
                  close
                </span>
              </button>
            </div>

            <AdminNav onNavigate={() => setOpen(false)} />

            <div className="mt-auto border-t border-neutral-100 pt-4">
              <div className="mb-3 flex items-center gap-2.5 px-1">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {(userName || userEmail).slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-neutral-900">
                    {userName}
                  </p>
                  <p className="truncate text-[11px] text-neutral-500">
                    {userEmail}
                  </p>
                </div>
              </div>
              {logoutSlot}
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
