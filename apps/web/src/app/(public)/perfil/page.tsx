import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Container } from "@/components";
import { ROUTES } from "@/constants";
import { ApiError } from "@/lib/api/server-client";
import { getMyProfile } from "@/lib/profiles/api";
import { ProfileClient } from "./ProfileClient";

async function ProfileContent() {
    let profile;
    try {
        profile = await getMyProfile();
    } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
            redirect(`${ROUTES.login}?next=${ROUTES.profile}`);
        }
        throw err;
    }

    return <ProfileClient initialProfile={profile} />;
}

function ProfileSkeleton() {
    return (
        <div className="w-full animate-pulse">
            <section className="w-full bg-hero">
                <Container className="pt-8 pb-11">
                    <div className="mb-6 h-4 w-40 rounded bg-white/25" />
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                        <div className="size-24 shrink-0 rounded-full bg-white/25" />
                        <div className="flex flex-col gap-2">
                            <div className="h-9 w-56 rounded bg-white/25" />
                            <div className="h-4 w-72 rounded bg-white/20" />
                        </div>
                    </div>
                </Container>
            </section>

            <Container className="py-8 md:py-10">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr]">
                    <div className="flex flex-col gap-5">
                        <div className="h-36 rounded-card border border-line bg-white p-6" />
                        <div className="h-40 rounded-card border border-line bg-white p-6" />
                    </div>
                    <div className="h-56 rounded-card border border-line bg-white p-6" />
                </div>
            </Container>
        </div>
    );
}

export default function ProfilePage() {
    return (
        <main className="w-full">
            <Suspense fallback={<ProfileSkeleton />}>
                <ProfileContent />
            </Suspense>
        </main>
    );
}
