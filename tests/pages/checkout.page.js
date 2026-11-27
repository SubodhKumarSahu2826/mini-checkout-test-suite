class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.orderTotal = page.getByTestId('order-total');
    this.nameInput = page.getByTestId('customer-name');
    this.placeOrderBtn = page.getByTestId('place-order');
    this.errorList = page.getByTestId('error-list');
    this.errorMessages = page.getByTestId('error-message');
    this.confirmation = page.getByTestId('order-confirmation');
  }

  async open() {
    await this.page.goto('/');
  }

  qtyInput(productId) {
    return this.page.getByTestId(`qty-${productId}`);
  }

  lineTotal(productId) {
    return this.page.getByTestId(`line-total-${productId}`);
  }

  async addProduct(productId) {
    await this.page.getByTestId(`add-${productId}`).click();
  }

  async setQuantity(productId, quantity) {
    await this.qtyInput(productId).fill(String(quantity));
  }

  async enterName(name) {
    await this.nameInput.fill(name);
  }

  async placeOrder() {
    await this.placeOrderBtn.click();
  }

  async doubleClickPlaceOrder() {
    await this.placeOrderBtn.dblclick();
  }
}

module.exports = { CheckoutPage };
