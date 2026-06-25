export type CapitalName = string;

export type Neighbor = {
  capital: CapitalName;
  distanceKm: number;
};

export type CapitalVertex = {
  name: CapitalName;
  toll: number;
  neighbors: Neighbor[];
};

export type RawCapitalData = Array<
  Record<
    string,
    {
      toll: number;
      neighbors: Record<string, number>;
    }
  >
>;

export type TripParameters = {
  origin: CapitalName;
  destination: CapitalName;
  fuelPricePerLiter: number;
  efficiencyKmPerLiter: number;
};

export type RouteLeg = {
  from: CapitalName;
  to: CapitalName;
  distanceKm: number;
  litersUsed: number;
  fuelCost: number;
  tollCost: number;
  totalCost: number;
};

export type RouteResult = {
  path: CapitalName[];
  legs: RouteLeg[];
  totalDistanceKm: number;
  litersUsed: number;
  fuelCost: number;
  tollCost: number;
  totalCost: number;
};

export type SearchResult =
  | { status: "success"; route: RouteResult }
  | { status: "unreachable" }
  | { status: "invalid-input"; message: string };

export type RecentSearch = TripParameters & {
  totalCost: number;
  searchedAt: number;
};
