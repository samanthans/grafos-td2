import { describe, expect, it } from "vitest";
import { Graph } from "./Graph";
import { findCheapestRoute } from "./findCheapestRoute";
import { capitalsGraph } from "./seedGraph";

describe("findCheapestRoute", () => {
  it("does not charge the destination toll", () => {
    const graph = new Graph();
    graph.addVertex("A", 0);
    graph.addVertex("B", 100);
    graph.addVertex("C", 0);
    graph.addUndirectedEdge("A", "B", 10);
    graph.addUndirectedEdge("A", "C", 12);
    graph.addUndirectedEdge("C", "B", 12);

    const result = findCheapestRoute(graph, {
      origin: "A",
      destination: "B",
      fuelPricePerLiter: 1,
      efficiencyKmPerLiter: 1,
    });

    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.route.path).toEqual(["A", "B"]);
      expect(result.route.tollCost).toBe(0);
      expect(result.route.totalCost).toBe(10);
    }
  });

  it("can favor a longer path that avoids an expensive intermediate toll", () => {
    const graph = new Graph();
    graph.addVertex("A", 0);
    graph.addVertex("B", 100);
    graph.addVertex("C", 0);
    graph.addVertex("D", 0);
    graph.addUndirectedEdge("A", "B", 1);
    graph.addUndirectedEdge("B", "D", 1);
    graph.addUndirectedEdge("A", "C", 10);
    graph.addUndirectedEdge("C", "D", 10);

    const result = findCheapestRoute(graph, {
      origin: "A",
      destination: "D",
      fuelPricePerLiter: 1,
      efficiencyKmPerLiter: 1,
    });

    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.route.path).toEqual(["A", "C", "D"]);
      expect(result.route.totalCost).toBe(20);
    }
  });

  it("charges tolls for intermediate capitals only", () => {
    const graph = new Graph();
    graph.addVertex("A", 0);
    graph.addVertex("B", 20);
    graph.addVertex("C", 30);
    graph.addUndirectedEdge("A", "B", 100);
    graph.addUndirectedEdge("B", "C", 100);

    const result = findCheapestRoute(graph, {
      origin: "A",
      destination: "C",
      fuelPricePerLiter: 5,
      efficiencyKmPerLiter: 10,
    });

    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.route.tollCost).toBe(20);
      expect(result.route.totalCost).toBe(120);
    }
  });

  it("returns unreachable for the disconnected capital", () => {
    expect(
      findCheapestRoute(capitalsGraph, {
        origin: "São Paulo",
        destination: "Macapá",
        fuelPricePerLiter: 6,
        efficiencyKmPerLiter: 12,
      }),
    ).toEqual({ status: "unreachable" });
  });

  it("returns a zero-cost trip when origin equals destination", () => {
    const result = findCheapestRoute(capitalsGraph, {
      origin: "Curitiba",
      destination: "Curitiba",
      fuelPricePerLiter: 6,
      efficiencyKmPerLiter: 12,
    });

    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.route.totalCost).toBe(0);
      expect(result.route.path).toEqual(["Curitiba"]);
    }
  });

  it("calculates fuel with distance divided by efficiency", () => {
    const graph = new Graph();
    graph.addVertex("A", 0);
    graph.addVertex("B", 20);
    graph.addUndirectedEdge("A", "B", 100);

    const result = findCheapestRoute(graph, {
      origin: "A",
      destination: "B",
      fuelPricePerLiter: 5,
      efficiencyKmPerLiter: 10,
    });

    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.route.litersUsed).toBe(10);
      expect(result.route.fuelCost).toBe(50);
      expect(result.route.tollCost).toBe(0);
      expect(result.route.totalCost).toBe(50);
    }
  });

  it.each([
    ["São Paulo", "Vitória", 579.35],
    ["Curitiba", "Brasília", 1098.83],
    ["Porto Velho", "Florianópolis", 2129.8],
  ])(
    "matches the reference total for %s to %s",
    (origin, destination, totalCost) => {
      const result = findCheapestRoute(capitalsGraph, {
        origin,
        destination,
        fuelPricePerLiter: 6.939157894736842,
        efficiencyKmPerLiter: 12,
      });

      expect(result.status).toBe("success");
      if (result.status === "success") {
        expect(result.route.totalCost).toBeCloseTo(totalCost, 2);
      }
    },
  );

  it("matches the reference no-route case from Macapá to São Luis", () => {
    expect(
      findCheapestRoute(capitalsGraph, {
        origin: "Macapá",
        destination: "São Luis",
        fuelPricePerLiter: 6.939157894736842,
        efficiencyKmPerLiter: 12,
      }),
    ).toEqual({ status: "unreachable" });
  });
});
