import { Suspense } from "react";
import Image from "next/image";
import { notFound, unstable_rethrow } from "next/navigation";
import { Avatar, Button, Chip, Container, Hero } from "@/components";
import { ROUTES } from "@/constants";
import { getPublicProfileById } from "@/lib/profiles/api";
import type { PublicProfileDetail } from "@/lib/profiles/types";
import { ServerErrorState } from "@/app/_components/server-error-state";
import { ProfileProjectsSection } from "../../_components/ProfileProjectsSection";

type PageProps = {
    params: Promise<{ userId: string }>;
};

async function StudentProfileContent({ params }: PageProps) {
    const { userId } = await params;
    let profile: PublicProfileDetail | null = null;
    let hasError = false;

    try {
        profile = await getPublicProfileById(userId);
    } catch (err) {
        unstable_rethrow(err);
        hasError = true;
    }

    if (hasError) {
        return <ServerErrorState title="No pudimos cargar este perfil" />;
    }

    if (!profile) {
        notFound();
    }

    const fullName = `${profile.firstName} ${profile.lastName}`.trim();

    const links = [
        { label: "GitHub", href: profile.githubUrl },
        { label: "LinkedIn", href: profile.linkedinUrl },
        { label: "Sitio personal", href: profile.websiteUrl },
    ].filter((item): item is { label: string; href: string } =>
        Boolean(item.href),
    );

    return (
        <div className="w-full">
            <Hero
                size="sm"
                breadcrumb={[
                    { label: "Inicio", href: ROUTES.home },
                    { label: "Estudiantes", href: ROUTES.students },
                    { label: fullName },
                ]}
                leading={
                    profile.avatarUrl ? (
                        <Image
                            src={profile.avatarUrl}
                            alt={fullName}
                            width={96}
                            height={96}
                            unoptimized
                            className="size-24 shrink-0 rounded-full object-cover ring-4 ring-white/25"
                        />
                    ) : (
                        <Avatar
                            name={fullName}
                            tone="white"
                            className="size-24 text-3xl ring-4"
                        />
                    )
                }
                title={fullName}
                description={profile.position ?? undefined}
                aside={
                    profile.publicEmail ? (
                        <div className="flex flex-wrap items-center gap-3">
                            <Button
                                href={`mailto:${profile.publicEmail}`}
                                variant="white"
                                size="sm"
                            >
                                Contactar
                            </Button>
                        </div>
                    ) : undefined
                }
            />

            <Container className="py-8 md:py-10">
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[300px_1fr]">
                    <aside className="flex flex-col gap-5">
                        <section className="rounded-card border border-line bg-white p-6">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-brand">
                                Sobre mí
                            </h2>
                            {profile.bio ? (
                                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
                                    {profile.bio}
                                </p>
                            ) : (
                                <p className="mt-3 text-sm italic text-ink-muted">
                                    Sin presentación cargada.
                                </p>
                            )}
                        </section>

                        <section className="rounded-card border border-line bg-white p-6">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-brand">
                                Habilidades
                            </h2>
                            {profile.skills.length > 0 ? (
                                <ul className="mt-3 flex flex-wrap gap-2">
                                    {profile.skills.map((skill) => (
                                        <li key={skill}>
                                            <Chip size="sm">{skill}</Chip>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-3 text-sm italic text-ink-muted">
                                    Sin habilidades cargadas.
                                </p>
                            )}
                        </section>

                        <section className="rounded-card border border-line bg-white p-6">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-brand">
                                Enlaces
                            </h2>
                            {links.length > 0 ? (
                                <ul className="mt-2 divide-y divide-line">
                                    {links.map((link) => (
                                        <li key={link.label}>
                                            <a
                                                href={link.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between py-3 text-sm font-medium text-ink transition-colors hover:text-brand"
                                            >
                                                <span>{link.label}</span>
                                                <span
                                                    className="text-brand"
                                                    aria-hidden="true"
                                                >
                                                    ↗
                                                </span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-3 text-sm italic text-ink-muted">
                                    Sin enlaces cargados.
                                </p>
                            )}
                        </section>
                    </aside>

                    <div className="min-w-0">
                        <ProfileProjectsSection
                            projects={profile.projects ?? []}
                            emptyTitle="Sin proyectos públicos todavía"
                            emptyDescription="Este estudiante todavía no tiene proyectos finales aprobados y publicados en el catálogo."
                            showTalentCta
                        />
                    </div>
                </div>
            </Container>
        </div>
    );
}

function StudentProfileSkeleton() {
    return (
        <div className="w-full animate-pulse">
            <section className="w-full bg-hero">
                <Container className="pt-8 pb-11">
                    <div className="mb-6 h-4 w-44 rounded bg-white/25" />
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

export default function StudentProfilePage({ params }: PageProps) {
    return (
        <Suspense fallback={<StudentProfileSkeleton />}>
            <StudentProfileContent params={params} />
        </Suspense>
    );
}
