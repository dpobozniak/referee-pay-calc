# Referee Pay Calculator (Kalkulator ekwiwalentu sędziowskiego)

## Overview

A web app that helps ice hockey referees calculate the net payout for a game from the gross referee fee (_ekwiwalent sędziowski_). Enter the gross amount and, optionally, the distance travelled. The app shows each step of the calculation in a table: costs of obtaining income, taxation base, tax, net value, travel allowance and the final amount to be paid out.

The interface is in Polish. The app is built with plain HTML, CSS and JavaScript (ES modules), with no build step and no dependencies.

<img width="366" alt="Screenshot 2024-09-29 at 11 53 53" src="https://github.com/user-attachments/assets/8d3718b4-a2fb-4eea-8b4c-2b1f974b179b">

## Features

- Input fields for **gross value** (required) and **kilometers** (optional).
- A checkbox to include **costs of obtaining income** (_koszty uzyskania przychodu_, KUP). It is ticked automatically for bills above 200 zł gross and left unticked up to 200 zł (see [Calculation details](#calculation-details)). You can always change it by hand, for example for clubs that always apply costs.
- A results table with every step of the calculation.
- Calculation logic in a separate module with automated tests.

## Installation and Setup

### Prerequisites

- A local web server. Opening `index.html` directly from disk (`file://`) does not work, because browsers block ES modules loaded from local files.
- Node.js 18 or newer, only if you want to run the tests or use `serve`.

### Steps

1. **Clone the repository**:

   ```bash
   git clone https://github.com/dpobozniak/referee-pay-calc.git
   cd referee-pay-calc
   ```

2. **Start a local server** (pick one):

   - **Node.js** (nothing to install permanently):

     ```bash
     npx serve
     ```

     or with pnpm: `pnpm dlx serve`. Open the address it prints, usually `http://localhost:3000`.

   - **Python 3**:

     ```bash
     python3 -m http.server 8000
     ```

     Open `http://localhost:8000`.

   - **VS Code Live Server**: right-click `index.html` and select **"Open with Live Server"**.

## Usage

1. Open the app in your browser.
2. Enter the gross referee fee (**Ekwiwalent sędziowski brutto**).
3. Optionally, enter the number of kilometers (**Ilość kilometrów**).
4. Check the costs checkbox (**Uwzględnij koszty uzyskania przychodu**). It is set for you based on the amount, but you can change it.
5. Click **Oblicz**. The results appear in the table below the form.

## Tests

The calculation has automated tests that use Node's built-in test runner:

```bash
npm test
```

(or `pnpm test`, or simply `node --test`).

## Project Structure

- `index.html`: the page structure, in Polish.
- `styles.css`: styles.
- `script.js`: handles the form, ticks the costs checkbox automatically and shows the results.
- `calculate.js`: the calculation logic, with no dependencies on the page.
- `calculate.test.js`: tests for `calculate.js`.
- `consts.js`: rates and limits (costs 20%, tax 12%, travel 1.15 zł per km, 200 zł limit).
- `analytics.js`: sends a Google Analytics event for each calculation.
- `favicon.svg`: the app icon.

## Calculation Details

1. **Gross value**: the amount entered.
2. **Costs of obtaining income**: 20% of the gross value if the checkbox is ticked, otherwise 0.
3. **Taxation base**: gross value minus costs, rounded to a whole zloty (0.50 rounds up).
4. **Tax**: 12% of the taxation base, rounded to a whole zloty.
5. **Net value**: gross value minus tax.
6. **Travel allowance**: kilometers × 1.15 zł, rounded half up to a full grosz. The calculation is done in whole tenths of a kilometer and whole grosze, because ordinary floating point numbers would round values such as 14.145 down instead of up. Kilometers are expected with at most one decimal place.
7. **Final amount**: net value plus travel allowance (if kilometers are provided).

### Costs of obtaining income and the 200 zł limit

For a bill of up to and including 200 zł gross, the costs of obtaining income are 0 and the taxation base equals the gross amount (a flat 12% on the full amount). Above 200 zł, the 20% costs apply. The checkbox follows this rule automatically while you type the gross amount, until you click it yourself. After that, your choice is kept, and the calculation always follows the checkbox exactly.

The 200 zł limit applies to the amount of a single contract, not to each game. If one contract covers several games and exceeds 200 zł, the 20% costs apply, and you need to tick the checkbox yourself.

## Example

If you enter a **gross value** of `1000` and **kilometers** of `50`, the costs checkbox is ticked automatically and the app calculates:

- **Gross value**: `1000.00`
- **Costs of obtaining income**: `200.00`
- **Taxation base**: `800.00`
- **Tax (12%)**: `96.00`
- **Net value**: `904.00`
- **Travel allowance**: `57.50`
- **Final amount**: `961.50`

With the checkbox unticked, the same input gives a taxation base of `1000.00`, a tax of `120.00` and a final amount of `937.50`.

## Analytics

The page includes Google Analytics and sends an event for each calculation.
