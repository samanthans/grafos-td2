import { Network } from "lucide-react";
import type { CapitalVertex } from "../domain/types";

export function GraphInspector({ vertices }: { vertices: CapitalVertex[] }) {
  return (
    <details className="graph-inspector">
      <summary>
        <span>
          <Network size={18} aria-hidden="true" />
          Inspecionar lista de adjacências
        </span>
        <small>{vertices.length} vértices</small>
      </summary>
      <div className="graph-grid">
        {vertices.map((vertex) => (
          <article key={vertex.name}>
            <header>
              <strong>{vertex.name}</strong>
              <span>Pedágio: R$ {vertex.toll}</span>
            </header>
            {vertex.neighbors.length ? (
              <ul>
                {vertex.neighbors.map((neighbor) => (
                  <li key={neighbor.capital}>
                    <span>{neighbor.capital}</span>
                    <small>{neighbor.distanceKm} km</small>
                  </li>
                ))}
              </ul>
            ) : (
              <p>Sem capitais adjacentes.</p>
            )}
          </article>
        ))}
      </div>
    </details>
  );
}
