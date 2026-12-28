"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "../cart/cart-provider";

const NAV = [
  { href: "/", icon: "restaurant_menu", label: "Cardápio" },
  { href: "/carrinho", icon: "shopping_cart", label: "Carrinho" },
  { href: "/pedidos", icon: "receipt_long", label: "Pedidos" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { totalItens, pronto } = useCart();

  return (
    <nav className="fixed bottom-0 z-50 w-full rounded-t-3xl border-t border-[#F0E1DC] bg-white/95 shadow-[0_-6px_24px_rgba(31,20,18,0.08)] backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-lg items-center justify-around px-4">
        {NAV.map(({ href, icon, label }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          const isCarrinho = href === "/carrinho";

          return (
            <Link
              key={href}
              href={href}
              className={`flex h-full w-20 flex-col items-center justify-center transition-all active:scale-90 ${
                isActive ? "text-[#D61A1F]" : "text-[#8A7A76]"
              }`}
            >
              <div
                className={`relative mb-1 rounded-full px-4 py-1 transition-colors ${
                  isActive ? "bg-[#FFF1F1]" : ""
                }`}
              >
                <span
                  className="material-symbols-outlined text-[24px]"
                  style={
                    isActive
                      ? { fontVariationSettings: "'FILL' 1" }
                      : undefined
                  }
                >
                  {icon}
                </span>
                {isCarrinho && pronto && totalItens > 0 ? (
                  <span className="absolute -top-0.5 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FFD100] px-1 text-[10px] font-extrabold text-[#1F1412] shadow-2xs">
                    {totalItens}
                  </span>
                ) : null}
              </div>
              <span
                className={`text-[11px] leading-none ${
                  isActive ? "font-bold" : "font-medium"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
