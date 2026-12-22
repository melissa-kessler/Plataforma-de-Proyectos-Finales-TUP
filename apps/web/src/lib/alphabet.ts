import type { StudentGroup, StudentSummary } from "@/components/features/students/types";

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
/** Grupo para apellidos que no empiezan con una letra A–Z (números, símbolos). */
export const OTHER_LETTER = "#";

/** Quita tildes y pasa a minúsculas, para ordenar y buscar sin distinguir "á" de "a". */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

/** Letra del grupo (A–Z sin tilde) según el APELLIDO; "#" si no es una letra del alfabeto. */
export function letterOf(student: StudentSummary): string {
  const first = normalize(student.lastName || student.firstName).charAt(0).toUpperCase();
  return ALPHABET.includes(first) ? first : OTHER_LETTER;
}

/** Ordena alfabéticamente por apellido y nombre (en español) y agrupa por letra. */
export function groupByLetter(students: StudentSummary[]): StudentGroup[] {
  const sorted = [...students].sort(
    (a, b) =>
      a.lastName.localeCompare(b.lastName, "es", { sensitivity: "base" }) ||
      a.firstName.localeCompare(b.firstName, "es", { sensitivity: "base" }),
  );

  const groups = new Map<string, StudentSummary[]>();
  for (const s of sorted) {
    const letter = letterOf(s);
    groups.set(letter, [...(groups.get(letter) ?? []), s]);
  }

  return [...groups.entries()]
    .sort(([a], [b]) => (a === OTHER_LETTER ? 1 : b === OTHER_LETTER ? -1 : a.localeCompare(b)))
    .map(([letter, list]) => ({ letter, students: list }));
}