import type { ReactNode } from "react";
import {
    Card,
    PublicFooter,
    PublicHeader,
    SiteLayout,
    SplitAuthLayout,
} from "@/components";
import { AUTH_PANEL_ID, AuthTabs } from "./_components/auth-tabs";

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <SiteLayout header={<PublicHeader />} footer={<PublicFooter />}>
            <SplitAuthLayout
                title="Tu proyecto final, en un portafolio público"
                description="Ingresá para cargar tu trabajo, seguir su revisión docente y compartirlo con empresas."
                points={[
                    "Validado por docentes antes de publicarse",
                    "Visible para cualquier persona, sin registrarse",
                    "Enlaces a repositorios y demos en producción",
                ]}
            >
                <Card padding="lg" className="w-full max-w-[560px] shadow-auth">
                    <AuthTabs />
                    <div id={AUTH_PANEL_ID} role="tabpanel" className="mt-8">
                        {children}
                    </div>
                </Card>
            </SplitAuthLayout>
        </SiteLayout>
    );
}
