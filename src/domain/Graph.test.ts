import { describe, expect, it } from "vitest";
import { capitalsGraph } from "./seedGraph";

describe("capitals graph seed", () => {
  it("loads every capital and unique undirected edge", () => {
    const vertices = capitalsGraph.show();
    const directedEntries = vertices.reduce(
      (total, vertex) => total + vertex.neighbors.length,
      0,
    );

    expect(capitalsGraph.size).toBe(27);
    expect(directedEntries / 2).toBe(50);
  });

  it("keeps Macapá disconnected", () => {
    expect(capitalsGraph.getVertex("Macapá")?.neighbors).toEqual([]);
  });
});
