import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TagInput } from "./TagInput";

describe("TagInput", () => {
  it("agrega una etiqueta con Enter y evita duplicados", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const { rerender } = render(<TagInput value={["React"]} onChange={onChange} />);

    const input = screen.getByRole("textbox");
    await user.type(input, "react{enter}");
    expect(onChange).not.toHaveBeenCalled();

    await user.clear(input);
    await user.type(input, "Node.js{enter}");
    expect(onChange).toHaveBeenCalledWith(["React", "Node.js"]);
  });

  it("quita la última etiqueta con Backspace", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<TagInput value={["React", "Node"]} onChange={onChange} />);

    await user.type(screen.getByRole("textbox"), "{backspace}");
    expect(onChange).toHaveBeenCalledWith(["React"]);
  });

  it("remueve una etiqueta desde su botón", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<TagInput value={["React", "Node"]} onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: /quitar react/i }));
    expect(onChange).toHaveBeenCalledWith(["Node"]);
  });
});
