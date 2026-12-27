<script setup lang="ts">
import { computed, ref, watch, nextTick } from "vue";
import {
  load,
  reorder,
  status,
  totals,
  validate,
  type Item,
} from "./inventory";
const items = ref(load()),
  search = ref(""),
  filter = ref("all"),
  sort = ref("name"),
  category = ref("all");
const metrics = computed(() => totals(items.value)),
  categories = computed(() =>
    [...new Set(items.value.map((i) => i.category))].sort(),
  );
const message = ref(""),
  error = ref(""),
  editing = ref<string>(),
  showForm = ref(false),
  nameInput = ref<HTMLInputElement>(),
  opener = ref<HTMLButtonElement>();
const draft = ref<Item>(blank());
function blank(): Item {
  return {
    sku: "",
    name: "",
    category: "",
    location: "",
    quantity: 0,
    minimum: 10,
    price: 0,
  };
}
watch(
  items,
  (v) => {
    try {
      localStorage.setItem("inventory-lens-v1", JSON.stringify(v));
    } catch {
      message.value = "Changes are visible but browser storage is unavailable.";
    }
  },
  { deep: true },
);
const visible = computed(() =>
  items.value
    .filter((i) => {
      const q = search.value.trim().toLowerCase();
      return (
        (!q ||
          [i.name, i.sku, i.location, i.category].some((x) =>
            x.toLowerCase().includes(q),
          )) &&
        (filter.value === "all" ||
          (filter.value === "attention"
            ? status(i) !== "healthy"
            : status(i) === filter.value)) &&
        (category.value === "all" || i.category === category.value)
      );
    })
    .sort((a, b) =>
      sort.value === "quantity"
        ? a.quantity - b.quantity
        : sort.value === "value"
          ? b.price * b.quantity - a.price * a.quantity
          : a.name.localeCompare(b.name),
    ),
);
const money = (v: number) =>
  new Intl.NumberFormat("en-DE", { style: "currency", currency: "EUR" }).format(
    v,
  );
const tags = {
  critical: "Out of stock",
  low: "Low stock",
  healthy: "Healthy",
} as const;
function open(item?: Item, event?: MouseEvent) {
  opener.value = event?.currentTarget as HTMLButtonElement;
  editing.value = item?.sku;
  draft.value = item ? { ...item } : blank();
  error.value = "";
  showForm.value = true;
  nextTick(() => nameInput.value?.focus());
}
function close() {
  showForm.value = false;
  nextTick(() => opener.value?.focus());
}
function save() {
  const detail = {
    ...draft.value,
    sku: draft.value.sku.trim(),
    name: draft.value.name.trim(),
    category: draft.value.category.trim(),
    location: draft.value.location.trim(),
  };
  const reason = validate(detail, items.value, editing.value);
  if (reason) {
    error.value = reason;
    return;
  }
  const idx = items.value.findIndex((i) => i.sku === editing.value);
  if (idx >= 0) items.value.splice(idx, 1, detail);
  else items.value.push(detail);
  if (category.value !== "all" && !categories.value.includes(category.value))
    category.value = "all";
  message.value = idx >= 0 ? "Item updated." : "Item added.";
  close();
}
const confirmSku = ref<string>();
function remove(sku: string) {
  const item = items.value.find((i) => i.sku === sku);
  items.value = items.value.filter((i) => i.sku !== sku);
  confirmSku.value = undefined;
  message.value = (item?.name ?? "Item") + " removed.";
  if (category.value !== "all" && !categories.value.includes(category.value))
    category.value = "all";
}
function reset() {
  search.value = "";
  filter.value = "all";
  sort.value = "name";
  category.value = "all";
}
function exportCsv() {
  const esc = (x: unknown) => '"' + String(x).replaceAll('"', '""') + '"';
  const safe = (x: unknown) =>
    typeof x === "string" && /^[=+\-@\t\r]/.test(x) ? "'" + x : x;
  const data = [
    [
      "SKU",
      "Name",
      "Category",
      "Location",
      "Quantity",
      "Minimum",
      "Unit cost",
      "Status",
    ],
    ...visible.value.map((i) => [
      i.sku,
      i.name,
      i.category,
      i.location,
      i.quantity,
      i.minimum,
      i.price,
      tags[status(i)],
    ]),
  ]
    .map((row) => row.map((x) => esc(safe(x))).join(","))
    .join("\n");
  const url = URL.createObjectURL(
    new Blob([data], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "inventory-lens.csv";
  a.click();
  URL.revokeObjectURL(url);
  message.value = "Exported the filtered inventory.";
}
</script>
<template>
  <a href="#main" class="skip">Skip to inventory</a>
  <div class="shell">
    <aside>
      <div class="brand">
        <div class="mark">IL</div>
        <div>Inventory<br /><strong>Lens</strong></div>
      </div>
      <div class="section-label">WORKSPACE</div>
      <a class="nav-link" href="#main"><span>▤</span> Stock overview</a
      ><a class="nav-link secondary" href="#stock"><span>⌘</span> Inventory</a>
      <div class="sidebar-bottom">
        <span class="dot"></span> Local demo<br /><small
          >Synthetic stock data</small
        >
      </div>
    </aside>
    <main id="main">
      <header>
        <div>
          <p class="eyebrow">OPERATIONS / STOCK CONTROL</p>
          <h1>Stock overview</h1>
          <p class="subtitle">
            Monitor inventory levels and plan replenishment across your
            locations.
          </p>
        </div>
        <button class="primary" @click="open(undefined, $event)">
          ＋ Add item
        </button>
      </header>
      <section class="summary" aria-label="Inventory summary">
        <article>
          <span>Total items</span><strong>{{ items.length }}</strong
          ><small>Unique SKUs across all locations</small>
        </article>
        <article>
          <span>Units in stock</span><strong>{{ metrics.units }}</strong
          ><small>Available on-hand quantity</small>
        </article>
        <article>
          <span>Inventory value</span><strong>{{ money(metrics.value) }}</strong
          ><small>Quantity × unit cost</small>
        </article>
        <article class="attention">
          <span>Needs attention</span><strong>{{ metrics.alerts }}</strong
          ><small>{{ metrics.empty }} currently out of stock</small>
        </article>
      </section>
      <section class="panel" id="stock" aria-labelledby="stock-heading">
        <div class="panel-head">
          <div>
            <p class="eyebrow">STOCK REGISTER</p>
            <h2 id="stock-heading">Item directory</h2>
          </div>
          <button class="outline" @click="exportCsv">↓ Export CSV</button>
        </div>
        <div class="toolbar">
          <label class="search"
            >Search items<input
              v-model="search"
              placeholder="Search SKU, item or location" /></label
          ><label
            >Stock status<select v-model="filter">
              <option value="all">All statuses</option>
              <option value="attention">Needs attention</option>
              <option value="healthy">Healthy</option>
              <option value="low">Low stock</option>
              <option value="critical">Out of stock</option>
            </select></label
          ><label
            >Category<select v-model="category">
              <option value="all">All categories</option>
              <option v-for="c in categories" :key="c">{{ c }}</option>
            </select></label
          ><label
            >Sort by<select v-model="sort">
              <option value="name">Name A–Z</option>
              <option value="quantity">Lowest quantity</option>
              <option value="value">Highest value</option>
            </select></label
          >
        </div>
        <div class="results">
          <span aria-live="polite"
            >{{ visible.length }} of {{ items.length }} items</span
          ><button class="link-button" @click="reset">Reset filters</button>
        </div>
        <div v-if="visible.length" class="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Item</th>
                <th scope="col">Location</th>
                <th scope="col">On hand</th>
                <th scope="col">Threshold</th>
                <th scope="col">Status</th>
                <th scope="col">Reorder</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in visible" :key="item.sku">
                <td>
                  <strong>{{ item.name }}</strong
                  ><small>{{ item.sku }} · {{ item.category }}</small>
                </td>
                <td>{{ item.location }}</td>
                <td>
                  <strong>{{ item.quantity }}</strong>
                </td>
                <td>{{ item.minimum }}</td>
                <td>
                  <span :class="['badge', status(item)]">{{
                    tags[status(item)]
                  }}</span>
                </td>
                <td>
                  {{
                    status(item) === "healthy" ? "—" : reorder(item) + " units"
                  }}
                </td>
                <td>
                  <div v-if="confirmSku === item.sku">
                    <button class="danger" @click="remove(item.sku)">
                      Confirm</button
                    ><button
                      class="link-button"
                      @click="confirmSku = undefined"
                    >
                      Cancel
                    </button>
                  </div>
                  <div v-else class="actions">
                    <button
                      class="link-button"
                      :aria-label="'Edit ' + item.name"
                      @click="open(item, $event)"
                    >
                      Edit</button
                    ><button
                      class="link-button"
                      :aria-label="'Delete ' + item.name"
                      @click="confirmSku = item.sku"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="empty">
          <h3>No matching items</h3>
          <p>Try changing the stock status or search keywords.</p>
          <button class="outline" @click="reset">Clear filters</button>
        </div>
      </section>
      <footer>Inventory Lens · Portfolio demo · Browser-local data only</footer>
      <p class="toast" v-if="message" role="status">
        {{ message }}
        <button class="link-button" @click="message = ''">Dismiss</button>
      </p>
      <section
        v-if="showForm"
        class="form-card"
        aria-labelledby="form-title"
        @keydown.esc="close"
      >
        <div class="panel-head">
          <h2 id="form-title">{{ editing ? "Edit item" : "Add item" }}</h2>
          <button class="outline" @click="close">Close</button>
        </div>
        <form @submit.prevent="save" novalidate>
          <div class="form-grid">
            <label
              >Item name<input
                ref="nameInput"
                v-model="draft.name"
                required /></label
            ><label>SKU<input v-model="draft.sku" required /></label
            ><label>Category<input v-model="draft.category" required /></label
            ><label>Location<input v-model="draft.location" required /></label
            ><label
              >Quantity<input
                type="number"
                min="0"
                v-model.number="draft.quantity" /></label
            ><label
              >Reorder threshold<input
                type="number"
                min="1"
                v-model.number="draft.minimum" /></label
            ><label
              >Unit cost (€)<input
                type="number"
                min="0"
                step="0.01"
                v-model.number="draft.price"
            /></label>
          </div>
          <p v-if="error" role="alert" class="error">{{ error }}</p>
          <div class="form-actions">
            <button type="submit" class="primary">Save item</button
            ><button type="button" class="outline" @click="close">
              Cancel
            </button>
          </div>
        </form>
      </section>
    </main>
  </div>
</template>
