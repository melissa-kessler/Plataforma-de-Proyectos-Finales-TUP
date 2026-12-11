import { accessCookieOptions, refreshCookieOptions, rememberCookieOptions } from "./cookies";

describe("cookie options", () => {
  it("configura el access token con duración proporcionada", () => {
    expect(accessCookieOptions(600)).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/", maxAge: 600 });
  });

  it("usa duración por defecto para access token inválido", () => {
    expect(accessCookieOptions(0).maxAge).toBe(60 * 15);
  });

  it("solo persiste refresh cuando se marca recordar", () => {
    expect(refreshCookieOptions(true).maxAge).toBe(60 * 60 * 24 * 7);
    expect(refreshCookieOptions(false)).not.toHaveProperty("maxAge");
  });

  it("configura la cookie de recordar", () => {
    expect(rememberCookieOptions().maxAge).toBe(60 * 60 * 24 * 7);
  });
});
