const PRODUCTS = [
  { id: 'A', name: 'Notebook', pricePaise: 1000 },
  { id: 'B', name: 'Backpack', pricePaise: 2500 },
];

const state = {
  qty: { A: 0, B: 0 },
  name: '',
  errors: [],
  orderPlaced: false,
  reference: '',
};

let orderCounter = 1000;

const elements = {
  qty: {
    A: document.querySelector('[data-testid="qty-A"]'),
    B: document.querySelector('[data-testid="qty-B"]'),
  },
  add: {
    A: document.querySelector('[data-testid="add-A"]'),
    B: document.querySelector('[data-testid="add-B"]'),
  },
  remove: {
    A: document.querySelector('[data-testid="remove-A"]'),
    B: document.querySelector('[data-testid="remove-B"]'),
  },
  lineTotal: {
    A: document.querySelector('[data-testid="line-total-A"]'),
    B: document.querySelector('[data-testid="line-total-B"]'),
  },
  orderTotal: document.querySelector('[data-testid="order-total"]'),
  nameInput: document.querySelector('[data-testid="customer-name"]'),
  placeBtn: document.querySelector('[data-testid="place-order"]'),
  errorList: document.querySelector('[data-testid="error-list"]'),
  confirmationRegion: document.querySelector('[data-testid="confirmation-region"]'),
};

function formatPaise(paise) {
  return `₹${(paise / 100).toFixed(2)}`;
}

function sanitizeQty(raw) {
  const trimmed = String(raw).trim();
  if (!/^\d+$/.test(trimmed)) return 0;
  return Math.min(99, parseInt(trimmed, 10));
}

function validate() {
  const errors = [];
  const totalPaise = PRODUCTS.reduce((sum, p) => sum + p.pricePaise * state.qty[p.id], 0);
  if (totalPaise === 0) errors.push('Your cart is empty. Add at least one item.');
  if (state.name.trim() === '') errors.push('Name is required.');
  return errors;
}

function render() {
  let orderTotalPaise = 0;

  for (const product of PRODUCTS) {
    const qty = state.qty[product.id];
    const linePaise = product.pricePaise * qty;
    orderTotalPaise += linePaise;

    if (document.activeElement !== elements.qty[product.id]) {
      elements.qty[product.id].value = String(qty);
    }
    elements.qty[product.id].disabled = state.orderPlaced;
    elements.add[product.id].disabled = state.orderPlaced || qty >= 99;
    elements.remove[product.id].disabled = state.orderPlaced || qty === 0;
    elements.lineTotal[product.id].textContent = formatPaise(linePaise);
  }

  elements.orderTotal.textContent = formatPaise(orderTotalPaise);
  elements.nameInput.disabled = state.orderPlaced;
  elements.placeBtn.disabled = state.orderPlaced;

  elements.errorList.innerHTML = '';
  elements.errorList.hidden = state.errors.length === 0;
  for (const msg of state.errors) {
    const li = document.createElement('li');
    li.dataset.testid = 'error-message';
    li.textContent = msg;
    elements.errorList.appendChild(li);
  }

  elements.confirmationRegion.innerHTML = '';
  if (state.orderPlaced) {
    const box = document.createElement('div');
    box.className = 'confirmation';
    box.dataset.testid = 'order-confirmation';
    box.textContent = `Order confirmed. Reference: ${state.reference}`;
    elements.confirmationRegion.appendChild(box);
  }
}

function placeOrder() {
  if (state.orderPlaced) return; // Guard 1: ignore repeat clicks after order lock
  const errors = validate();
  if (errors.length > 0) {
    state.errors = errors;
    render();
    return;
  }

  state.errors = [];
  state.orderPlaced = true; // Lock state before UI updates
  orderCounter += 1;
  state.reference = `ORD-${orderCounter}`;
  elements.placeBtn.disabled = true; // Guard 2: UI lock against double-click
  render();
}

for (const product of PRODUCTS) {
  elements.add[product.id].addEventListener('click', () => {
    if (state.orderPlaced) return;
    state.qty[product.id] = Math.min(99, state.qty[product.id] + 1);
    render();
  });

  elements.remove[product.id].addEventListener('click', () => {
    if (state.orderPlaced) return;
    state.qty[product.id] = 0;
    render();
  });

  elements.qty[product.id].addEventListener('input', (event) => {
    if (state.orderPlaced) return;
    state.qty[product.id] = sanitizeQty(event.target.value);
    render();
  });

  elements.qty[product.id].addEventListener('change', () => {
    render();
  });
}

elements.nameInput.addEventListener('input', (event) => {
  if (state.orderPlaced) return;
  state.name = event.target.value;
});

elements.placeBtn.addEventListener('click', placeOrder);

render();
