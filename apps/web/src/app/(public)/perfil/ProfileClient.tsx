"use client";

import Image from "next/image";
import { useState, type SubmitEvent } from "react";
import { updateMyProfileAction } from "@/actions/profiles";
import {
    Alert,
    AppLink,
    Button,
    Checkbox,
    Chip,
    FormField,
    TagInput,
    TextField,
} from "@/components";
import { LIMITS, ROUTES, TECH_SUGGESTIONS } from "@/constants";
import type { MyProfile } from "@/lib/profiles/types";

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
    const initials =
        `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();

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

            setProfile(result.data);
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
            <div className="mx-auto max-w-wrap px-4 py-8 md:py-10">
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
                            label="Titular profesional"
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
            </div>
        );
    }

    return (
        <div className="w-full">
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
                        <span className="font-semibold text-white">
                            Mi perfil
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
                                <div className="flex flex-wrap items-center gap-3">
                                    <h1 className="text-3xl font-bold tracking-[-0.5px] sm:text-4xl">
                                        {fullName}
                                    </h1>
                                    <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-white">
                                        {profile.isPublic
                                            ? "Perfil público"
                                            : "Perfil privado"}
                                    </span>
                                </div>
                                {profile.position && (
                                    <p className="max-w-xl text-base text-white/90">
                                        {profile.position}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="shrink-0">
                            <button
                                type="button"
                                onClick={() => {
                                    setError(null);
                                    setSkillsError(null);
                                    setSkills(profile.skills ?? []);
                                    setSavedNotice(false);
                                    setIsEditing(true);
                                }}
                                className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-ink transition-opacity hover:opacity-90"
                            >
                                Editar perfil
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-wrap px-4 py-8 md:py-10">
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

                    <div className="min-w-0" />
                </div>
            </div>
        </div>
    );
}
