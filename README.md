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


## Publish the demo

In repository **Settings → Pages**, choose **GitHub Actions** as the source. Then run **Deploy portfolio demo** from the **Actions** tab on `main`. The workflow builds with the project base path, loads the compiled app in Chromium to verify it, and captures desktop and mobile screenshots before deploying only the compiled site. The deployment run shows the published URL.

After a successful deployment:

- [Live demo](https://itsfahadmughal.github.io/vue-inventory-lens/)
- [Desktop screenshot](https://itsfahadmughal.github.io/vue-inventory-lens/screenshots/demo-desktop.png)
- [Mobile screenshot](https://itsfahadmughal.github.io/vue-inventory-lens/screenshots/demo-mobile.png)

The screenshots are also available as the `demo-screenshots` artifact of the deployment workflow.
