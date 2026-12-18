import { groupByLetter, letterOf, normalize, OTHER_LETTER } from "./alphabet";
import type { StudentSummary } from "@/components/features/students/types";

const student = (
  id: string,
  firstName: string,
  lastName: string,
): StudentSummary => ({
  id,
  firstName,
  lastName,
  name: `${firstName} ${lastName}`.trim(),
  href: `/estudiantes/${id}`,
});

describe("normalize", () => {
  it("quita tildes, ignora mayúsculas y recorta espacios", () => {
    expect(normalize("  ÁRBOL  ")).toBe("arbol");
  });
});

describe("letterOf", () => {
  it("usa la inicial normalizada del apellido", () => {
    expect(letterOf(student("1", "Ana", "Écheverría"))).toBe("E");
  });

  it("usa el nombre si el apellido está vacío y agrupa caracteres no alfabéticos", () => {
    expect(letterOf(student("1", "Ximena", ""))).toBe("X");
    expect(letterOf(student("2", "Ana", "2do"))).toBe(OTHER_LETTER);
  });
});

describe("groupByLetter", () => {
  it("ordena por apellido y nombre, agrupa tildes con su letra y deja otros al final", () => {
    const students = [
      student("1", "Zoe", "Zulu"),
      student("2", "Beto", "Álvarez"),
      student("3", "Ana", "Alvarez"),
      student("4", "Carla", "2do"),
      student("5", "Alba", "Alvarez"),
    ];

    const result = groupByLetter(students);

    expect(result.map(({ letter }) => letter)).toEqual(["A", "Z", OTHER_LETTER]);
    expect(result[0].students.map(({ firstName }) => firstName)).toEqual([
      "Alba",
      "Ana",
      "Beto",
    ]);
    expect(result[1].students.map(({ firstName }) => firstName)).toEqual([
      "Zoe",
    ]);
    expect(result[2].students.map(({ firstName }) => firstName)).toEqual([
      "Carla",
    ]);
    expect(students.map(({ id }) => id)).toEqual(["1", "2", "3", "4", "5"]);
  });
});
