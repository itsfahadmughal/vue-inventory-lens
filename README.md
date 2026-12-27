# Vue Inventory Lens

Responsive Vue 3 / TypeScript portfolio demo for a fictional inventory operations team. Synthetic data only. AI-assisted implementation intended for learning and demonstration, not client or production work.

## Run locally

Requires Node.js 20+ and npm.

```sh
npm ci
npm run dev
npm run build
npm test
```

## Features

- Stock overview and calculated alerts, stock value and quantities.
- Search by SKU, name, category or location; filter by category/status and sort.
- Add/edit/delete inventory records with unique SKU and numeric validation.
- Browser-local persistence, filtered CSV export with formula-injection guard.
- Responsive layout, labelled controls, semantic tables, visible keyboard focus and status announcements.

## Structure

`src/inventory.ts` defines typed records and deterministic inventory rules, along with validated loading of local storage. `src/App.vue` uses Vue's Composition API for reactive state, computed filters and form interactions. `src/style.css` provides responsive styling. Vitest tests cover calculations and user interactions.

Reorder quantity is a simple illustrative heuristic (twice the threshold minus stock). The project does not issue purchase orders; no authentication, backend, multi-user sync or real business integrations are implemented. Data is saved only in the current browser and storage can be reset by clearing the site data.

No third-party client code, private customer information or credentials are included.
