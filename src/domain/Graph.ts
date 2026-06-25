import type { CapitalName, CapitalVertex, Neighbor } from "./types";

export class Graph {
  private readonly vertices = new Map<CapitalName, CapitalVertex>();

  addVertex(name: CapitalName, toll: number): void {
    if (this.vertices.has(name)) {
      throw new Error(`Capital duplicada: ${name}`);
    }

    if (!Number.isFinite(toll) || toll < 0) {
      throw new Error(`Pedágio inválido para ${name}`);
    }

    this.vertices.set(name, { name, toll, neighbors: [] });
  }

  addUndirectedEdge(
    first: CapitalName,
    second: CapitalName,
    distanceKm: number,
  ): void {
    if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
      throw new Error(`Distância inválida entre ${first} e ${second}`);
    }

    const firstVertex = this.vertices.get(first);
    const secondVertex = this.vertices.get(second);

    if (!firstVertex || !secondVertex) {
      throw new Error(`Aresta referencia capital inexistente: ${first} - ${second}`);
    }

    this.addNeighbor(firstVertex, second, distanceKm);
    this.addNeighbor(secondVertex, first, distanceKm);
  }

  getVertex(name: CapitalName): CapitalVertex | undefined {
    return this.vertices.get(name);
  }

  getNames(): CapitalName[] {
    return [...this.vertices.keys()];
  }

  get size(): number {
    return this.vertices.size;
  }

  show(): CapitalVertex[] {
    return [...this.vertices.values()].map((vertex) => ({
      ...vertex,
      neighbors: vertex.neighbors.map((neighbor) => ({ ...neighbor })),
    }));
  }

  private addNeighbor(
    vertex: CapitalVertex,
    capital: CapitalName,
    distanceKm: number,
  ): void {
    const existing = vertex.neighbors.find((item) => item.capital === capital);

    if (existing && existing.distanceKm !== distanceKm) {
      throw new Error(
        `Distâncias conflitantes entre ${vertex.name} e ${capital}`,
      );
    }

    if (!existing) {
      const neighbor: Neighbor = { capital, distanceKm };
      vertex.neighbors.push(neighbor);
    }
  }
}
