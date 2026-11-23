import { calculateNetValue, costsApplyByDefault } from "./calculate.js";
import { trackCalculation } from "./analytics.js";

const grossInput = document.getElementById("grossValue");
const kilometersInput = document.getElementById("kilometers");
const costsInput = document.getElementById("costs");
const formElement = document.getElementById("form");

// Tick the costs checkbox automatically based on the gross value, until the
// user changes it by hand (some clubs always want costs, whatever the amount).
// "change" fires only for user clicks, not for the programmatic update below.
let costsSetManually = false;

costsInput.addEventListener("change", () => {
  costsSetManually = true;
});

grossInput.addEventListener("input", () => {
  if (!costsSetManually) {
    costsInput.checked = costsApplyByDefault(parseFloat(grossInput.value));
  }
});

formElement.addEventListener("submit", (event) => {
  event.preventDefault();

  const grossValue = parseFloat(grossInput.value);
  const kilometers = parseFloat(kilometersInput.value);

  // Track calculation event
  trackCalculation(grossValue, kilometers, costsInput.checked);

  const result = calculateNetValue(grossValue, kilometers, costsInput.checked);

  if (result) {
    document.querySelector('[data-element="position1"]').textContent =
      result.grossValue;
    document.querySelector('[data-element="position2"]').textContent =
      result.incomeCost;
    document.querySelector('[data-element="position3"]').textContent =
      result.taxationBase;
    document.querySelector('[data-element="position4"]').textContent =
      result.tax;
    document.querySelector('[data-element="position5"]').textContent =
      result.netValue;
    document.querySelector('[data-element="position6"]').textContent =
      result.travelAllowance;
    document.querySelector('[data-element="position7"]').textContent =
      result.finalNetValue;
  }
});
