# Mini Checkout & Browser Test Suite

A single-page checkout web app in plain HTML, CSS, and vanilla JavaScript paired with a Playwright end-to-end test suite and test plan.

## Requirements Checklist

| # | Requirement | Status | Implementation |
| --- | --- | --- | --- |
| 1a | Single-page checkout | Covered | `index.html` |
| 1b | Two synthetic products with fixed prices | Covered | Product A `₹10.00`, Product B `₹25.00` (`app.js`) |
| 1c | Add or remove items | Covered | Add and Remove buttons per product (Remove sets that product's quantity to 0; it clears the line) |
| 1d | Change quantities | Covered | Quantity input (`0`–`99`, invalid input corrected to `0`) |
| 1e | Line totals and order total update | Covered | Recalculated on every input or button change |
| 1f | One required field (name) | Covered | `Full Name *` input |
| 1g | Confirmation with a reference on success | Covered | `Order confirmed. Reference: ORD-1001` |
| 2a | Block checkout when cart is empty | Covered | `"Your cart is empty. Add at least one item."` |
| 2b | Block checkout when name is blank (or spaces-only) | Covered | `"Name is required."` |
| 2c | Clear validation message | Covered | Alert list showing one message per error |
| 2d | Preserve what the customer entered | Covered | Quantities and name remain intact on validation errors |
| 2e | Double-click Place Order = one confirmation | Covered | `orderPlaced` flag + disabled button + locked cart |
| 3 | Automated browser tests | Covered | 9 Playwright tests (3 required + 6 bonus) in `tests/checkout.spec.js` |
| 4 | Test plan and manual testing | Covered | [TEST_PLAN.md](TEST_PLAN.md) + screenshots in `evidence/` |

See [Known limitations](TEST_PLAN.md#known-limitations) in TEST_PLAN.md.

## Prerequisites

- **Node.js 18+** (includes `npm`)

## Run the App

```bash
npm install
npm start
```

Open the printed URL (for example, `http://127.0.0.1:3000`) in your browser.

## Run the Tests

Install Playwright's Chromium browser once:

```bash
npx playwright install chromium
```

Run the test suite (starts `http-server` automatically via `playwright.config.js`):

```bash
npm test
```

If port 3000 is already in use, stop the other process first; otherwise the tests would hit the wrong app.

## Automated Tests

| Test name | What it proves |
| --- | --- |
| `successful checkout shows confirmation` | Adding an item and entering a name confirms the order with an `ORD-` reference and hides errors |
| `missing name blocks checkout` | Checkout is blocked with `"Name is required."` and no confirmation when name is empty |
| `quantity change updates the exact total` | Updating Product A (`3`) and Product B (`2`) calculates exact line totals (`₹30.00`, `₹50.00`) and order total (`₹80.00`) |
| `empty cart blocks checkout` | Checkout is blocked with `"Your cart is empty. Add at least one item."` and no confirmation when cart is empty |
| `double click places only one order` | Rapid double-click produces a single confirmation (`Order confirmed. Reference: ORD-1001`) and disables checkout controls |
| `spaces-only name blocks checkout` | Spaces-only input is treated as blank, displaying `"Name is required."` with no confirmation |
| `input is preserved after validation error` | Customer name and cart quantities remain intact after validation errors |
| `typing a negative quantity keeps the total at zero` | Typing `"-5"` sequentially keeps the order total at `₹0.00` and blocks checkout as an empty cart |
| `remove clears the line and updates the total` | Clicking **Remove** on Product A sets its line total to `₹0.00` while keeping Product B (`₹25.00`) in the order total (`₹25.00`) |

## View the Test Report

```bash
npx playwright show-report
```

A copy of the HTML report and manual test screenshots are also saved under `evidence/`.

## Manual Test Steps

1. **Empty cart:** Open the app, leave quantities at `0`, enter a name, and click **Place Order**. Confirm `"Your cart is empty. Add at least one item."` appears and no confirmation is shown.
2. **Rapid double-click:** Add Product A, enter a name, and rapidly double-click **Place Order**. Confirm only one confirmation (`ORD-1001`) appears and controls are locked.
3. **Spaces-only name:** Add an item, type spaces only into **Full Name**, and click **Place Order**. Confirm `"Name is required."` appears and spaces remain in the field.
4. **Negative quantity:** Click into a quantity field and type `-5` one key at a time (do not paste); after clicking away verify it shows `0` with `₹0.00` totals.
5. **Remove all items:** Add both products, click **Remove** on each, and verify total returns to `₹0.00` and checkout is blocked.

## Folder Structure

```text
mini-checkout-test-suite/
├── index.html                   Single-page checkout markup
├── style.css                    Minimal layout and status styles
├── app.js                       State, validation, rendering, and guards
├── tests/
│   ├── pages/checkout.page.js   Page Object encapsulating test selectors
│   └── checkout.spec.js         9 automated Playwright tests (3 required + 6 bonus)
├── playwright.config.js         Playwright config with webServer and HTML reporter
├── package.json                 Scripts and devDependencies
├── TEST_PLAN.md                 Scope, risk table, manual log, defects, summary
├── README.md                    Setup, run, test, and manual instructions
└── evidence/                    Manual screenshots and Playwright HTML report
```

See [TEST_PLAN.md](TEST_PLAN.md) for the prioritised risk table, manual test log, defects status, and test results.

## Design Decisions

- **Integer paise:** Product prices (`1000`, `2500`) and totals are calculated in integer paise and formatted to INR (`₹`) only on render, preventing floating-point rounding bugs.
- **Single state:** One `state` object holds cart quantities, customer name, errors, and `orderPlaced`, with one `render()` function updating the DOM from that source of truth.
- **Double-click guard:** `placeOrder()` enforces both a logic-level `state.orderPlaced` guard and immediate UI disabling (`placeBtn.disabled = true` plus locked cart controls). The automated test exercises the UI lock; the mutation check in TEST_PLAN.md removes both layers together.
- **`data-testid` selectors:** Every interactive control, total, error list, and confirmation uses `data-testid` attributes so tests stay decoupled from CSS and layout changes.
