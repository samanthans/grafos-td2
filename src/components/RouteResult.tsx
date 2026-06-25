import {
  ArrowRight,
  CircleDollarSign,
  Fuel,
  MapPinned,
  Route,
  Sparkles,
  Ticket,
  TriangleAlert,
} from "lucide-react";
import type { SearchResult } from "../domain/types";
import { formatCurrency, formatNumber } from "../utils/format";

type RouteResultProps = {
  result?: SearchResult;
  hasOrigin: boolean;
  hasDestination: boolean;
};

export function RouteResult({
  result,
  hasOrigin,
  hasDestination,
}: RouteResultProps) {
  if (!hasOrigin || !hasDestination) {
    return (
      <section className="result-card result-empty">
        <div className="empty-illustration">
          <span className="route-dot first" />
          <span className="route-line" />
          <span className="route-dot last" />
          <MapPinned size={38} aria-hidden="true" />
        </div>
        <span className="eyebrow">Pronto quando você estiver</span>
        <h2>
          {hasOrigin
            ? "Agora escolha seu destino"
            : "Sua rota mais econômica começa aqui"}
        </h2>
        <p>
          Compare combustível e pedágios em todas as rotas possíveis para
          encontrar a viagem de menor custo.
        </p>
      </section>
    );
  }

  if (!result) return null;

  if (result.status === "invalid-input") {
    return (
      <section className="result-card result-message" aria-live="polite">
        <TriangleAlert size={38} aria-hidden="true" />
        <h2>Revise os dados da viagem</h2>
        <p>{result.message}</p>
      </section>
    );
  }

  if (result.status === "unreachable") {
    return (
      <section className="result-card result-message" aria-live="polite">
        <TriangleAlert size={38} aria-hidden="true" />
        <h2>Não há uma rota disponível</h2>
        <p>
          As capitais selecionadas não estão conectadas no grafo fornecido.
          Experimente outro destino.
        </p>
      </section>
    );
  }

  const { route } = result;

  return (
    <section className="result-card result-success" aria-live="polite">
      <div className="result-header">
        <div>
          <span className="eyebrow success-eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            Melhor rota encontrada
          </span>
          <h2>{formatCurrency(route.totalCost)}</h2>
          <p>Custo total estimado da viagem</p>
        </div>
        <div className="algorithm-badge">
          <Route size={16} aria-hidden="true" />
          Dijkstra + Min-Heap
        </div>
      </div>

      <div className="route-path" aria-label="Capitais da rota em ordem">
        {route.path.map((capital, index) => (
          <div className="route-stop" key={`${capital}-${index}`}>
            <span className="stop-marker">{index + 1}</span>
            <span>
              <small>
                {index === 0
                  ? "Origem"
                  : index === route.path.length - 1
                    ? "Destino"
                    : "Parada"}
              </small>
              <strong>{capital}</strong>
            </span>
            {index < route.path.length - 1 && (
              <ArrowRight className="stop-arrow" size={18} aria-hidden="true" />
            )}
          </div>
        ))}
      </div>

      <div className="metric-grid">
        <Metric
          icon={<MapPinned size={20} />}
          label="Distância total"
          value={`${formatNumber(route.totalDistanceKm)} km`}
        />
        <Metric
          icon={<Fuel size={20} />}
          label="Combustível"
          value={formatCurrency(route.fuelCost)}
          detail={`${formatNumber(route.litersUsed)} litros`}
        />
        <Metric
          icon={<Ticket size={20} />}
          label="Pedágios"
          value={formatCurrency(route.tollCost)}
        />
        <Metric
          icon={<CircleDollarSign size={20} />}
          label="Custo por km"
          value={
            route.totalDistanceKm
              ? formatCurrency(route.totalCost / route.totalDistanceKm)
              : formatCurrency(0)
          }
        />
      </div>

      {route.legs.length > 0 && (
        <details className="leg-details">
          <summary>Ver detalhes por trecho</summary>
          <div className="leg-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Trecho</th>
                  <th>Distância</th>
                  <th>Combustível</th>
                  <th>Pedágio</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {route.legs.map((leg) => (
                  <tr key={`${leg.from}-${leg.to}`}>
                    <td>
                      {leg.from} → {leg.to}
                    </td>
                    <td>{formatNumber(leg.distanceKm)} km</td>
                    <td>{formatCurrency(leg.fuelCost)}</td>
                    <td>{formatCurrency(leg.tollCost)}</td>
                    <td>{formatCurrency(leg.totalCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}

function Metric({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="metric">
      <span className="metric-icon">{icon}</span>
      <span>
        <small>{label}</small>
        <strong>{value}</strong>
        {detail && <em>{detail}</em>}
      </span>
    </div>
  );
}
