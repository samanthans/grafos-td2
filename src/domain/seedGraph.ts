import rawCapitalData from "../../capitais.json";
import { Graph } from "./Graph";
import type { RawCapitalData } from "./types";

export function seedGraph(data: RawCapitalData): Graph {
  const graph = new Graph();
  const records = new Map(
    data.map((entry) => {
      const pair = Object.entries(entry);
      if (pair.length !== 1) {
        throw new Error("Cada item deve conter exatamente uma capital");
      }
      return pair[0];
    }),
  );

  for (const [name, value] of records) {
    graph.addVertex(name, value.toll);
  }

  const seenEdges = new Set<string>();

  for (const [name, value] of records) {
    for (const [neighbor, distanceKm] of Object.entries(value.neighbors)) {
      const neighborRecord = records.get(neighbor);
      if (!neighborRecord) {
        throw new Error(`${name} referencia a capital inexistente ${neighbor}`);
      }

      if (neighborRecord.neighbors[name] !== distanceKm) {
        throw new Error(`Aresta não simétrica entre ${name} e ${neighbor}`);
      }

      const key = [name, neighbor].sort().join("::");
      if (!seenEdges.has(key)) {
        graph.addUndirectedEdge(name, neighbor, distanceKm);
        seenEdges.add(key);
      }
    }
  }

  return graph;
}

export const capitalsGraph = seedGraph(
  rawCapitalData as unknown as RawCapitalData,
);
