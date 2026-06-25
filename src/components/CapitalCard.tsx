import { MapPin } from "lucide-react";
import { capitalImagePath } from "../utils/capitalImages";

type CapitalCardProps = {
  capital: string;
  label: "Origem" | "Destino";
};

export function CapitalCard({ capital, label }: CapitalCardProps) {
  return (
    <article
      className="capital-card"
      style={{ backgroundImage: `url("${capitalImagePath(capital)}")` }}
    >
      <div className="capital-card-content">
        <span>
          <MapPin size={13} aria-hidden="true" />
          {label}
        </span>
        <strong>{capital}</strong>
      </div>
    </article>
  );
}
