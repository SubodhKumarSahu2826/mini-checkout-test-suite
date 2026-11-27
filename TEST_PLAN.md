# Test Plan — Mini Checkout

## 1. Scope

**In scope:**
- Single-page checkout UI and client-side state (`index.html`, `style.css`, `app.js`)
- Product catalog with fixed prices: Product A (₹10.00) and Product B (₹25.00)
- Adding items, removing items (clears line quantity to 0), and updating quantities (whole numbers 0–99; invalid values corrected to 0)
- Real-time line total and order total calculation in integer paise (INR)
- Required customer name validation (including spaces-only input) and empty-cart validation
- Preserving entered quantities and customer name when validation fails
- Order confirmation message with reference (`ORD-1001`) and post-order cart locking
- Double-click protection on **Place Order**

**Out of scope:**
- Payment gateway processing, backend APIs, database persistence, authentication, security penetration testing, and load/performance testing.

---

## Environment

- **OS:** `Darwin Subodhs-MacBook-Air.local 27.0.0 Darwin Kernel Version 27.0.0: Tue Aug 11 21:02:16 PDT 2026; root:xnu-13432.1.9~1/RELEASE_ARM64_T8112 arm64`
- **Node version:** `v24.19.0`
- **npm version:** `11.17.0`
- **Playwright version:** `Version 1.65.1`
- **Browser:** Chromium via Playwright
- **Date:** `2026-11-27`
- **Commands used:** `npm install`, `npx playwright install chromium`, `npm test`

---

## 2. Prioritised Risk Table

| Risk | Likelihood | Impact | Priority | Covered By |
| --- | --- | --- | --- | --- |
| Wrong order total calculation | Medium | High | 1 | Automated (`quantity change updates the exact total`) |
| Duplicate order from rapid double-click | Medium | High | 2 | Automated (`double click places only one order`) + Manual |
| Empty cart can be checked out | Medium | High | 3 | Automated (`empty cart blocks checkout`) + Manual |
| Customer input lost after validation error | Medium | Medium | 4 | Automated (`input is preserved after validation error`) |
| Blank or spaces-only name accepted | Low | Medium | 5 | Automated (`missing name blocks checkout`, `spaces-only name blocks checkout`) + Manual |
| Invalid quantity (negative or non-numeric) | Low | Medium | 6 | Automated (`typing a negative quantity keeps the total at zero`) + Manual |
| Remove leaves a wrong total | Low | Medium | 7 | Automated (`remove clears the line and updates the total`) + Manual |

---

## 3. Manual Test Log

Executed in Chromium against the local `http-server` build (`http://127.0.0.1:3000`) after the `DEF-001` fix.

| Test | Steps | Expected Result | Actual Result | Status | Screenshot |
| --- | --- | --- | --- | --- | --- |
| Empty cart checkout | Load page with quantities at 0, enter `"Test User"`, click **Place Order** | Error `"Your cart is empty. Add at least one item."` shown; no confirmation | Error `"Your cart is empty. Add at least one item."` displayed; 0 confirmations | Pass | `evidence/manual-empty-cart.png` |
| Rapid double-click | Add Product A, enter `"Rapid Clicker"`, double-click **Place Order** | Single confirmation with `ORD-1001`; button disabled | 1 confirmation `"Order confirmed. Reference: ORD-1001"`; button disabled | Pass | `evidence/manual-rapid-double-click.png` |
| Spaces-only name | Add Product B, enter `"     "` (5 spaces) in name, click **Place Order** | Error `"Name is required."` shown; entered spaces preserved; no confirmation | Error `"Name is required."` displayed; input length remained 5; 0 confirmations | Pass | `evidence/manual-spaces-name.png` |
| Negative quantity | Click Product A quantity input, type `"-5"` sequentially with keyboard, blur input | Quantity resets to `0`; line total and order total remain `₹0.00` | Quantity reset to `0`; line total `₹0.00`; order total `₹0.00` | Pass | `evidence/manual-negative-qty.png` |
| Remove all items | Add Product A and Product B (`₹35.00`), click **Remove** on both, enter `"Removed User"`, click **Place Order** | Total drops to `₹0.00`, Remove buttons disable, checkout blocked with empty-cart error | Mid total `₹35.00` dropped to `₹0.00`; both Remove buttons disabled; empty-cart error shown | Pass | `evidence/manual-remove-all.png` |

---

## 4. Defects

- **ID:** `DEF-001`
- **Title:** Typing `"-5"` sequentially into quantity input results in quantity `5` instead of `0`
- **Severity:** Low
- **Steps to reproduce:**
  1. Open the checkout page (`qty-A` starts at `"0"`).
  2. Click into Product A's quantity input.
  3. Type `"-5"` sequentially (`-`, then `5`).
- **Expected result:** Quantity stays `0`, line total stays `₹0.00`, and order total stays `₹0.00`.
- **Actual result:** Typing `"-"` into `"0"` caused `render()` to immediately rewrite the focused input back to `"0"`, so typing `"5"` next produced `"05"` (`5`), setting line total and order total to `₹50.00`.
- **Evidence:** `evidence/defect-typed-negative-qty.png`
- **How found:** by typing -5 one key at a time. Playwright's fill() sets the whole value at once and would not expose this. The screenshot shows the pre-fix behaviour; with the fix in place the same steps now give 0, and the regression test covers it.
- **Fixed:** Updated `render()` in `app.js` to skip rewriting `elements.qty[id].value` while that input is focused (`document.activeElement !== elements.qty[id]`), and added a `change` listener to normalize the displayed value on blur. Verified by regression test `typing a negative quantity keeps the total at zero`.

---

## 5. Test Effectiveness Check (Mutation Results)

Each fault was temporarily injected into `app.js`, verified with `npm test`, and reverted:

| Mutation | Test(s) That Failed | Result |
| --- | --- | --- |
| `pricePaise` `2500` -> `2400` | `quantity change updates the exact total` | Caught (`Expected: "₹50.00"`, `Received: "₹48.00"`) |
| Delete `'Name is required.'` check in `validate()` | `missing name blocks checkout`, `spaces-only name blocks checkout`, `input is preserved after validation error` | Caught (3 failed) |
| Delete `'Your cart is empty.'` check in `validate()` | `empty cart blocks checkout`, `input is preserved after validation error`, `typing a negative quantity keeps the total at zero` | Caught (3 failed) |
| Remove `orderPlaced` guard & disabled locks in `placeOrder()` / `render()` | `double click places only one order` | Caught (`Expected: "...ORD-1001"`, `Received: "...ORD-1002"`) |
| Clear `elements.nameInput.value = ''` on error in `placeOrder()` | `input is preserved after validation error` | Caught (`Expected: "Alan Turing"`, `Received: ""`) |

---

## 6. Results Summary

- **Automated Playwright Suite (`tests/checkout.spec.js`):** 9 / 9 passed across 3 consecutive runs (**3.3s**, **1.7s**, **1.7s**), 0 failed, 0 retries (`retries: 0`), 0 flaky.
  - Required (3): `successful checkout shows confirmation`, `missing name blocks checkout`, `quantity change updates the exact total`
  - Bonus (6): `empty cart blocks checkout`, `double click places only one order`, `spaces-only name blocks checkout`, `input is preserved after validation error`, `typing a negative quantity keeps the total at zero`, `remove clears the line and updates the total`
- **Manual Testing:** 5 / 5 passed after the `DEF-001` fix.
- **Evidence:** Screenshots and a copy of the Playwright HTML report are stored in `evidence/`.

---

## Known limitations

- Tested in Chromium only.
- The order reference is a client-side counter that restarts at ORD-1001 on each page load; a real system would generate it on the server.
- Validation messages stay visible until the next Place Order click, even after the customer fixes the problem.
- After an order is confirmed the page stays locked; there is no "start a new order" flow (reload to begin again).
- Cart contents are not saved across page reloads.
