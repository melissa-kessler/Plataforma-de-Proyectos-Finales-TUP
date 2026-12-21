"use client";

import Image from "next/image";
import { useState, type SubmitEvent } from "react";
import { updateMyProfileAction } from "@/actions/profiles";
import {
    Alert,
    Avatar,
    Button,
    Checkbox,
    Chip,
    Container,
    FormField,
    Hero,
    TagInput,
    TextField,
} from "@/components";
import { LIMITS, ROUTES, TECH_SUGGESTIONS } from "@/constants";
import type { MyProfile } from "@/lib/profiles/types";
import { ProfileProjectsSection } from "../_components/ProfileProjectsSection";

export function ProfileClient({
    initialProfile,
}: {
    initialProfile: MyProfile;
}) {
    const [profile, setProfile] = useState<MyProfile>(initialProfile);
    const [skills, setSkills] = useState<string[]>(initialProfile.skills ?? []);
    const [skillsError, setSkillsError] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [savedNotice, setSavedNotice] = useState(false);

    const fullName = `${profile.firstName} ${profile.lastName}`.trim();
    const projects = profile.projects ?? [];
    const showProjectsSection =
        profile.roles.includes("student") || projects.length > 0;

    const availableSuggestions = TECH_SUGGESTIONS.filter(
        (tech) =>
            !skills.some((skill) => skill.toLowerCase() === tech.toLowerCase()),
    );

    const handleSkillsChange = (next: string[]) => {
        const seen = new Set<string>();
        const deduped: string[] = [];

        for (const rawSkill of next) {
            const skill = rawSkill.trim();
            if (!skill) continue;

            if (skill.length > LIMITS.maxSkillChars) {
                setSkillsError(
                    `Cada habilidad puede tener como máximo ${LIMITS.maxSkillChars} caracteres.`,
                );
                return;
            }

            const key = skill.toLowerCase();
            if (seen.has(key)) continue;

            seen.add(key);
            deduped.push(skill);
        }

        if (deduped.length > LIMITS.maxSkills) {
            setSkillsError(
                `Podés cargar como máximo ${LIMITS.maxSkills} habilidades.`,
            );
            return;
        }

        setSkillsError(null);
        setSkills(deduped);
    };

    const links = [
        { label: "GitHub", href: profile.githubUrl },
        { label: "LinkedIn", href: profile.linkedinUrl },
        { label: "Sitio personal", href: profile.websiteUrl },
    ].filter((item): item is { label: string; href: string } =>
        Boolean(item.href),
    );

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setSavedNotice(false);

        const fd = new FormData(e.currentTarget);
        setPending(true);

        try {
            const result = await updateMyProfileAction({
                isPublic: fd.get("isPublic") === "on",
                position: String(fd.get("position") ?? ""),
                bio: String(fd.get("bio") ?? ""),
                publicEmail: String(fd.get("publicEmail") ?? ""),
                avatarUrl: String(fd.get("avatarUrl") ?? ""),
                githubUrl: String(fd.get("githubUrl") ?? ""),
                linkedinUrl: String(fd.get("linkedinUrl") ?? ""),
                websiteUrl: String(fd.get("websiteUrl") ?? ""),
                skills,
            });

            if (!result.ok || !result.data) {
                const fieldSkillsError = result.fieldErrors?.skills?.[0];
                if (fieldSkillsError) {
                    setSkillsError(fieldSkillsError);
                }
                setError(result.error ?? "No se pudo actualizar el perfil.");
                return;
            }

            setProfile((prev) => ({
                ...result.data!,
                projects: result.data!.projects ?? prev.projects ?? [],
            }));
            setSkills(result.data.skills ?? []);
            setSkillsError(null);
            setIsEditing(false);
            setSavedNotice(true);
        } finally {
            setPending(false);
        }
    };

    if (isEditing) {
        return (
            <Container className="py-8 md:py-10">
                <section className="rounded-card border border-line bg-white p-6 md:p-8">
                    <div className="mb-6 border-b border-line pb-4">
                        <h1 className="text-2xl font-bold tracking-[-0.4px] text-ink">
                            Editar perfil
                        </h1>
                        <p className="mt-1 text-sm text-ink-muted">
                            Dejá un campo vacío si querés borrarlo.
                        </p>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col gap-5"
                    >
                        {error && (
                            <Alert tone="error" size="sm">
                                {error}
                            </Alert>
                        )}

                        <TextField
                            label="Puesto"
                            name="position"
                            placeholder="Ej. Desarrollador Full-Stack · Estudiante TUP"
                            defaultValue={profile.position ?? ""}
                            maxLength={100}
                        />

                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="bio"
                                className="text-sm font-semibold text-ink"
                            >
                                Sobre mí
                            </label>
                            <textarea
                                id="bio"
                                name="bio"
                                rows={4}
                                maxLength={500}
                                defaultValue={profile.bio ?? ""}
                                placeholder="Contá brevemente en qué tecnologías trabajás o qué te interesa."
                                className="w-full rounded-lg border border-line-field bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
                            />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <TextField
                                label="Correo público de contacto"
                                name="publicEmail"
                                type="email"
                                placeholder="contacto@ejemplo.com"
                                defaultValue={profile.publicEmail ?? ""}
                            />
                            <TextField
                                label="URL de foto de perfil"
                                name="avatarUrl"
                                type="url"
                                placeholder="https://..."
                                defaultValue={profile.avatarUrl ?? ""}
                            />
                        </div>

                        <div className="grid gap-5 sm:grid-cols-3">
                            <TextField
                                label="GitHub"
                                name="githubUrl"
                                type="url"
                                placeholder="https://github.com/usuario"
                                defaultValue={profile.githubUrl ?? ""}
                            />
                            <TextField
                                label="LinkedIn"
                                name="linkedinUrl"
                                type="url"
                                placeholder="https://linkedin.com/in/usuario"
                                defaultValue={profile.linkedinUrl ?? ""}
                            />
                            <TextField
                                label="Sitio personal"
                                name="websiteUrl"
                                type="url"
                                placeholder="https://tusitio.dev"
                                defaultValue={profile.websiteUrl ?? ""}
                            />
                        </div>

                        <FormField
                            label="Habilidades"
                            hint={`Presioná Enter o coma para agregar (${skills.length}/${LIMITS.maxSkills}).`}
                            error={skillsError}
                        >
                            {(control) => (
                                <TagInput
                                    id={control.id}
                                    value={skills}
                                    onChange={handleSkillsChange}
                                    suggestions={availableSuggestions}
                                    placeholder="Ej.: React, Node.js, PostgreSQL"
                                    disabled={pending}
                                />
                            )}
                        </FormField>

                        <div className="rounded-lg border border-line bg-brand-wash/50 p-4">
                            <Checkbox
                                name="isPublic"
                                defaultChecked={profile.isPublic}
                                label="Mostrar mi perfil en el directorio público de estudiantes"
                                wrapperClassName="items-center text-[15px]"
                            />
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setError(null);
                                    setSkillsError(null);
                                    setSkills(profile.skills ?? []);
                                    setIsEditing(false);
                                }}
                                disabled={pending}
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={pending}>
                                {pending ? "Guardando…" : "Guardar cambios"}
                            </Button>
                        </div>
                    </form>
                </section>
            </Container>
        );
    }

    return (
        <div className="w-full">
            <Hero
                size="sm"
                breadcrumb={[
                    { label: "Inicio", href: ROUTES.home },
                    { label: "Mi perfil" },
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
                badges={
                    <Chip variant="onHero" size="sm">
                        {profile.isPublic ? "Perfil público" : "Perfil privado"}
                    </Chip>
                }
                title={fullName}
                description={profile.position ?? undefined}
                aside={
                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            type="button"
                            variant="white"
                            size="sm"
                            onClick={() => {
                                setError(null);
                                setSkillsError(null);
                                setSkills(profile.skills ?? []);
                                setSavedNotice(false);
                                setIsEditing(true);
                            }}
                        >
                            Editar perfil
                        </Button>
                    </div>
                }
            />

            <Container className="py-8 md:py-10">
                {savedNotice && (
                    <div className="mb-6">
                        <Alert tone="success" size="sm">
                            Perfil actualizado correctamente.
                        </Alert>
                    </div>
                )}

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
                        {showProjectsSection && (
                            <ProfileProjectsSection
                                projects={projects}
                                emptyTitle="Sin proyectos aprobados todavía"
                                emptyDescription="Cuando uno de tus proyectos finales sea aprobado por un docente y esté marcado como público, aparecerá acá."
                            />
                        )}
                    </div>
                </div>
            </Container>
        </div>
    );
}
