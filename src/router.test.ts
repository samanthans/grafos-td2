import { describe, expect, it } from "vitest";
import { validateTripSearch } from "./router";

describe("URL search state", () => {
  it("validates capitals and numeric trip parameters", () => {
    expect(
      validateTripSearch({
        origem: "Curitiba",
        destino: "São Paulo",
        combustivel: "5.89",
        autonomia: "13.5",
      }),
    ).toEqual({
      origem: "Curitiba",
      destino: "São Paulo",
      combustivel: 5.89,
      autonomia: 13.5,
    });
  });

  it("drops invalid capitals and restores numeric defaults", () => {
    expect(
      validateTripSearch({
        origem: "Atlantis",
        destino: "",
        combustivel: -2,
        autonomia: "invalid",
      }),
    ).toEqual({
      origem: undefined,
      destino: undefined,
      combustivel: 6.19,
      autonomia: 12,
    });
  });
});
