jest.mock("@/lib/auth/session", () => ({ getAccessToken: jest.fn() }));

import { getAccessToken } from "@/lib/auth/session";
import { apiFetch, ApiError } from "./server-client";

const mockedGetAccessToken = getAccessToken as jest.MockedFunction<typeof getAccessToken>;

describe("apiFetch", () => {
  afterEach(() => jest.restoreAllMocks());

  it("añade autorización y serializa el body", async () => {
    mockedGetAccessToken.mockResolvedValue("token123");
    global.fetch = jest.fn().mockResolvedValue({ status: 200, ok: true, headers: new Headers({ "Content-Type": "application/json" }), json: async () => ({ ok: true }) }) as jest.Mock;

    await expect(apiFetch("/test", { method: "POST", body: { name: "Ana" } })).resolves.toEqual({ ok: true });
    const [url, options] = (fetch as jest.Mock).mock.calls[0];
    expect(url).toContain("/test");
    expect(options.headers.get("Authorization")).toBe("Bearer token123");
    expect(options.headers.get("Content-Type")).toBe("application/json");
  });

  it("convierte errores JSON en ApiError", async () => {
    mockedGetAccessToken.mockResolvedValue(null);
    global.fetch = jest.fn().mockResolvedValue({ status: 409, ok: false, headers: new Headers({ "Content-Type": "application/json" }), json: async () => ({ message: ["Correo duplicado"] }) }) as jest.Mock;

    await expect(apiFetch("/test")).rejects.toEqual(expect.objectContaining({ status: 409, message: "Correo duplicado" }));
  });

  it("maneja respuestas 204", async () => {
    mockedGetAccessToken.mockResolvedValue(null);
    global.fetch = jest.fn().mockResolvedValue({ status: 204, ok: true, headers: new Headers({ "Content-Type": "application/json" }), json: async () => ({}) }) as jest.Mock;
    await expect(apiFetch("/test")).resolves.toBeUndefined();
  });

  it("convierte errores de conexión en 503", async () => {
    mockedGetAccessToken.mockResolvedValue(null);
    global.fetch = jest.fn().mockRejectedValue(new Error("offline")) as jest.Mock;
    await expect(apiFetch("/test")).rejects.toBeInstanceOf(ApiError);
  });
});
