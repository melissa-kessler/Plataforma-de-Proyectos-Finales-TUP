"use client";

import { usePathname, useRouter } from "next/navigation";
import { SegmentedTabs } from "@/components";
import { ROUTES } from "@/constants";

type AuthTab = typeof ROUTES.login | typeof ROUTES.register;

export const AUTH_PANEL_ID = "auth-panel";

export function AuthTabs() {
    const pathname = usePathname();
    const router = useRouter();

    const isAuthTabRoute =
        pathname.startsWith(ROUTES.login) ||
        pathname.startsWith(ROUTES.register);

    if (!isAuthTabRoute) {
        return null;
    }

    const value: AuthTab = pathname.startsWith(ROUTES.register)
        ? ROUTES.register
        : ROUTES.login;

    return (
        <SegmentedTabs<AuthTab>
            label="Acceso"
            value={value}
            onChange={(next) => {
                if (next !== value) router.push(next);
            }}
            options={[
                {
                    value: ROUTES.login,
                    label: "Ingresar",
                    controls: AUTH_PANEL_ID,
                },
                {
                    value: ROUTES.register,
                    label: "Registrarme",
                    controls: AUTH_PANEL_ID,
                },
            ]}
        />
    );
}
