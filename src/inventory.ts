export type Item = {
  sku: string;
  name: string;
  category: string;
  location: string;
  quantity: number;
  minimum: number;
  price: number;
};
export const seed: Item[] = [
  {
    sku: "ST-102",
    name: "Recycled kraft mailers",
    category: "Packaging",
    location: "Berlin A-01",
    quantity: 124,
    minimum: 40,
    price: 0.65,
  },
  {
    sku: "ST-103",
    name: "Barcode labels",
    category: "Supplies",
    location: "Berlin A-02",
    quantity: 12,
    minimum: 50,
    price: 0.14,
  },
  {
    sku: "ST-104",
    name: "Ceramic sample kit",
    category: "Samples",
    location: "Hamburg B-10",
    quantity: 0,
    minimum: 8,
    price: 18.9,
  },
  {
    sku: "ST-105",
    name: "Cotton tote bags",
    category: "Packaging",
    location: "Hamburg B-02",
    quantity: 68,
    minimum: 25,
    price: 2.4,
  },
  {
    sku: "ST-106",
    name: "USB-C adapters",
    category: "Equipment",
    location: "Berlin C-01",
    quantity: 7,
    minimum: 10,
    price: 11.5,
  },
  {
    sku: "ST-107",
    name: "Protective gloves",
    category: "Supplies",
    location: "Dresden A-04",
    quantity: 96,
    minimum: 30,
    price: 1.75,
  },
  {
    sku: "ST-108",
    name: "Temperature logger",
    category: "Equipment",
    location: "Dresden B-07",
    quantity: 22,
    minimum: 8,
    price: 32,
  },
  {
    sku: "ST-109",
    name: "Recycled tissue paper",
    category: "Packaging",
    location: "Berlin A-05",
    quantity: 55,
    minimum: 20,
    price: 0.85,
  },
];
export type Status = "critical" | "low" | "healthy";
export const status = (item: Item): Status =>
  item.quantity === 0
    ? "critical"
    : item.quantity <= item.minimum
      ? "low"
      : "healthy";
export const reorder = (item: Item) =>
  Math.max(0, item.minimum * 2 - item.quantity);
export const totals = (items: Item[]) => ({
  units: items.reduce((v, i) => v + i.quantity, 0),
  value: items.reduce((v, i) => v + i.quantity * i.price, 0),
  alerts: items.filter((i) => status(i) !== "healthy").length,
  empty: items.filter((i) => status(i) === "critical").length,
});
export function validate(item: Item, items: Item[], original?: string): string {
  if (
    !item.sku.trim() ||
    !item.name.trim() ||
    !item.category.trim() ||
    !item.location.trim()
  )
    return "Complete all text fields.";
  if (
    items.some(
      (i) =>
        i.sku.toLowerCase() === item.sku.trim().toLowerCase() &&
        i.sku !== original,
    )
  )
    return "SKU must be unique.";
  if (
    !Number.isInteger(item.quantity) ||
    item.quantity < 0 ||
    !Number.isInteger(item.minimum) ||
    item.minimum < 1 ||
    !Number.isFinite(item.price) ||
    item.price < 0
  )
    return "Quantity and threshold must be whole numbers; threshold must be at least one, and price cannot be negative.";
  return "";
}
export function load(key = "inventory-lens-v1"): Item[] {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return seed.map((i) => ({ ...i }));
    const parsed: unknown = JSON.parse(raw);
    if (
      !Array.isArray(parsed) ||
      parsed.some(
        (x) =>
          typeof x.sku !== "string" ||
          typeof x.name !== "string" ||
          typeof x.category !== "string" ||
          typeof x.location !== "string" ||
          validate(x, []) !== "",
      )
    )
      return seed.map((i) => ({ ...i }));
    if (new Set(parsed.map((i) => i.sku.toLowerCase())).size !== parsed.length)
      return seed.map((i) => ({ ...i }));
    return parsed;
  } catch {
    return seed.map((i) => ({ ...i }));
  }
}
