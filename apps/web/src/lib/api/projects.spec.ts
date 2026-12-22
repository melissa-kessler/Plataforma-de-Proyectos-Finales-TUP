import {
  getLatestPublicProjects,
  getPublicCatalog,
  getPublicCatalogFilterOptions,
  getPublicProject,
  mapProjectDetail,
  mapPublicCardToProjectSummary,
} from "./projects";
import { ROUTES } from "@/constants";

const card = {
  id: 12,
  title: "Proyecto TUP",
  description: "Una descripción suficientemente larga para verificar el resumen generado por la función de transformación.",
  year: 2026,
  category: { id: 1, name: "Web" },
  technologies: [{ id: 1, name: "React" }, { id: 2, name: "Node.js" }],
  coverUrl: "/cover.png",
};

const originalFetch = Object.getOwnPropertyDescriptor(globalThis, "fetch");

const mockFetch = (...responses: unknown[]) => {
  const fetchMock = jest.fn();
  responses.forEach((response) => fetchMock.mockResolvedValueOnce(response));
  global.fetch = fetchMock as jest.Mock;
  return fetchMock;
};

afterEach(() => {
  jest.restoreAllMocks();
  if (originalFetch) {
    Object.defineProperty(globalThis, "fetch", originalFetch);
  } else {
    Reflect.deleteProperty(globalThis, "fetch");
  }
});

describe("mapPublicCardToProjectSummary", () => {
  it("mapea el proyecto público a su resumen", () => {
    const result = mapPublicCardToProjectSummary(card);
    expect(result).toMatchObject({ id: 12, title: "Proyecto TUP", techs: ["React", "Node.js"], author: "Autor", year: 2026, coverUrl: "/cover.png", href: "/proyectos/12" });
  });

  it("genera el resumen truncado", () => {
    const result = mapPublicCardToProjectSummary({ ...card, description: "a".repeat(170) });
    expect(result.summary.length).toBeLessThanOrEqual(163);
    expect(result.summary.endsWith("...")).toBe(true);
  });
});

describe("catalog API", () => {
  it("consulta el catálogo con filtros y transforma la respuesta", async () => {
    mockFetch({
      ok: true,
      json: async () => ({
        data: [card],
        meta: {
          total: 1,
          page: 2,
          limit: 9,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: true,
        },
      }),
    });

    const result = await getPublicCatalog({ search: " react ", years: [2026], categoryIds: [1], technologyIds: [2], page: 2, limit: 9 });
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("search=react"), expect.objectContaining({ cache: "no-store" }));
    expect(result.data).toHaveLength(1);
  });

  it("lanza error cuando falla el catálogo", async () => {
    mockFetch({ ok: false, status: 500 });
    await expect(getPublicCatalog({})).rejects.toThrow("Error al obtener el catálogo (500)");
  });

  it("obtiene opciones de filtros y convierte sus ids a números", async () => {
    mockFetch(
      { ok: true, json: async () => ["2026", 2025] },
      { ok: true, json: async () => [{ id: "1", name: "Web" }] },
      { ok: true, json: async () => [{ id: "2", name: "React" }] },
    );

    await expect(getPublicCatalogFilterOptions()).resolves.toEqual({
      years: [2026, 2025],
      categories: [{ id: 1, name: "Web" }],
      technologies: [{ id: 2, name: "React" }],
    });
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/projects/catalog/years"),
      { next: { revalidate: 300 } },
    );
  });

  it("usa listas vacías para las opciones de filtros que fallan", async () => {
    mockFetch(
      { ok: false },
      { ok: true, json: async () => [{ id: 1, name: "Web" }] },
      { ok: false },
    );

    await expect(getPublicCatalogFilterOptions()).resolves.toEqual({
      years: [],
      categories: [{ id: 1, name: "Web" }],
      technologies: [],
    });
  });

  it("obtiene los proyectos recientes", async () => {
    mockFetch({ ok: true, json: async () => [card] });
    await expect(getLatestPublicProjects()).resolves.toHaveLength(1);
  });

  it("lanza error cuando falla la carga de proyectos recientes", async () => {
    mockFetch({ ok: false, status: 503 });

    await expect(getLatestPublicProjects()).rejects.toThrow(
      "Error al obtener los últimos proyectos (503)",
    );
  });
});

describe("mapProjectDetail", () => {
  it("mapea imágenes, integrantes públicos y revisor", () => {
    const result = mapProjectDetail({
      ...card,
      demoUrl: "https://demo.test",
      repositoryUrl: "https://repo.test",
      media: [],
      members: [
        {
          userId: "user-1",
          firstName: "Ana",
          lastName: "Pérez",
          profileIsPublic: true,
        },
        {
          userId: "user-2",
          firstName: "Luis",
          lastName: "Gómez",
          profileIsPublic: false,
        },
      ],
      reviewer: { firstName: " María", lastName: "López " },
    });

    expect(result).toEqual({
      id: 12,
      title: "Proyecto TUP",
      description: card.description,
      year: 2026,
      category: "Web",
      techs: ["React", "Node.js"],
      images: [{ src: "/cover.png", alt: "Imagen 1 de Proyecto TUP" }],
      demoUrl: "https://demo.test",
      repoUrl: "https://repo.test",
      team: [
        { name: "Ana Pérez", profileHref: ROUTES.student("user-1") },
        { name: "Luis Gómez", profileHref: undefined },
      ],
      tutor: "María López",
    });
  });

  it("devuelve valores vacíos para imágenes, equipo y revisor ausentes", () => {
    const result = mapProjectDetail({
      ...card,
      coverUrl: null,
      demoUrl: null,
      repositoryUrl: null,
      media: [],
    });

    expect(result.images).toEqual([]);
    expect(result.team).toEqual([]);
    expect(result.tutor).toBeNull();
  });
});

describe("getPublicProject", () => {
  it.each(["", "abc", "-1", "1.5"])(
    "no consulta ids inválidos (%s)",
    async (id) => {
      const fetchMock = mockFetch();

      await expect(getPublicProject(id)).resolves.toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("obtiene y transforma el detalle del proyecto", async () => {
    const payload = {
      ...card,
      demoUrl: "https://demo.test",
      repositoryUrl: "https://repo.test",
      media: [{ url: "/gallery.png" }],
      members: [
        {
          userId: "user-1",
          firstName: "Ana",
          lastName: "Pérez",
          profileIsPublic: true,
        },
      ],
      reviewer: { firstName: "María", lastName: "López" },
    };
    const fetchMock = mockFetch({
      ok: true,
      status: 200,
      json: async () => payload,
    });

    await expect(getPublicProject("12")).resolves.toEqual({
      id: 12,
      title: "Proyecto TUP",
      description: card.description,
      year: 2026,
      category: "Web",
      techs: ["React", "Node.js"],
      images: [{ src: "/gallery.png", alt: "Imagen 1 de Proyecto TUP" }],
      demoUrl: "https://demo.test",
      repoUrl: "https://repo.test",
      team: [
        { name: "Ana Pérez", profileHref: ROUTES.student("user-1") },
      ],
      tutor: "María López",
    });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/projects/catalog/12"),
      { cache: "no-store" },
    );
  });

  it.each([400, 404])("devuelve null si el proyecto no está disponible (%i)", async (status) => {
    mockFetch({ ok: false, status });

    await expect(getPublicProject("12")).resolves.toBeNull();
  });

  it("lanza error ante fallos inesperados de la API", async () => {
    mockFetch({ ok: false, status: 500 });

    await expect(getPublicProject("12")).rejects.toThrow(
      "Error al obtener el proyecto (500)",
    );
  });
});
