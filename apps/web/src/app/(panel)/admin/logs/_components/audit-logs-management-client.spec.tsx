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
              method: "PATCH",
              path: "/api/users/:id",
              statusCode: 500,
              durationMs: 42,
              error: "Internal Server Error",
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
    expect(screen.getByText("Internal Server Error")).toBeInTheDocument();
    expect(screen.getByText("Mostrando 1 de 11 eventos")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Siguiente ›" }));

    expect(push).toHaveBeenCalledWith("/admin/logs?page=2", {
      scroll: false,
    });
  });
});
