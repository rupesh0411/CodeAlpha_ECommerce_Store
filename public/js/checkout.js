// Checkout & Order Processing Module
const Checkout = {
  selectedPayment: 'card',

  init() {
    this.setupEventListeners();
  },

  openModal() {
    if (Cart.items.length === 0) {
      App.toast('Your cart is empty! Please add products before checking out.', 'error');
      return;
    }

    const modal = document.getElementById('checkout-modal');
    if (!modal) return;

    this.populateCustomerDetails();
    this.renderOrderSummary();
    modal.classList.add('open');
  },

  closeModal() {
    const modal = document.getElementById('checkout-modal');
    if (modal) modal.classList.remove('open');
  },

  populateCustomerDetails() {
    if (Auth.isLoggedIn() && Auth.currentUser) {
      const nameInput = document.getElementById('checkout-name');
      const emailInput = document.getElementById('checkout-email');
      if (nameInput) nameInput.value = Auth.currentUser.name;
      if (emailInput) emailInput.value = Auth.currentUser.email;
    }
  },

  renderOrderSummary() {
    const summaryContainer = document.getElementById('checkout-summary-items');
    const totals = Cart.getTotals();

    if (summaryContainer) {
      summaryContainer.innerHTML = Cart.items.map(item => `
        <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; padding: 0.4rem 0;">
          <div style="display: flex; align-items: center; gap: 0.6rem;">
            <img src="${item.image_url}" style="width: 38px; height: 38px; border-radius: 6px; object-fit: cover;">
            <div>
              <p style="font-weight: 700; max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.name}</p>
              <p style="color: var(--text-muted); font-size: 0.75rem;">Qty: ${item.quantity}</p>
            </div>
          </div>
          <span style="font-weight: 700;">$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      `).join('');
    }

    const subtotalEl = document.getElementById('checkout-subtotal');
    const discountEl = document.getElementById('checkout-discount');
    const discountRow = document.getElementById('checkout-discount-row');
    const shippingEl = document.getElementById('checkout-shipping');
    const taxEl = document.getElementById('checkout-tax');
    const totalEl = document.getElementById('checkout-total');

    if (subtotalEl) subtotalEl.textContent = `$${totals.subtotal.toFixed(2)}`;
    if (discountRow && discountEl) {
      if (totals.discount > 0) {
        discountRow.style.display = 'flex';
        discountEl.textContent = `-$${totals.discount.toFixed(2)}`;
      } else {
        discountRow.style.display = 'none';
      }
    }
    if (shippingEl) shippingEl.textContent = totals.shipping === 0 ? 'FREE' : `$${totals.shipping.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `$${totals.tax.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${totals.total.toFixed(2)}`;
  },

  async handleOrderSubmit(e) {
    e.preventDefault();

    const submitBtn = document.getElementById('btn-submit-order');
    const form = document.getElementById('checkout-form');

    const customer_name = document.getElementById('checkout-name').value;
    const customer_email = document.getElementById('checkout-email').value;
    const customer_phone = document.getElementById('checkout-phone').value;
    const shipping_address = document.getElementById('checkout-address').value;
    const city = document.getElementById('checkout-city').value;
    const postal_code = document.getElementById('checkout-zip').value;
    const payment_method = document.querySelector('input[name="payment_method"]:checked')?.value || 'Credit Card';

    if (!customer_name || !customer_email || !shipping_address || !city || !postal_code) {
      App.toast('Please fill out all required shipping fields', 'error');
      return;
    }

    const orderPayload = {
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      city,
      postal_code,
      payment_method,
      promo_code: Cart.promoCode,
      items: Cart.items
    };

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="spin"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
          Processing Order...
        `;
      }

      const res = await API.createOrder(orderPayload);
      const order = res.order;

      // Clear local cart
      Cart.clearCart();
      this.closeModal();

      // Show Order Confirmation Invoice Modal
      this.showOrderConfirmation(order);
      App.toast('Order confirmed successfully!', 'success');
    } catch (err) {
      App.toast(err.message || 'Failed to place order', 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Complete Order & Pay</span>`;
      }
    }
  },

  showOrderConfirmation(order) {
    const modal = document.getElementById('confirmation-modal');
    const content = document.getElementById('confirmation-content');
    if (!modal || !content) return;

    const formattedDate = new Date(order.created_at || Date.now()).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });

    content.innerHTML = `
      <div style="text-align: center; margin-bottom: 2rem;">
        <div style="width: 72px; height: 72px; background: var(--success-bg); color: var(--success); border-radius: var(--radius-full); display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; box-shadow: 0 0 20px rgba(16, 185, 129, 0.25);">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 style="font-size: 1.6rem; font-weight: 800; margin-bottom: 0.35rem;">Thank You for Your Order!</h2>
        <p style="color: var(--text-muted); font-size: 0.9rem;">Order confirmation sent to <strong>${order.customer_email}</strong></p>
        <div style="display: inline-block; background: var(--bg-subtle); border: 1px dashed var(--primary); padding: 0.5rem 1rem; border-radius: var(--radius-md); margin-top: 0.85rem; font-weight: 700; font-family: monospace; font-size: 1rem; color: var(--primary);">
          Order #${order.order_number}
        </div>
      </div>

      <!-- Tracking Status Timeline -->
      <div style="background: var(--bg-subtle); border-radius: var(--radius-lg); padding: 1.25rem; margin-bottom: 1.5rem;">
        <h4 style="font-size: 0.9rem; font-weight: 700; margin-bottom: 1rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary);">Tracking Timeline</h4>
        <div style="display: flex; justify-content: space-between; position: relative;">
          <div style="text-align: center; flex: 1;">
            <div style="width: 28px; height: 28px; border-radius: var(--radius-full); background: var(--success); color: white; display: flex; align-items: center; justify-content: center; margin: 0 auto 0.3rem; font-size: 0.75rem;">✓</div>
            <p style="font-size: 0.75rem; font-weight: 700;">Confirmed</p>
          </div>
          <div style="text-align: center; flex: 1;">
            <div style="width: 28px; height: 28px; border-radius: var(--radius-full); background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; margin: 0 auto 0.3rem; font-size: 0.75rem;">📦</div>
            <p style="font-size: 0.75rem; font-weight: 700;">Processing</p>
          </div>
          <div style="text-align: center; flex: 1;">
            <div style="width: 28px; height: 28px; border-radius: var(--radius-full); background: var(--border); color: var(--text-muted); display: flex; align-items: center; justify-content: center; margin: 0 auto 0.3rem; font-size: 0.75rem;">🚚</div>
            <p style="font-size: 0.75rem; color: var(--text-muted);">Shipped</p>
          </div>
          <div style="text-align: center; flex: 1;">
            <div style="width: 28px; height: 28px; border-radius: var(--radius-full); background: var(--border); color: var(--text-muted); display: flex; align-items: center; justify-content: center; margin: 0 auto 0.3rem; font-size: 0.75rem;">🏠</div>
            <p style="font-size: 0.75rem; color: var(--text-muted);">Delivered</p>
          </div>
        </div>
      </div>

      <!-- Invoice Breakdown -->
      <div style="border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 1.25rem; margin-bottom: 1.5rem;">
        <h4 style="font-size: 0.95rem; font-weight: 700; margin-bottom: 1rem;">Items in Order (${order.items.length})</h4>
        <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1rem;">
          ${order.items.map(item => `
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem;">
              <div style="display: flex; align-items: center; gap: 0.75rem;">
                <img src="${item.image_url}" style="width: 44px; height: 44px; border-radius: 6px; object-fit: cover;">
                <div>
                  <p style="font-weight: 700;">${item.name}</p>
                  <p style="color: var(--text-muted); font-size: 0.75rem;">Qty: ${item.quantity} × $${item.price.toFixed(2)}</p>
                </div>
              </div>
              <span style="font-weight: 700;">$${item.total.toFixed(2)}</span>
            </div>
          `).join('')}
        </div>

        <div style="border-top: 1px solid var(--border); padding-top: 0.85rem; display: flex; flex-direction: column; gap: 0.4rem; font-size: 0.85rem;">
          <div style="display: flex; justify-content: space-between; color: var(--text-secondary);">
            <span>Subtotal</span>
            <span>$${order.subtotal.toFixed(2)}</span>
          </div>
          ${order.discount > 0 ? `
            <div style="display: flex; justify-content: space-between; color: var(--success); font-weight: 600;">
              <span>Promo Discount (${order.promo_code})</span>
              <span>-$${order.discount.toFixed(2)}</span>
            </div>
          ` : ''}
          <div style="display: flex; justify-content: space-between; color: var(--text-secondary);">
            <span>Shipping</span>
            <span>${order.shipping_fee === 0 ? 'FREE' : `$${order.shipping_fee.toFixed(2)}`}</span>
          </div>
          <div style="display: flex; justify-content: space-between; color: var(--text-secondary);">
            <span>Estimated Tax</span>
            <span>$${order.tax.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 1.15rem; font-weight: 800; color: var(--text-primary); border-top: 1px solid var(--border); padding-top: 0.5rem;">
            <span>Total Paid</span>
            <span>$${order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <!-- Shipping & Payment Details -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; font-size: 0.85rem; margin-bottom: 2rem;">
        <div style="background: var(--bg-subtle); padding: 1rem; border-radius: var(--radius-md);">
          <p style="font-weight: 700; margin-bottom: 0.3rem;">Shipping Address</p>
          <p style="color: var(--text-secondary);">${order.customer_name}</p>
          <p style="color: var(--text-secondary);">${order.shipping_address}</p>
          <p style="color: var(--text-secondary);">${order.city}, ${order.postal_code}</p>
        </div>
        <div style="background: var(--bg-subtle); padding: 1rem; border-radius: var(--radius-md);">
          <p style="font-weight: 700; margin-bottom: 0.3rem;">Payment Method</p>
          <p style="color: var(--text-secondary);">${order.payment_method}</p>
          <p style="color: var(--success); font-weight: 700; margin-top: 0.5rem;">Status: Paid ✓</p>
        </div>
      </div>

      <!-- Action Buttons -->
      <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
        <button class="btn-secondary" style="flex: 1;" onclick="window.print()">
          🖨️ Print Invoice Receipt
        </button>
        <a href="orders.html" class="btn-primary" style="flex: 1; text-align: center;">
          View in My Orders →
        </a>
      </div>
    `;

    modal.classList.add('open');
  },

  setupEventListeners() {
    const form = document.getElementById('checkout-form');
    const closeBtn = document.getElementById('checkout-modal-close');
    const confCloseBtn = document.getElementById('confirmation-modal-close');

    if (form) {
      form.addEventListener('submit', (e) => this.handleOrderSubmit(e));
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.closeModal());
    }

    if (confCloseBtn) {
      confCloseBtn.addEventListener('click', () => {
        const confModal = document.getElementById('confirmation-modal');
        if (confModal) confModal.classList.remove('open');
      });
    }

    // Payment method selector tabs
    document.querySelectorAll('input[name="payment_method"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        const cardFields = document.getElementById('card-details-fields');
        const upiFields = document.getElementById('upi-details-fields');

        if (cardFields) cardFields.style.display = e.target.value === 'Credit Card' ? 'block' : 'none';
        if (upiFields) upiFields.style.display = e.target.value === 'UPI / QR' ? 'block' : 'none';
      });
    });
  }
};

window.Checkout = Checkout;
