jest.mock("next/navigation", () => ({ redirect: jest.fn() }));
jest.mock("@/lib/api/server-client", () => ({ apiFetch: jest.fn(), ApiError: class ApiError extends Error { status: number; constructor(status: number, message: string) { super(message); this.status = status; } } }));
jest.mock("@/lib/auth/session", () => ({ createSession: jest.fn(), deleteSession: jest.fn(), getRefreshToken: jest.fn() }));

import { redirect } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api/server-client";
import { createSession } from "@/lib/auth/session";
import { signInAction, signUpAction, forgotPasswordAction, resetPasswordAction } from "./auth";

const mockedApiFetch = apiFetch as jest.Mock;
const mockedRedirect = redirect as jest.Mock;
const mockedCreateSession = createSession as jest.Mock;

describe("auth actions", () => {
  afterEach(() => jest.clearAllMocks());

  it("rechaza un login inválido sin llamar API", async () => {
    await expect(signInAction({ email: "correo", password: "", remember: false })).resolves.toMatchObject({ error: expect.any(String) });
    expect(apiFetch).not.toHaveBeenCalled();
  });

  it("crea sesión y redirige después de login válido", async () => {
    mockedApiFetch.mockResolvedValue({ accessToken: "a", refreshToken: "r", expiresIn: 900 });
    await signInAction({ email: "ana@mail.com", password: "secreto12", remember: true }, "/mis-proyectos");

    expect(mockedCreateSession).toHaveBeenCalledWith({ accessToken: "a", refreshToken: "r", expiresIn: 900, remember: true });
    expect(mockedRedirect).toHaveBeenCalledWith("/mis-proyectos");
  });

  it("devuelve ok al registrar", async () => {
    mockedApiFetch.mockResolvedValue({ id: 1 });
    await expect(signUpAction({ firstName: "Ana", lastName: "Pérez", email: "ana@mail.com", password: "secreto12" })).resolves.toEqual({ ok: true });
  });

  it("traduce conflicto de correo", async () => {
    mockedApiFetch.mockRejectedValue(new ApiError(409, "Conflict"));
    await expect(signUpAction({ firstName: "Ana", lastName: "Pérez", email: "ana@mail.com", password: "secreto12" })).resolves.toMatchObject({ error: expect.stringContaining("Ya existe") });
  });

  it("procesa recuperación y restablecimiento", async () => {
    mockedApiFetch.mockResolvedValue(undefined);
    await expect(forgotPasswordAction({ email: "ANA@MAIL.COM" })).resolves.toEqual({ ok: true });
    await expect(resetPasswordAction({ token: "t", password: "secreto12", confirmPassword: "secreto12" })).resolves.toEqual({ ok: true });
  });
});
