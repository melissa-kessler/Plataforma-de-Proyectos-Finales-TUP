import { fireEvent, render, screen } from "@testing-library/react";
import { useRouter } from "next/navigation";
import { AuditLogsManagementClient } from "./audit-logs-management-client";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

const mockedUseRouter = jest.mocked(useRouter);

describe("AuditLogsManagementClient", () => {
  it("shows audit events and navigates between server-paginated pages", () => {
    const push = jest.fn();
    mockedUseRouter.mockReturnValue({ push } as never);

    render(
      <AuditLogsManagementClient
        result={{
          data: [
            {
              id: "event-1",
              actorId: "actor-1",
              actorEmail: "admin@example.com",
              action: "project.updated",
              entityType: "project",
              entityId: "42",
              changes: {
                fields: ["title"],
                status: { from: "draft", to: "draft" },
              },
              method: null,
              path: null,
              statusCode: null,
              durationMs: null,
              error: null,
              createdAt: "2026-12-28T20:00:00.000Z",
            },
          ],
          meta: {
            total: 11,
            page: 1,
            limit: 10,
            totalPages: 2,
            hasNextPage: true,
            hasPreviousPage: false,
          },
        }}
      />,
    );

    expect(screen.getByRole("table", { name: "Logs de auditoría" })).toHaveTextContent(
      "admin@example.com",
    );
    expect(screen.getByText("Proyecto actualizado")).toBeInTheDocument();
    expect(screen.getByText("Proyecto #42")).toBeInTheDocument();
    expect(screen.getByText("Ver detalle")).toBeInTheDocument();
    expect(screen.getByText("Mostrando 1 de 11 eventos")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Siguiente ›" }));

    expect(push).toHaveBeenCalledWith("/admin/logs?page=2", {
      scroll: false,
    });
  });
});
