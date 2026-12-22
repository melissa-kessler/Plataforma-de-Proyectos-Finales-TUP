import { getInitials } from "./initials";

describe("getInitials", () => {
  it("obtiene iniciales de nombre y apellido", () => {
    expect(getInitials("Ana María Pérez")).toBe("AM");
  });

  it("usa una sola inicial para nombres cortos", () => {
    expect(getInitials("Ana")).toBe("A");
  });

  it("maneja espacios y nombres vacíos", () => {
    expect(getInitials("  Ana   María  ")).toBe("AM");
    expect(getInitials("   ")).toBe("?");
  });
});
