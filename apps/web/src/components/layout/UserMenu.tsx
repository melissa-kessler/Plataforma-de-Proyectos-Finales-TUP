import { Avatar } from "@/components/ui/Avatar";
import { AppLink } from "@/components/ui/AppLink";

export type UserMenuProps = { name: string; logoutHref?: string; onLogout?: () => void };

/** Avatar + nombre + "Salir" en la barra de navegación autenticada. */
export function UserMenu({ name, logoutHref, onLogout }: UserMenuProps) {
  const cls = "font-medium text-brand hover:underline";
  return (
    <div className="flex items-center gap-3 border-l border-line-field pl-2">
      <Avatar name={name} tone="brand" className="size-11" />
      <span className="text-[15px] leading-tight font-semibold">
        {name}
        <br />
        {logoutHref ? (
          <AppLink href={logoutHref} className={cls}>
            Salir
          </AppLink>
        ) : (
          <button type="button" onClick={onLogout} className={`${cls} cursor-pointer`}>
            Salir
          </button>
        )}
      </span>
    </div>
  );
}
