import { RouterProvider, createMemoryHistory, createRouter } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { routeTree } from "./router";

describe("trip application", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("derives a complete route directly from URL search state", async () => {
    const history = createMemoryHistory({
      initialEntries: [
        "/?origem=Curitiba&destino=São%20Paulo&combustivel=6&autonomia=12",
      ],
    });
    const testRouter = createRouter({ routeTree, history });

    await testRouter.load();
    render(<RouterProvider router={testRouter} />);

    expect(
      await screen.findByText("Melhor rota encontrada"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Curitiba").length).toBeGreaterThan(0);
    expect(screen.getAllByText("São Paulo").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Origem").length).toBeGreaterThan(1);
    expect(screen.getAllByText("Destino").length).toBeGreaterThan(1);
    expect(
      screen.getByRole("heading", {
        name: "Sua rota mais econômica, sem desvios.",
      }),
    ).toBeInTheDocument();
  });

  it("shows the unreachable state when the URL targets Macapá", async () => {
    const history = createMemoryHistory({
      initialEntries: ["/?origem=São%20Paulo&destino=Macapá"],
    });
    const testRouter = createRouter({ routeTree, history });

    await testRouter.load();
    render(<RouterProvider router={testRouter} />);

    expect(
      await screen.findByText("Não há uma rota disponível"),
    ).toBeInTheDocument();
  });
});
