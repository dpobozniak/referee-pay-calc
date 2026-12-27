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

// Field validation runs here, with Polish messages shown under each field.
// The form has novalidate, so the browser's own pop-ups (in the browser's
// language) don't appear. Returns true when the field is valid.
function validateField(input, messages) {
  const errorElement = document.getElementById(`${input.id}-error`);
  const { validity } = input;
  let message = "";

  if (validity.badInput) {
    message = messages.badInput;
  } else if (validity.valueMissing) {
    message = messages.valueMissing;
  } else if (validity.rangeUnderflow) {
    message = messages.rangeUnderflow;
  } else if (validity.stepMismatch) {
    message = messages.stepMismatch;
  }

  errorElement.textContent = message;
  errorElement.hidden = !message;
  if (message) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
  return !message;
}

const grossMessages = {
  badInput: "Wpisz kwotę jako liczbę, np. 262.",
  valueMissing: "Podaj ekwiwalent brutto.",
  rangeUnderflow: "Kwota nie może być ujemna.",
  stepMismatch: "Kwota może mieć najwyżej jedno miejsce po przecinku.",
};

const kilometersMessages = {
  badInput: "Wpisz liczbę kilometrów, np. 12.",
  valueMissing: "",
  rangeUnderflow: "Liczba kilometrów nie może być ujemna.",
  stepMismatch: "Liczba kilometrów może mieć najwyżej jedno miejsce po przecinku.",
};

formElement.addEventListener("submit", (event) => {
  event.preventDefault();

  const grossValid = validateField(grossInput, grossMessages);
  const kilometersValid = validateField(kilometersInput, kilometersMessages);

  if (!grossValid || !kilometersValid) {
    (grossValid ? kilometersInput : grossInput).focus();
    return;
  }

  const grossValue = parseFloat(grossInput.value);
  const kilometers = parseFloat(kilometersInput.value);

  // Track calculation event (only for valid input)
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

    // Read out by screen readers (role="status" in index.html).
    document.querySelector('[data-element="summary"]').textContent =
      `Razem do wypłaty: ${result.finalNetValue} zł. ` +
      `Podatek: ${result.tax} zł. Dojazd: ${result.travelAllowance} zł.`;
  }
});
