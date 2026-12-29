import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { DashboardSidebarClient } from "./dashboard-sidebar-client";

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
}));

const mockedUsePathname = jest.mocked(usePathname);

describe("DashboardSidebarClient audit logs navigation", () => {
  beforeEach(() => {
    mockedUsePathname.mockReturnValue("/dashboard");
  });

  it("shows the logs link only to administrators", () => {
    const { rerender } = render(
      <DashboardSidebarClient roles={["admin"]} />,
    );

    expect(screen.getByRole("link", { name: "Logs" })).toHaveAttribute(
      "href",
      "/admin/logs",
    );

    rerender(<DashboardSidebarClient roles={["student"]} />);

    expect(screen.queryByRole("link", { name: "Logs" })).not.toBeInTheDocument();
  });
});
