import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginForm } from "./LoginForm";

describe("LoginForm", () => {
  it("envía email, contraseña y remember", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    render(<LoginForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/correo electrónico/i), "ana@mail.com");
    await user.type(screen.getByLabelText(/contraseña/i), "secreto123");
    await user.click(screen.getByLabelText(/recordarme/i));
    await user.click(screen.getByRole("button", { name: /ingresar/i }));

    expect(onSubmit).toHaveBeenCalledWith({ email: "ana@mail.com", password: "secreto123", remember: true });
  });

  it("muestra el estado ocupado mientras se procesa", () => {
    render(<LoginForm onSubmit={jest.fn()} loading />);
    expect(screen.getByRole("button", { name: /ingresando/i })).toBeDisabled();
  });
});
