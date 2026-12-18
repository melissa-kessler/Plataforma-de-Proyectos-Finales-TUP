jest.mock("@/lib/api/server-client", () => ({
  apiFetch: jest.fn(),
  ApiError: class ApiError extends Error {
    constructor(
      public readonly status: number,
      message: string,
    ) {
      super(message);
    }
  },
}));

import { ROUTES } from "@/constants";
import { ApiError, apiFetch } from "@/lib/api/server-client";
import {
  getMyProfile,
  getPublicProfileById,
  getPublicProfiles,
  getPublicStudentProfiles,
  toStudentSummary,
} from "./api";
import type { PaginatedProfiles, PublicProfile } from "./types";

const mockedApiFetch = apiFetch as jest.Mock;

const paginatedProfiles: PaginatedProfiles = {
  data: [],
  meta: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },
};

const profile: PublicProfile = {
  userId: "student-1",
  firstName: "Ana",
  lastName: "Pérez",
  roles: ["student"],
  position: "Desarrolladora",
  avatarUrl: null,
  publicEmail: null,
  bio: null,
  githubUrl: null,
  linkedinUrl: null,
  websiteUrl: null,
  skills: [],
  updatedAt: "2026-01-01T00:00:00.000Z",
};

afterEach(() => jest.clearAllMocks());

describe("getPublicProfiles", () => {
  it("incluye parámetros disponibles y limpia el texto de búsqueda", async () => {
    mockedApiFetch.mockResolvedValue(paginatedProfiles);

    await expect(
      getPublicProfiles({
        page: 2,
        limit: 5,
        search: "  Ana Pérez  ",
        role: "professor",
      }),
    ).resolves.toBe(paginatedProfiles);

    expect(mockedApiFetch).toHaveBeenCalledWith(
      "/api/profiles?page=2&limit=5&search=Ana+P%C3%A9rez&role=professor",
      { auth: false },
    );
  });

  it("consulta sin query cuando no hay parámetros válidos", async () => {
    mockedApiFetch.mockResolvedValue(paginatedProfiles);

    await getPublicProfiles({ search: "   " });

    expect(mockedApiFetch).toHaveBeenCalledWith("/api/profiles", {
      auth: false,
    });
  });

  it("fuerza el rol de estudiante y conserva los demás filtros", async () => {
    mockedApiFetch.mockResolvedValue(paginatedProfiles);

    await getPublicStudentProfiles({
      page: 3,
      search: "  perfil ",
    });

    expect(mockedApiFetch).toHaveBeenCalledWith(
      "/api/profiles?page=3&search=perfil&role=student",
      { auth: false },
    );
  });
});

describe("toStudentSummary", () => {
  it("transforma el perfil en el resumen de estudiante esperado", () => {
    expect(toStudentSummary(profile)).toEqual({
      id: "student-1",
      name: "Ana Pérez",
      firstName: "Ana",
      lastName: "Pérez",
      position: "Desarrolladora",
      href: ROUTES.student("student-1"),
    });
  });
});

describe("getPublicProfileById", () => {
  it.each([400, 404])("devuelve null si el perfil no está disponible (%i)", async (status) => {
    mockedApiFetch.mockRejectedValue(new ApiError(status, "No encontrado"));

    await expect(getPublicProfileById("student-1")).resolves.toBeNull();
    expect(mockedApiFetch).toHaveBeenCalledWith("/api/profiles/student-1", {
      auth: false,
    });
  });

  it("propaga errores que no indican un perfil inexistente", async () => {
    const error = new ApiError(500, "Error inesperado");
    mockedApiFetch.mockRejectedValue(error);

    await expect(getPublicProfileById("student-1")).rejects.toBe(error);
  });
});

describe("getMyProfile", () => {
  it("obtiene el perfil propio con autenticación", async () => {
    const myProfile = { ...profile, isPublic: false };
    mockedApiFetch.mockResolvedValue(myProfile);

    await expect(getMyProfile()).resolves.toBe(myProfile);
    expect(mockedApiFetch).toHaveBeenCalledWith("/api/profiles/me", {
      auth: true,
    });
  });
});
