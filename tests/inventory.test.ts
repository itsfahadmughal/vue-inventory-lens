import { describe, it, expect } from "vitest";
import { seed, status, reorder, totals, validate } from "../src/inventory";
describe("stock rules", () => {
  it("flags zero, threshold and healthy stock", () => {
    expect(status(seed[2])).toBe("critical");
    expect(status({ ...seed[0], quantity: 40 })).toBe("low");
    expect(status(seed[0])).toBe("healthy");
  });
  it("targets twice reorder threshold", () =>
    expect(reorder(seed[1])).toBe(88));
  it("calculates totals from inventory", () => {
    expect(totals(seed).alerts).toBe(3);
    expect(totals(seed).empty).toBe(1);
  });
  it("rejects duplicate SKUs and negative values", () => {
    expect(validate({ ...seed[0] }, seed)).toContain("unique");
    expect(validate({ ...seed[0], quantity: -1 }, seed, seed[0].sku)).not.toBe(
      "",
    );
    expect(validate(seed[0], seed, seed[0].sku)).toBe("");
  });
});
