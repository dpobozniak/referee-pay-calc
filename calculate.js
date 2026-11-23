import {
  COST_OF_INCOME,
  NO_COSTS_LIMIT,
  TAX_RATE,
  TRAVEL_ALLOWANCE_RATE,
} from "./consts.js";

// Bills up to 200 zł gross have no costs of income (taxation base = gross),
// so the "include costs" checkbox is ticked by default only above that limit.
export function costsApplyByDefault(grossValue) {
  return grossValue > NO_COSTS_LIMIT;
}

export function calculateNetValue(grossValue, kilometers, countCosts) {
  if (isNaN(grossValue) || grossValue < 0) {
    alert("Please enter a valid gross value.");
    return;
  }

  if (kilometers < 0) {
    alert("Please enter a valid number of kilometers.");
    return;
  }

  // Step 1: Gross value is the input value
  const position1 = grossValue;

  // Step 2: Calculate 20% of the gross value (cost of obtaining income)
  const position2 = countCosts ? position1 * COST_OF_INCOME : 0;

  // Step 3: Taxation base (round down or up)
  const position3 = Math.round(position1 - position2);

  // Step 4: Tax (12% of taxation base) - round the tax value
  const position4 = Math.round(position3 * TAX_RATE);

  // Step 5: Net value (gross - tax)
  const position5 = position1 - position4;

  // Step 6: Travel allowance (kilometers * 1.15) - only if kilometers are provided
  const position6 = isNaN(kilometers) ? 0 : calculateTravelAllowance(kilometers);

  // Step 7: Final net value (net value + travel allowance)
  const position7 = position5 + position6;

  return {
    grossValue: position1.toFixed(2),
    incomeCost: position2.toFixed(2),
    taxationBase: position3.toFixed(2),
    tax: position4.toFixed(2),
    netValue: position5.toFixed(2),
    travelAllowance: position6.toFixed(2),
    finalNetValue: position7.toFixed(2),
  };
}

// Kilometers * rate, rounded half-up to full grosze.
// Computed on integers (tenths of a km, grosze) because floating point
// can't represent values like 14.145 exactly and would round them down.
// Assumes kilometers have at most one decimal place (input step="0.1").
function calculateTravelAllowance(kilometers) {
  const tenthsOfKm = Math.round(kilometers * 10);
  const rateInGrosze = Math.round(TRAVEL_ALLOWANCE_RATE * 100);
  const grosze = Math.round((tenthsOfKm * rateInGrosze) / 10);
  return grosze / 100;
}
