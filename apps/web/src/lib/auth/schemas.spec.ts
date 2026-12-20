import { forgotPasswordSchema, getSafeRedirect, resetPasswordSchema, signInSchema, signUpSchema } from "./schemas";

describe("auth schemas", () => {
  it("valida inicio de sesión y aplica remember por defecto", () => {
    expect(signInSchema.parse({ email: "  Ana@Mail.com  ", password: "secret" })).toEqual({ email: "Ana@Mail.com", password: "secret", remember: false });
  });

  it("rechaza datos inválidos de registro", () => {
    expect(signUpSchema.safeParse({ firstName: "A", lastName: "", email: "correo", password: "123" }).success).toBe(false);
  });

  it("normaliza el correo de recuperación", () => {
    expect(forgotPasswordSchema.parse({ email: "  ANA@MAIL.COM " }).email).toBe("ana@mail.com");
  });

  it("exige contraseñas iguales al restablecer", () => {
    const result = resetPasswordSchema.safeParse({ token: "t", password: "12345678", confirmPassword: "87654321" });
    expect(result.success).toBe(false);
  });
});

describe("getSafeRedirect", () => {
  it("acepta rutas relativas absolutas", () => {
    expect(getSafeRedirect("/mis-proyectos")).toBe("/mis-proyectos");
  });

  it("rechaza URLs externas y rutas inválidas", () => {
    expect(getSafeRedirect("https://evil.test")).toBe("/dashboard");
    expect(getSafeRedirect("//evil.test", "/login")).toBe("/login");
  });
});
