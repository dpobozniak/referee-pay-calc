import { test, describe, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { calculateNetValue, costsApplyByDefault } from "./calculate.js";

// calculateNetValue calls alert() on invalid input; stub it for Node.
let alerts;
beforeEach(() => {
  alerts = [];
  globalThis.alert = (message) => alerts.push(message);
});

describe("calculateNetValue", () => {
  test("with costs of income (README example)", () => {
    assert.deepEqual(calculateNetValue(1000, 50, true), {
      grossValue: "1000.00",
      incomeCost: "200.00",
      taxationBase: "800.00",
      tax: "96.00",
      netValue: "904.00",
      travelAllowance: "57.50",
      finalNetValue: "961.50",
    });
  });

  test("without costs of income", () => {
    assert.deepEqual(calculateNetValue(1000, 50, false), {
      grossValue: "1000.00",
      incomeCost: "0.00",
      taxationBase: "1000.00",
      tax: "120.00",
      netValue: "880.00",
      travelAllowance: "57.50",
      finalNetValue: "937.50",
    });
  });

  test("typical game fee, no kilometers", () => {
    const result = calculateNetValue(262, NaN, true);
    assert.equal(result.incomeCost, "52.40");
    assert.equal(result.taxationBase, "210.00");
    assert.equal(result.tax, "25.00");
    assert.equal(result.travelAllowance, "0.00");
    assert.equal(result.finalNetValue, "237.00");
  });

  test("gross value with grosze", () => {
    const result = calculateNetValue(262.5, NaN, false);
    assert.equal(result.grossValue, "262.50");
    assert.equal(result.taxationBase, "263.00"); // 262.50 rounds half-up
    assert.equal(result.tax, "32.00"); // 263 * 12% = 31.56
    assert.equal(result.finalNetValue, "230.50");
  });
});

describe("costs checkbox default (no costs up to 200 zł gross)", () => {
  test("not ticked up to and including 200 zł", () => {
    assert.equal(costsApplyByDefault(100), false);
    assert.equal(costsApplyByDefault(200), false);
  });

  test("ticked above 200 zł", () => {
    assert.equal(costsApplyByDefault(200.01), true);
    assert.equal(costsApplyByDefault(262), true);
  });

  test("not ticked for empty input", () => {
    assert.equal(costsApplyByDefault(NaN), false);
  });

  test("manually ticked at 200 zł: costs still apply (club rule)", () => {
    const result = calculateNetValue(200, NaN, true);
    assert.equal(result.incomeCost, "40.00");
    assert.equal(result.taxationBase, "160.00");
  });

  test("unticked at 200 zł: base = gross, flat 12%", () => {
    const result = calculateNetValue(200, NaN, false);
    assert.equal(result.incomeCost, "0.00");
    assert.equal(result.taxationBase, "200.00");
    assert.equal(result.tax, "24.00");
    assert.equal(result.finalNetValue, "176.00");
  });
});

describe("travel allowance rounding (half-up to full grosze)", () => {
  const cases = [
    [12.3, "14.15"], // 14.145 -> 14.15 (float gave 14.14)
    [33.3, "38.30"], // 38.295 -> 38.30 (float gave 38.29)
    [47.1, "54.17"], // 54.165 -> 54.17 (float gave 54.16)
    [0.1, "0.12"], // 0.115 -> 0.12 (float gave 0.11)
    [12.4, "14.26"], // 14.26 exactly
    [50, "57.50"],
    [0, "0.00"],
  ];

  for (const [km, expected] of cases) {
    test(`${km} km -> ${expected} zł`, () => {
      assert.equal(calculateNetValue(100, km, false).travelAllowance, expected);
    });
  }
});

describe("invalid input", () => {
  test("rejects missing gross value", () => {
    assert.equal(calculateNetValue(NaN, 10, true), undefined);
    assert.equal(alerts.length, 1);
  });

  test("rejects negative gross value", () => {
    assert.equal(calculateNetValue(-100, 10, true), undefined);
    assert.equal(alerts.length, 1);
  });

  test("rejects negative kilometers", () => {
    assert.equal(calculateNetValue(262, -100, true), undefined);
    assert.equal(alerts.length, 1);
  });
});
