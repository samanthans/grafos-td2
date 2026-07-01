import { CarFront, Info } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Route, type TripSearch } from "./router";
import { findCheapestRoute } from "./domain/findCheapestRoute";
import { capitalsGraph } from "./domain/seedGraph";
import type { RecentSearch, TripParameters } from "./domain/types";
import { GraphInspector } from "./components/GraphInspector";
import {
  TripControls,
  type TripSelection,
} from "./components/TripControls";
import { RouteResult } from "./components/RouteResult";
import {
  loadRecentSearches,
  saveRecentSearch,
} from "./utils/recentSearches";

const capitals = capitalsGraph
  .getNames()
  .sort((first, second) => first.localeCompare(second, "pt-BR"));

export function App() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>(
    loadRecentSearches,
  );

  const selection: TripSelection = {
    origin: search.origem,
    destination: search.destino,
    fuelPrice: search.combustivel,
    efficiency: search.autonomia,
  };

  const trip = useMemo<TripParameters | undefined>(() => {
    if (!search.origem || !search.destino) return undefined;

    return {
      origin: search.origem,
      destination: search.destino,
      fuelPricePerLiter: search.combustivel,
      efficiencyKmPerLiter: search.autonomia,
    };
  }, [search]);

  const result = useMemo(
    () => (trip ? findCheapestRoute(capitalsGraph, trip) : undefined),
    [trip],
  );

  useEffect(() => {
    if (!trip || result?.status !== "success") return;

    const timeout = window.setTimeout(() => {
      setRecentSearches(
        saveRecentSearch({
          ...trip,
          totalCost: result.route.totalCost,
          searchedAt: Date.now(),
        }),
      );
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [result, trip]);

  const updateSearch = (updates: Partial<TripSelection>) => {
    void navigate({
      replace: true,
      search: (previous) => ({
        ...previous,
        ...toSearchUpdates(updates),
      }),
    });
  };

  const applyTrip = (next: TripSelection) => {
    void navigate({
      replace: true,
      search: {
        origem: next.origin,
        destino: next.destination,
        combustivel: next.fuelPrice,
        autonomia: next.efficiency,
      },
    });
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="Caminho Mais Barato">
          <span className="brand-mark">
            <CarFront size={23} aria-hidden="true" />
          </span>
          <span>
            <strong>Caminho</strong>
            <small>mais barato</small>
          </span>
        </a>

        <span className="header-note">
          <Info size={15} aria-hidden="true" />
          Grafo não direcionado • 27 capitais
        </span>
      </header>

      <main>
        <section className="page-intro">
          <div>
            <span className="eyebrow">Teoria de Grafos · TD 02</span>
            <h1>
              Sua rota mais econômica, <span>sem desvios.</span>
            </h1>
          </div>
          <p>
            Compare combustível e pedágios para encontrar o caminho de menor
            custo entre capitais brasileiras.
          </p>
        </section>

        <div className="workspace">
          <TripControls
            selection={selection}
            capitals={capitals}
            recentSearches={recentSearches}
            onChange={updateSearch}
            onApplyTrip={applyTrip}
          />
          <RouteResult
            result={result}
            hasOrigin={Boolean(search.origem)}
            hasDestination={Boolean(search.destino)}
          />
        </div>

        <aside className="formula-note">
          <Info size={16} aria-hidden="true" />
          <p>
            <strong>Como calculamos:</strong> combustível = distância ÷
            autonomia × preço por litro. O pedágio é cobrado ao entrar em cada
            capital intermediária, excluindo a origem e o destino.
          </p>
        </aside>

        <GraphInspector vertices={capitalsGraph.show()} />
      </main>

      <footer>
        <span>Feito para demonstrar Dijkstra com Min-Heap.</span>
        <span>
          UNESC · Teoria de Grafos ·{" "}
          <a
            href="/images/capitals/attribution.json"
            target="_blank"
            rel="noreferrer"
          >
            Créditos das imagens
          </a>
        </span>
      </footer>
    </div>
  );
}

function toSearchUpdates(
  updates: Partial<TripSelection>,
): Partial<TripSearch> {
  const next: Partial<TripSearch> = {};
  if ("origin" in updates) next.origem = updates.origin;
  if ("destination" in updates) next.destino = updates.destination;
  if ("fuelPrice" in updates && updates.fuelPrice !== undefined) {
    next.combustivel = updates.fuelPrice;
  }
  if ("efficiency" in updates && updates.efficiency !== undefined) {
    next.autonomia = updates.efficiency;
  }
  return next;
}
