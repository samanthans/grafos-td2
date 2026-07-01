import { Graph } from "./Graph";
import { MinHeap } from "./MinHeap";
import type {
  CapitalName,
  RouteLeg,
  SearchResult,
  TripParameters,
} from "./types";

type PreviousStep = {
  capital: CapitalName;
  distanceKm: number;
};

function validateTrip(graph: Graph, trip: TripParameters): string | null {
  if (!graph.getVertex(trip.origin) || !graph.getVertex(trip.destination)) {
    return "Selecione capitais válidas para origem e destino.";
  }

  if (
    !Number.isFinite(trip.fuelPricePerLiter) ||
    trip.fuelPricePerLiter <= 0
  ) {
    return "Informe um preço de combustível maior que zero.";
  }

  if (
    !Number.isFinite(trip.efficiencyKmPerLiter) ||
    trip.efficiencyKmPerLiter <= 0
  ) {
    return "Informe uma autonomia maior que zero.";
  }

  return null;
}

function makeLeg(
  graph: Graph,
  from: CapitalName,
  to: CapitalName,
  distanceKm: number,
  trip: TripParameters,
): RouteLeg {
  const litersUsed = distanceKm / trip.efficiencyKmPerLiter;
  const fuelCost = litersUsed * trip.fuelPricePerLiter;
  const tollCost = to === trip.destination ? 0 : graph.getVertex(to)!.toll;

  return {
    from,
    to,
    distanceKm,
    litersUsed,
    fuelCost,
    tollCost,
    totalCost: fuelCost + tollCost,
  };
}

export function findCheapestRoute(
  graph: Graph,
  trip: TripParameters,
): SearchResult {
  const validationMessage = validateTrip(graph, trip);
  if (validationMessage) {
    return { status: "invalid-input", message: validationMessage };
  }

  if (trip.origin === trip.destination) {
    return {
      status: "success",
      route: {
        path: [trip.origin],
        legs: [],
        totalDistanceKm: 0,
        litersUsed: 0,
        fuelCost: 0,
        tollCost: 0,
        totalCost: 0,
      },
    };
  }

  const costs = new Map<CapitalName, number>(
    graph.getNames().map((name) => [name, Number.POSITIVE_INFINITY]),
  );
  const previous = new Map<CapitalName, PreviousStep>();
  const heap = new MinHeap<CapitalName>();

  costs.set(trip.origin, 0);
  heap.insert(trip.origin, 0);

  while (!heap.isEmpty()) {
    const current = heap.extractMin()!;
    const currentBest = costs.get(current.value)!;

    if (current.priority !== currentBest) {
      continue;
    }

    if (current.value === trip.destination) {
      break;
    }

    const vertex = graph.getVertex(current.value)!;
    for (const neighbor of vertex.neighbors) {
      const leg = makeLeg(
        graph,
        current.value,
        neighbor.capital,
        neighbor.distanceKm,
        trip,
      );
      const candidateCost = currentBest + leg.totalCost;

      if (candidateCost < costs.get(neighbor.capital)!) {
        costs.set(neighbor.capital, candidateCost);
        previous.set(neighbor.capital, {
          capital: current.value,
          distanceKm: neighbor.distanceKm,
        });
        heap.insert(neighbor.capital, candidateCost);
      }
    }
  }

  if (!Number.isFinite(costs.get(trip.destination)!)) {
    return { status: "unreachable" };
  }

  const reversedLegs: RouteLeg[] = [];
  let cursor = trip.destination;

  while (cursor !== trip.origin) {
    const step = previous.get(cursor);
    if (!step) {
      return { status: "unreachable" };
    }

    reversedLegs.push(
      makeLeg(graph, step.capital, cursor, step.distanceKm, trip),
    );
    cursor = step.capital;
  }

  const legs = reversedLegs.reverse();
  const path = [trip.origin, ...legs.map((leg) => leg.to)];

  return {
    status: "success",
    route: {
      path,
      legs,
      totalDistanceKm: legs.reduce((sum, leg) => sum + leg.distanceKm, 0),
      litersUsed: legs.reduce((sum, leg) => sum + leg.litersUsed, 0),
      fuelCost: legs.reduce((sum, leg) => sum + leg.fuelCost, 0),
      tollCost: legs.reduce((sum, leg) => sum + leg.tollCost, 0),
      totalCost: legs.reduce((sum, leg) => sum + leg.totalCost, 0),
    },
  };
}
