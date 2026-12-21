import { ROUTES } from "@/constants";
import {
  buildAdminProjectsUrl,
  parseOrder,
  parseStatus,
  parseVisibility,
} from "./admin-url";

describe("admin-url parsers", () => {
  it.each([
    ["pending", "pending"],
    ["observed", "observed"],
    ["approved", "approved"],
    ["rejected", "rejected"],
  ] as const)("acepta el estado %s", (raw, expected) => {
    expect(parseStatus(raw)).toBe(expected);
  });

  it.each(["", "unknown", "APPROVED", null, undefined])(
    "rechaza estados inválidos (%s)",
    (raw) => {
      expect(parseStatus(raw)).toBeUndefined();
    },
  );

  it.each(["public", "private"] as const)(
    "acepta la visibilidad %s",
    (raw) => {
      expect(parseVisibility(raw)).toBe(raw);
    },
  );

  it.each(["", "unlisted", null, undefined])(
    "rechaza visibilidades inválidas (%s)",
    (raw) => {
      expect(parseVisibility(raw)).toBeUndefined();
    },
  );

  it.each(["asc", "desc"] as const)("acepta el orden %s", (raw) => {
    expect(parseOrder(raw)).toBe(raw);
  });

  it.each(["", "random", null, undefined])(
    "rechaza órdenes inválidos (%s)",
    (raw) => {
      expect(parseOrder(raw)).toBeUndefined();
    },
  );
});

describe("buildAdminProjectsUrl", () => {
  it("devuelve la ruta base cuando no hay filtros", () => {
    expect(buildAdminProjectsUrl({})).toBe(ROUTES.adminProjects);
  });

  it("conserva los filtros, codifica la búsqueda y omite la primera página", () => {
    expect(
      buildAdminProjectsUrl({
        search: "turnos médicos",
        status: "approved",
        visibility: "public",
        order: "asc",
        page: 1,
      }),
    ).toBe(
      `${ROUTES.adminProjects}?search=turnos+m%C3%A9dicos&status=approved&visibility=public&order=asc`,
    );
  });

  it("incluye la página solo cuando es mayor que uno", () => {
    expect(buildAdminProjectsUrl({ page: 3 })).toBe(
      `${ROUTES.adminProjects}?page=3`,
    );
    expect(buildAdminProjectsUrl({ page: 0 })).toBe(ROUTES.adminProjects);
  });
});
