import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import { Button, Navbar, PublicHeader, TopBar } from "@/components";
import { NAV_LINKS, ROUTES, SITE, TOP_BAR_LINKS } from "@/constants";
import { getCurrentUser } from "@/lib/auth/dal";
import { getUnreadNotificationsCount } from "@/lib/notifications/api";
import { AuthenticatedHeader } from "./authenticated-header";

function HeaderFallback() {
  return (
    <>
      <TopBar text={SITE.topBarText} links={[...TOP_BAR_LINKS]} />
      <Navbar links={[...NAV_LINKS.publico]}>
        <Button href={ROUTES.login} size="sm" className="px-4 sm:px-[22px]">
          Ingresar
        </Button>
      </Navbar>
    </>
  );
}

async function SiteHeaderContent() {
  const user = await getCurrentUser();

  if (!user) {
    return <PublicHeader />;
  }

  let initialUnreadCount = 0;
  try {
    const result = await getUnreadNotificationsCount();
    initialUnreadCount = result.count;
  } catch (err) {
    unstable_rethrow(err);
    initialUnreadCount = 0;
  }

  const fullName = `${user.firstName} ${user.lastName}`.trim() || user.email;

  return (
    <AuthenticatedHeader
      name={fullName}
      roles={user.roles}
      initialUnreadCount={initialUnreadCount}
    />
  );
}

export function SiteHeader() {
  return (
    <Suspense fallback={<HeaderFallback />}>
      <SiteHeaderContent />
    </Suspense>
  );
}
