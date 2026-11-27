const { test, expect } = require('@playwright/test');
const { CheckoutPage } = require('./pages/checkout.page');

test.describe('Mini Checkout', () => {
  test('successful checkout shows confirmation', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();

    await checkout.addProduct('A');
    await checkout.enterName('Ada Lovelace');
    await checkout.placeOrder();

    await expect(checkout.confirmation).toBeVisible();
    await expect(checkout.confirmation).toContainText(/ORD-\d+/);
    await expect(checkout.errorList).toBeHidden();
  });

  test('missing name blocks checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();

    await checkout.addProduct('A');
    await checkout.placeOrder();

    await expect(checkout.errorList).toBeVisible();
    await expect(checkout.errorMessages).toHaveText(['Name is required.']);
    await expect(checkout.confirmation).toHaveCount(0);
  });

  test('quantity change updates the exact total', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();

    await checkout.setQuantity('A', 3);
    await checkout.setQuantity('B', 2);

    await expect(checkout.lineTotal('A')).toHaveText('₹30.00');
    await expect(checkout.lineTotal('B')).toHaveText('₹50.00');
    await expect(checkout.orderTotal).toHaveText('₹80.00');
  });

  test('empty cart blocks checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();

    await checkout.enterName('Ada Lovelace');
    await checkout.placeOrder();

    await expect(checkout.errorList).toBeVisible();
    await expect(checkout.errorMessages).toHaveText([
      'Your cart is empty. Add at least one item.',
    ]);
    await expect(checkout.confirmation).toHaveCount(0);
  });

  test('double click places only one order', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();

    await checkout.addProduct('B');
    await checkout.enterName('Grace Hopper');
    await checkout.doubleClickPlaceOrder();

    await expect(checkout.confirmation).toHaveCount(1);
    await expect(checkout.confirmation).toBeVisible();
    await expect(checkout.confirmation).toHaveText('Order confirmed. Reference: ORD-1001');
    await expect(checkout.placeOrderBtn).toBeDisabled();
    await expect(checkout.qtyInput('B')).toBeDisabled();
  });

  test('spaces-only name blocks checkout', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();

    await checkout.addProduct('A');
    await checkout.enterName('   ');
    await checkout.placeOrder();

    await expect(checkout.errorMessages).toHaveText(['Name is required.']);
    await expect(checkout.confirmation).toHaveCount(0);
  });

  test('input is preserved after validation error', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();

    await checkout.enterName('Alan Turing');
    await checkout.placeOrder();

    await expect(checkout.errorList).toBeVisible();
    await expect(checkout.nameInput).toHaveValue('Alan Turing');

    await checkout.setQuantity('A', 2);
    await checkout.enterName('');
    await checkout.placeOrder();

    await expect(checkout.errorMessages).toHaveText(['Name is required.']);
    await expect(checkout.qtyInput('A')).toHaveValue('2');
    await expect(checkout.orderTotal).toHaveText('₹20.00');
  });

  test('typing a negative quantity keeps the total at zero', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();

    await checkout.qtyInput('A').click();
    await checkout.qtyInput('A').pressSequentially('-5');
    await checkout.enterName('Ada Lovelace');
    await checkout.placeOrder();

    await expect(checkout.orderTotal).toHaveText('₹0.00');
    await expect(checkout.errorMessages).toHaveText([
      'Your cart is empty. Add at least one item.',
    ]);
    await expect(checkout.confirmation).toHaveCount(0);
  });

  test('remove clears the line and updates the total', async ({ page }) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();

    await checkout.addProduct('A');
    await checkout.addProduct('B');
    await expect(checkout.orderTotal).toHaveText('₹35.00');

    await page.getByTestId('remove-A').click();

    await expect(checkout.lineTotal('A')).toHaveText('₹0.00');
    await expect(checkout.lineTotal('B')).toHaveText('₹25.00');
    await expect(checkout.orderTotal).toHaveText('₹25.00');
  });
});
