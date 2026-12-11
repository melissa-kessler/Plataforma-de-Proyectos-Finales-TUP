import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AppLink, Chip } from "@/components";
import { ROUTES } from "@/constants";
import { getPublicProfileById } from "@/lib/profiles/api";

type PageProps = {
    params: Promise<{ userId: string }>;
};

async function StudentProfileContent({ params }: PageProps) {
    const { userId } = await params;
    const profile = await getPublicProfileById(userId);

    if (!profile) {
        notFound();
    }

    const fullName = `${profile.firstName} ${profile.lastName}`.trim();
    const initials =
        `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();

    const links = [
        { label: "GitHub", href: profile.githubUrl },
        { label: "LinkedIn", href: profile.linkedinUrl },
        { label: "Sitio personal", href: profile.websiteUrl },
    ].filter((item): item is { label: string; href: string } =>
        Boolean(item.href),
    );

    return (
        <div className="w-full">
            {/* Hero superior */}
            <section className="w-full bg-hero text-white">
                <div className="mx-auto max-w-wrap px-4 py-8 md:py-10">
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-6 flex items-center gap-2 text-xs font-medium text-white/80"
                    >
                        <AppLink
                            href={ROUTES.home}
                            className="hover:text-white hover:underline"
                        >
                            Inicio
                        </AppLink>
                        <span aria-hidden="true">›</span>
                        <AppLink
                            href={ROUTES.students}
                            className="hover:text-white hover:underline"
                        >
                            Estudiantes
                        </AppLink>
                        <span aria-hidden="true">›</span>
                        <span className="font-semibold text-white">
                            {fullName}
                        </span>
                    </nav>

                    <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                            {profile.avatarUrl ? (
                                <Image
                                    src={profile.avatarUrl}
                                    alt={fullName}
                                    width={96}
                                    height={96}
                                    unoptimized
                                    className="h-24 w-24 shrink-0 rounded-full object-cover ring-4 ring-white/25"
                                />
                            ) : (
                                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white text-3xl font-bold text-brand ring-4 ring-white/25">
                                    {initials}
                                </div>
                            )}

                            <div className="flex flex-col gap-1.5">
                                <h1 className="text-3xl font-bold tracking-[-0.5px] sm:text-4xl">
                                    {fullName}
                                </h1>
                                {profile.position && (
                                    <p className="max-w-xl text-base text-white/90">
                                        {profile.position}
                                    </p>
                                )}
                            </div>
                        </div>

                        {profile.publicEmail && (
                            <div className="shrink-0">
                                <a
                                    href={`mailto:${profile.publicEmail}`}
                                    className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
                                >
                                    Contactar
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Cuerpo principal */}
            <div className="mx-auto max-w-wrap px-4 py-8 md:py-10">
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

                    {/* Espacio reservado para Proyectos aprobados */}
                    <div className="min-w-0" />
                </div>
            </div>
        </div>
    );
}

function StudentProfileSkeleton() {
    return (
        <div className="w-full animate-pulse">
            <section className="w-full bg-hero">
                <div className="mx-auto max-w-wrap px-4 py-8 md:py-10">
                    <div className="mb-6 h-3 w-44 rounded bg-white/25" />
                    <div className="flex items-center gap-5">
                        <div className="h-24 w-24 shrink-0 rounded-full bg-white/25" />
                        <div className="flex flex-col gap-2">
                            <div className="h-8 w-56 rounded bg-white/25" />
                            <div className="h-4 w-72 rounded bg-white/20" />
                        </div>
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-wrap px-4 py-8 md:py-10">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr]">
                    <div className="flex flex-col gap-5">
                        <div className="h-36 rounded-card border border-line bg-white p-6" />
                        <div className="h-40 rounded-card border border-line bg-white p-6" />
                    </div>
                    <div />
                </div>
            </div>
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
