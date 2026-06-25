# Development Plan - Caminho Mais Barato

## 1. Project Goal

Build a responsive, fully web-based single-page application that finds the cheapest road route between two Brazilian state capitals.

The route must be calculated from the graph in `capitais.json`, considering:

- road distance;
- fuel price in BRL per liter;
- vehicle efficiency in km/L;
- toll charged when entering/passing through a capital.

The final interface must show:

- the ordered route;
- total distance;
- estimated liters consumed;
- fuel cost;
- toll cost;
- total trip cost;
- a clear message when no route exists.

## 2. Requirements Extracted from the Provided Assets

The implementation must satisfy the following assignment requirements:

- Create an undirected graph represented as an adjacency list.
- Create a seed/import function that converts `capitais.json` into the graph.
- Provide a `show` operation that exposes every vertex and its adjacent vertices.
- Implement Dijkstra's algorithm using a min-heap.
- Allow users to select an origin and destination.
- Allow users to enter fuel price and vehicle efficiency.
- Calculate the route using monetary cost, not distance alone.
- Show all results in the web interface.
- Handle cases where no route exists.
- Keep capital names alphabetically ordered in the selectors.
- Produce an attractive and user-friendly interface.

The transcript additionally asks for the result to include total distance, total tolls, fuel spending, total spending, and the complete sequence of capitals.

## 3. Dataset Findings

The supplied `capitais.json` contains:

- 27 capital vertices;
- 100 directed adjacency entries;
- 50 unique undirected edges;
- matching reverse edges and distances;
- one disconnected capital: `Macapá`.

`Macapá` should remain in the dataset. It is useful for verifying the required no-route behavior.

The capital names should initially be displayed exactly as supplied by the source file, including its spelling and accents. Internal IDs may be normalized separately if needed.

## 4. Recommended Technology

### Core stack

- React
- TypeScript
- Vite
- Tailwind CSS
- TanStack Router
- Vitest
- React Testing Library

### Small optional dependencies

- `lucide-react` for consistent interface icons.

### Deliberately unnecessary for the first version

- No backend or database: all required data and calculations are local.
- No global state library: component state and a small custom hook are enough.
- TanStack Router owns validated URL search state even though the experience is
  a single page. This keeps trips shareable and makes browser history reliable.
- No graph visualization package in the MVP: it adds complexity without being required.

If a second screen such as “About the algorithm” is later added, React Router can be introduced then.

## 5. Cost Model

For an edge from capital `A` to neighboring capital `B`:

```text
litersUsed = distanceKm / efficiencyKmPerLiter
fuelCost = litersUsed * fuelPricePerLiter
edgeCost = fuelCost + tollOfCapitalB
```

Recommended toll convention:

- Do not charge the origin capital's toll.
- Charge the toll of every capital entered, including the destination.

This maps cleanly to Dijkstra: the weight of `A -> B` is the fuel cost for that edge plus the toll of `B`.

The convention should be documented in the interface, because the brief says toll is charged when passing through a vertex but does not explicitly settle whether the origin and destination count.

Important correction: fuel consumption is `distance / efficiency`, not `distance * efficiency`. The spoken transcript appears to invert this calculation once, but the units confirm division is correct.

All calculations should retain full floating-point precision internally and only round when displaying values.

## 6. Proposed Architecture

```text
src/
  app/
    App.tsx
  components/
    Header.tsx
    TripForm.tsx
    CapitalSelect.tsx
    NumberField.tsx
    RouteResult.tsx
    RouteTimeline.tsx
    CostSummary.tsx
    EmptyState.tsx
    ErrorState.tsx
    GraphInspector.tsx
  data/
    capitais.json
    seedGraph.ts
  domain/
    graph/
      Graph.ts
      MinHeap.ts
      dijkstra.ts
      types.ts
    trip/
      calculateEdgeCost.ts
      calculateRouteSummary.ts
      types.ts
  hooks/
    useCheapestRoute.ts
  utils/
    currency.ts
    number.ts
  tests/
    fixtures/
```

### Responsibility boundaries

- `Graph`: owns the adjacency-list representation.
- `seedGraph`: validates and imports the JSON data.
- `MinHeap`: implements the priority queue required by Dijkstra.
- `dijkstra`: finds the minimum monetary-cost route.
- `calculateRouteSummary`: derives distance, liters, fuel, tolls, and total.
- React components: collect input and render states; they should not contain graph logic.

## 7. Domain Types

Use explicit TypeScript types similar to:

```ts
type CapitalName = string;

type Neighbor = {
  capital: CapitalName;
  distanceKm: number;
};

type CapitalVertex = {
  name: CapitalName;
  toll: number;
  neighbors: Neighbor[];
};

type TripParameters = {
  origin: CapitalName;
  destination: CapitalName;
  fuelPricePerLiter: number;
  efficiencyKmPerLiter: number;
};

type RouteResult = {
  path: CapitalName[];
  totalDistanceKm: number;
  litersUsed: number;
  fuelCost: number;
  tollCost: number;
  totalCost: number;
};
```

## 8. Graph and Algorithm Plan

### 8.1 Seed the graph

1. Import `capitais.json`.
2. Read each array item as one capital.
3. Add all capitals as vertices first.
4. Add every neighbor relationship to the adjacency list.
5. Validate that distances are positive and tolls are non-negative.
6. Validate that every referenced neighbor exists.
7. Prevent duplicate edges.
8. Confirm reverse edges use the same distance.

Although the JSON already contains both directions, the graph API should explicitly support undirected edges. The seed can either deduplicate the source pairs or safely overwrite identical pairs.

### 8.2 Graph `show` operation

Implement a serializable method such as:

```ts
graph.show(): Array<{
  capital: string;
  toll: number;
  neighbors: Neighbor[];
}>
```

Expose this in a collapsible “Inspect graph” section in the UI. This satisfies the assignment without cluttering the main trip-planning experience.

### 8.3 Min-heap

Implement a binary min-heap with:

- `insert(item, priority)`;
- `extractMin()`;
- `isEmpty()`.

A decrease-key operation is not necessary. Dijkstra can insert updated entries and ignore stale entries when they are removed.

### 8.4 Dijkstra

Maintain:

- `costs`: cheapest known monetary cost from the origin;
- `previous`: previous capital in the cheapest route;
- min-heap entries ordered by monetary cost.

For each edge:

1. Calculate its dynamic weight from distance, efficiency, fuel price, and destination toll.
2. Relax the neighboring vertex.
3. Update `costs`, `previous`, and the heap when a cheaper route is found.
4. Stop early when the destination is extracted with its current best cost.
5. Reconstruct the route from `previous`.

Return a discriminated result:

```ts
type SearchResult =
  | { status: "success"; route: RouteResult }
  | { status: "unreachable" }
  | { status: "invalid-input"; message: string };
```

Expected complexity:

```text
Time: O((V + E) log V)
Space: O(V + E)
```

## 9. User Experience Plan

### Main page structure

1. Header with project name and a short explanation.
2. Trip configuration card.
3. Result area.
4. Collapsible graph inspector.
5. Small footer with the toll convention and formula.

### Trip form

- Origin searchable select.
- Destination searchable select.
- Fuel price input with `R$ / L`.
- Efficiency input with `km / L`.
- Automatic calculation as soon as both capitals are valid.
- Swap-origin-and-destination action.
- Quick route suggestions.
- Recent successful searches stored locally.
- Shareable URL search parameters for origin, destination, fuel price, and
  vehicle efficiency.

Capital options must be sorted with Portuguese locale rules:

```ts
names.sort((a, b) => a.localeCompare(b, "pt-BR"));
```

### Result presentation

- Large total cost as the primary result.
- Route rendered as an ordered horizontal/vertical timeline.
- Summary cards for:
  - distance;
  - liters;
  - fuel cost;
  - toll cost.
- Optional edge-by-edge table showing each leg, distance, fuel cost, toll, and subtotal.

### Interface states

- Initial: explain what information is needed.
- Invalid form: show inline, specific errors.
- Success: show the route and cost breakdown.
- Unreachable: clearly state that no road route exists in the supplied graph.
- Same origin and destination: return the selected capital with zero distance and zero cost.

### Validation rules

- Origin is required.
- Destination is required.
- Origin and destination may be equal, but the result must be handled explicitly.
- Fuel price must be greater than zero.
- Efficiency must be greater than zero.
- Decimal comma and decimal point should both be accepted if practical.
- The submit button should remain disabled while required values are invalid.

## 10. Visual Direction

Use a modern road-trip/dashboard aesthetic rather than copying the presentation slides:

- dark forest or deep navy background;
- green accent color inspired by the provided material;
- warm off-white cards and text;
- restrained route-line motif;
- large, legible result numbers;
- responsive two-column layout on desktop and one column on mobile;
- strong keyboard focus states and accessible contrast.

Avoid an overly decorative map in the first version. The route sequence and cost breakdown are the important information.

## 11. Accessibility

- Associate every field with a visible label.
- Ensure the entire form works with a keyboard.
- Do not use color alone to distinguish errors or route states.
- Use `aria-live` for newly calculated results and errors.
- Keep text contrast at WCAG AA level.
- Use semantic headings, form elements, lists, and tables.
- Respect reduced-motion preferences.

## 12. Testing Strategy

### Unit tests

#### Seed and graph

- Loads all 27 capitals.
- Produces 50 unique undirected edges.
- Keeps toll values intact.
- Rejects missing vertices, negative distances, and mismatched reverse edges.
- `show()` returns vertices and adjacency data.

#### Min-heap

- Extracts values in ascending priority.
- Handles equal priorities.
- Handles an empty heap.

#### Cost calculations

- Correctly computes liters as distance divided by efficiency.
- Correctly calculates fuel cost.
- Charges the entered capital's toll.
- Does not charge the origin toll.
- Preserves precision before display formatting.

#### Dijkstra

- Finds a known cheapest route in a small test graph.
- Chooses a longer route when it is monetarily cheaper.
- Returns unreachable for routes to/from `Macapá`.
- Returns zero cost when origin equals destination.
- Reconstructs the route in the correct order.

### Component tests

- Capital selectors are alphabetically ordered.
- Validation messages appear for invalid numeric values.
- Submitting valid values renders a route.
- Cost summary values match the domain result.
- Unreachable routes render the correct message.

### End-to-end smoke tests

- Calculate a common connected route.
- Swap origin and destination and recalculate.
- Attempt a route involving `Macapá`.
- Verify the mobile layout.

## 13. Development Phases

### Phase 1 - Project foundation

- Scaffold React + TypeScript with Vite.
- Install and configure Tailwind CSS.
- Add linting, formatting, Vitest, and React Testing Library.
- Move/copy the supplied JSON into the application source.
- Define shared domain types.

Deliverable: application starts, builds, and runs tests.

### Phase 2 - Graph domain

- Implement the adjacency-list graph.
- Implement and validate the seed process.
- Implement `show()`.
- Add graph and seed unit tests.

Deliverable: verified in-memory graph with 27 vertices and 50 undirected edges.

### Phase 3 - Cheapest-route algorithm

- Implement the binary min-heap.
- Implement edge-cost calculation.
- Implement Dijkstra and route reconstruction.
- Implement the route summary.
- Add algorithm and calculation tests.

Deliverable: framework-independent function that returns a complete route result.

### Phase 4 - SPA interface

- Build the page shell and trip form.
- Add sorted capital selectors and numeric validation.
- Connect the form to the route calculation hook.
- Build success, initial, invalid, and unreachable states.
- Add the graph inspector.

Deliverable: all assignment requirements work through the browser.

### Phase 5 - Polish and verification

- Refine responsive behavior.
- Add accessible focus, labels, live regions, and contrast.
- Add edge-by-edge trip details.
- Run unit/component tests.
- Run production build.
- Manually test representative and edge-case routes.

Deliverable: submission-ready static SPA.

## 14. Suggested Work Split for Two People

### Person A

- Graph class and seed process.
- Min-heap and Dijkstra.
- Domain tests.

### Person B

- Tailwind design system and page components.
- Form validation and result presentation.
- Component and responsive tests.

### Shared integration

- Agree on TypeScript contracts first.
- Pair on cost semantics and route-result shape.
- Review the final calculation examples together.
- Both people should be able to explain the graph structure and Dijkstra implementation.

## 15. Definition of Done

The project is complete when:

- [ ] It runs as a fully client-side React SPA.
- [ ] It uses an adjacency-list graph seeded from `capitais.json`.
- [ ] The graph is treated as undirected.
- [ ] A graph `show` function is implemented and visible in the interface.
- [ ] Dijkstra uses a min-heap.
- [ ] Origin and destination options are alphabetically ordered.
- [ ] Fuel price and vehicle efficiency are validated.
- [ ] The cheapest route is based on fuel plus toll cost.
- [ ] The route, distance, liters, fuel, tolls, and total are displayed.
- [ ] No-route cases are handled, including `Macapá`.
- [ ] Same-origin trips are handled.
- [ ] The layout works on mobile and desktop.
- [ ] Core graph and calculation logic has automated tests.
- [ ] The production build succeeds without errors.

## 16. Optional Enhancements After the MVP

Only add these after the required version is stable:

- Visual map or interactive graph.
- Comparison between cheapest and shortest routes.
- Alternative route suggestions.
- Saved recent searches in `localStorage`.
- Shareable query parameters.
- Dark/light theme switch.
- Animated Dijkstra step-through for presentation.
- Optional Bellman-Ford implementation for an algorithm comparison.

The most valuable enhancement for the assignment presentation is likely a “Cheapest vs. Shortest” comparison, because it clearly demonstrates why the adapted edge weights matter.
