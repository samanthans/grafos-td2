export const formatCurrency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
}).format;

export const formatNumber = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 1,
}).format;

export function parseLocalNumber(value: string): number {
  const normalized = value.trim().replace(/\s/g, "").replace(",", ".");
  return Number(normalized);
}

export function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}
