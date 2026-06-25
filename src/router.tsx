import {
  Outlet,
  createRoute,
  createRootRoute,
  createRouter,
  stripSearchParams,
} from "@tanstack/react-router";
import { App } from "./App";
import { capitalsGraph } from "./domain/seedGraph";

export type TripSearch = {
  origem?: string;
  destino?: string;
  combustivel: number;
  autonomia: number;
};

const capitalNames = new Set(capitalsGraph.getNames());

function positiveNumber(value: unknown, fallback: number): number {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

const rootRoute = createRootRoute({
  component: Outlet,
});

export function validateTripSearch(
  search: Record<string, unknown>,
): TripSearch {
  return {
    origem:
      typeof search.origem === "string" && capitalNames.has(search.origem)
        ? search.origem
        : undefined,
    destino:
      typeof search.destino === "string" && capitalNames.has(search.destino)
        ? search.destino
        : undefined,
    combustivel: positiveNumber(search.combustivel, 6.19),
    autonomia: positiveNumber(search.autonomia, 12),
  };
}

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: validateTripSearch,
  search: {
    middlewares: [
      stripSearchParams({
        combustivel: 6.19,
        autonomia: 12,
      }),
    ],
  },
  component: App,
});

export const routeTree = rootRoute.addChildren([Route]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
