import { mapPublicCardToProjectSummary, getPublicCatalog, getLatestPublicProjects } from "./projects";

const card = {
  id: 12,
  title: "Proyecto TUP",
  description: "Una descripción suficientemente larga para verificar el resumen generado por la función de transformación.",
  year: 2026,
  category: { id: 1, name: "Web" },
  technologies: [{ id: 1, name: "React" }, { id: 2, name: "Node.js" }],
  coverUrl: "/cover.png",
};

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
  afterEach(() => jest.restoreAllMocks());

  it("consulta el catálogo con filtros y transforma la respuesta", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ data: [card], meta: { total: 1, page: 2, limit: 9, totalPages: 1, hasNextPage: false, hasPreviousPage: true } }) }) as jest.Mock;

    const result = await getPublicCatalog({ search: " react ", years: [2026], categoryIds: [1], technologyIds: [2], page: 2, limit: 9 });
    expect(fetch).toHaveBeenCalledWith(expect.stringContaining("search=react"), expect.objectContaining({ cache: "no-store" }));
    expect(result.data).toHaveLength(1);
  });

  it("lanza error cuando falla el catálogo", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 }) as jest.Mock;
    await expect(getPublicCatalog({})).rejects.toThrow("Error al obtener el catálogo (500)");
  });

  it("obtiene los proyectos recientes", async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [card] }) as jest.Mock;
    await expect(getLatestPublicProjects()).resolves.toHaveLength(1);
  });
});
