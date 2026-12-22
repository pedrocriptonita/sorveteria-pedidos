import { logout } from "@/lib/auth/actions";

/** Botão de sair: aciona a Server Action de logout via <form>. */
export function LogoutButton({ fullWidth = false }: { fullWidth?: boolean }) {
  return (
    <form action={logout} className={fullWidth ? "w-full" : undefined}>
      <button
        type="submit"
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 ${
          fullWidth ? "w-full" : ""
        }`}
      >
        <span className="material-symbols-outlined text-[16px]">logout</span>
        Sair da conta
      </button>
    </form>
  );
}
