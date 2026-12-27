// @vitest-environment jsdom
import { beforeEach, describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import App from "../src/App.vue";
beforeEach(() => localStorage.clear());
describe("Inventory UI", () => {
  it("filters low inventory and clears filters", async () => {
    const wrapper = mount(App);
    await wrapper.get("select").setValue("attention");
    expect(wrapper.findAll("tbody tr")).toHaveLength(3);
    await wrapper.get(".search input").setValue("barcode");
    expect(wrapper.findAll("tbody tr")).toHaveLength(1);
    await wrapper.get(".results button").trigger("click");
    expect(wrapper.findAll("tbody tr")).toHaveLength(8);
  });
  it("adds an item through the form, validates unique SKU and persists", async () => {
    const wrapper = mount(App);
    await wrapper.get("header button").trigger("click");
    const inputs = wrapper.findAll("form input");
    for (const [i, v] of [
      "Test sample",
      "ST-102",
      "Samples",
      "Berlin",
      "8",
      "4",
      "2",
    ].entries())
      await inputs[i].setValue(v);
    await wrapper.get("form").trigger("submit");
    expect(wrapper.get('[role="alert"]').text()).toContain("unique");
    await inputs[1].setValue("ST-999");
    await wrapper.get("form").trigger("submit");
    expect(wrapper.text()).toContain("Test sample");
    expect(JSON.parse(localStorage.getItem("inventory-lens-v1")!)).toHaveLength(
      9,
    );
  });
  it("edits and deletes using visible controls", async () => {
    const wrapper = mount(App);
    await wrapper.get('[aria-label="Edit Barcode labels"]').trigger("click");
    await wrapper.findAll("form input")[4].setValue("100");
    await wrapper.get("form").trigger("submit");
    expect(wrapper.text()).toContain("Item updated.");
    await wrapper.get('[aria-label="Delete Barcode labels"]').trigger("click");
    await wrapper.get(".danger").trigger("click");
    expect(wrapper.findAll("tbody tr")).toHaveLength(7);
    expect(JSON.parse(localStorage.getItem("inventory-lens-v1")!)).toHaveLength(
      7,
    );
  });
});
