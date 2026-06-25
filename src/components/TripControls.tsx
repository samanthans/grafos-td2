import { ArrowDownUp, ArrowRight, Fuel, Gauge, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { RecentSearch } from "../domain/types";
import { formatCurrency, parseLocalNumber } from "../utils/format";
import { CapitalCombobox } from "./CapitalCombobox";
import { CapitalCard } from "./CapitalCard";

export type TripSelection = {
  origin?: string;
  destination?: string;
  fuelPrice: number;
  efficiency: number;
};

type TripControlsProps = {
  selection: TripSelection;
  capitals: string[];
  recentSearches: RecentSearch[];
  onChange: (updates: Partial<TripSelection>) => void;
  onApplyTrip: (trip: TripSelection) => void;
};

const suggestions = [
  { origin: "Porto Alegre", destination: "São Paulo" },
  { origin: "Recife", destination: "Salvador" },
  { origin: "Brasília", destination: "Rio de Janeiro" },
];

export function TripControls({
  selection,
  capitals,
  recentSearches,
  onChange,
  onApplyTrip,
}: TripControlsProps) {
  const [fuelDraft, setFuelDraft] = useState(
    String(selection.fuelPrice).replace(".", ","),
  );
  const [efficiencyDraft, setEfficiencyDraft] = useState(
    String(selection.efficiency).replace(".", ","),
  );

  useEffect(() => {
    setFuelDraft(String(selection.fuelPrice).replace(".", ","));
  }, [selection.fuelPrice]);

  useEffect(() => {
    setEfficiencyDraft(String(selection.efficiency).replace(".", ","));
  }, [selection.efficiency]);

  const updateNumber = (
    value: string,
    field: "fuelPrice" | "efficiency",
  ) => {
    if (field === "fuelPrice") setFuelDraft(value);
    else setEfficiencyDraft(value);

    const parsed = parseLocalNumber(value);
    if (Number.isFinite(parsed) && parsed > 0) {
      onChange({ [field]: parsed });
    }
  };

  return (
    <section className="planner-card" aria-labelledby="planner-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Planeje sua viagem</span>
          <h2 id="planner-title">Para onde vamos?</h2>
        </div>
        {(selection.origin || selection.destination) && (
          <button
            className="icon-button"
            type="button"
            title="Limpar rota"
            aria-label="Limpar rota"
            onClick={() =>
              onChange({ origin: undefined, destination: undefined })
            }
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className="route-fields">
        <CapitalCombobox
          label="Origem"
          value={selection.origin}
          capitals={capitals}
          placeholder="Digite uma capital"
          onChange={(origin) => onChange({ origin })}
        />

        <button
          className="swap-button"
          type="button"
          aria-label="Inverter origem e destino"
          title="Inverter origem e destino"
          disabled={!selection.origin && !selection.destination}
          onClick={() =>
            onChange({
              origin: selection.destination,
              destination: selection.origin,
            })
          }
        >
          <ArrowDownUp size={18} />
        </button>

        <CapitalCombobox
          label="Destino"
          value={selection.destination}
          capitals={capitals}
          placeholder="Digite uma capital"
          onChange={(destination) => onChange({ destination })}
        />
      </div>

      {(selection.origin || selection.destination) && (
        <div className="selected-capitals">
          {selection.origin && (
            <CapitalCard capital={selection.origin} label="Origem" />
          )}
          {selection.destination && (
            <CapitalCard capital={selection.destination} label="Destino" />
          )}
        </div>
      )}

      <div className="vehicle-fields">
        <label className="number-field">
          <span>Preço do combustível</span>
          <span className="number-input">
            <Fuel aria-hidden="true" size={18} />
            <span className="prefix">R$</span>
            <input
              inputMode="decimal"
              aria-label="Preço do combustível em reais por litro"
              value={fuelDraft}
              onChange={(event) =>
                updateNumber(event.target.value, "fuelPrice")
              }
              onBlur={() =>
                setFuelDraft(String(selection.fuelPrice).replace(".", ","))
              }
            />
            <span className="suffix">/ L</span>
          </span>
        </label>

        <label className="number-field">
          <span>Autonomia do veículo</span>
          <span className="number-input">
            <Gauge aria-hidden="true" size={18} />
            <input
              inputMode="decimal"
              aria-label="Autonomia do veículo em quilômetros por litro"
              value={efficiencyDraft}
              onChange={(event) =>
                updateNumber(event.target.value, "efficiency")
              }
              onBlur={() =>
                setEfficiencyDraft(
                  String(selection.efficiency).replace(".", ","),
                )
              }
            />
            <span className="suffix">km/L</span>
          </span>
        </label>
      </div>

      <p className="calculation-hint">
        A rota é recalculada automaticamente assim que você escolhe o destino.
      </p>

      <div className="discovery-section">
        <p className="discovery-label">Sugestões rápidas</p>
        <div className="chip-row">
          {suggestions.map((suggestion) => (
            <button
              className="trip-chip"
              type="button"
              key={`${suggestion.origin}-${suggestion.destination}`}
              onClick={() =>
                onApplyTrip({
                  ...selection,
                  origin: suggestion.origin,
                  destination: suggestion.destination,
                })
              }
            >
              {suggestion.origin} <span>→</span> {suggestion.destination}
            </button>
          ))}
        </div>
      </div>

      {recentSearches.length > 0 && (
        <div className="discovery-section recent-section">
          <p className="discovery-label">Buscas recentes</p>
          <div className="recent-list">
            {recentSearches.map((recent) => (
              <button
                type="button"
                key={`${recent.origin}-${recent.destination}`}
                onClick={() =>
                  onApplyTrip({
                    origin: recent.origin,
                    destination: recent.destination,
                    fuelPrice: recent.fuelPricePerLiter,
                    efficiency: recent.efficiencyKmPerLiter,
                  })
                }
              >
                <span className="recent-route">
                  <strong>{recent.origin}</strong>
                  <ArrowRight size={14} aria-hidden="true" />
                  <strong>{recent.destination}</strong>
                </span>
                <span className="recent-cost">
                  {formatCurrency(recent.totalCost)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
