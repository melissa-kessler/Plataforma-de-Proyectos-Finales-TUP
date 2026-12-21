jest.mock("@/lib/api/server-client", () => ({
  apiFetch: jest.fn(),
}));

import { apiFetch } from "@/lib/api/server-client";
import { getAdminProjects } from "./admin-api";
import type { PaginatedAdminProjects } from "./admin-types";

const mockedApiFetch = apiFetch as jest.Mock;

const projects: PaginatedAdminProjects = {
  data: [
    {
      id: 1,
      title: "Sistema de turnos",
      year: 2026,
      isPublic: true,
      status: "approved",
      creator: { id: "user-1", firstName: "Ana", lastName: "Pérez" },
    },
  ],
  meta: {
    total: 1,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  },
};

afterEach(() => jest.clearAllMocks());

describe("getAdminProjects", () => {
  it("consulta sin query cuando no se pasan filtros", async () => {
    mockedApiFetch.mockResolvedValue(projects);

    await expect(getAdminProjects()).resolves.toBe(projects);

    expect(mockedApiFetch).toHaveBeenCalledWith("/api/projects/admin", {
      auth: true,
    });
  });

  it("envía filtros válidos, limpia la búsqueda y mantiene la autenticación", async () => {
    mockedApiFetch.mockResolvedValue(projects);

    await expect(
      getAdminProjects({
        page: 2,
        limit: 5,
        search: "  turnos médicos  ",
        status: "approved",
        visibility: "public",
        order: "desc",
      }),
    ).resolves.toBe(projects);

    expect(mockedApiFetch).toHaveBeenCalledWith(
      "/api/projects/admin?page=2&limit=5&search=turnos+m%C3%A9dicos&status=approved&visibility=public&order=desc",
      { auth: true },
    );
  });

  it("omite parámetros ausentes y búsquedas vacías", async () => {
    mockedApiFetch.mockResolvedValue(projects);

    await getAdminProjects({ page: 0, limit: 0, search: "   " });

    expect(mockedApiFetch).toHaveBeenCalledWith("/api/projects/admin", {
      auth: true,
    });
  });

  it("propaga errores de la API", async () => {
    const error = new Error("Error de servidor");
    mockedApiFetch.mockRejectedValue(error);

    await expect(getAdminProjects()).rejects.toBe(error);
  });
});
