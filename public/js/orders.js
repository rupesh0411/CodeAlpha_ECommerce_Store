// Customer Orders & Invoice Tracking Module
const Orders = {
  ordersList: [],

  async init() {
    this.setupEventListeners();
    await this.loadOrders();
  },

  async loadOrders() {
    const listContainer = document.getElementById('orders-list-container');
    const guestNotice = document.getElementById('guest-orders-notice');
    if (!listContainer) return;

    if (!Auth.isLoggedIn()) {
      if (guestNotice) guestNotice.style.display = 'block';
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 3rem 1rem; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-xl);">
          <div style="font-size: 3rem; margin-bottom: 1rem;">📦</div>
          <h3 style="font-size: 1.3rem; font-weight: 800; margin-bottom: 0.5rem;">Track Your Order or Sign In</h3>
          <p style="color: var(--text-muted); max-width: 440px; margin: 0 auto 1.5rem; font-size: 0.9rem;">
            Sign in to view your complete order history, or enter your Order Tracking ID below.
          </p>
          <button class="btn-primary" onclick="Auth.openAuthModal('login')">Sign In to Account</button>
        </div>
      `;
      return;
    }

    if (guestNotice) guestNotice.style.display = 'none';

    try {
      listContainer.innerHTML = `<p style="text-align:center; padding: 2rem; color: var(--text-muted);">Loading your orders...</p>`;
      const res = await API.getMyOrders();
      this.ordersList = res.orders || [];
      this.renderOrders();
    } catch (err) {
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--danger);">
          <p>Failed to load orders: ${err.message}</p>
        </div>
      `;
    }
  },

  renderOrders() {
    const listContainer = document.getElementById('orders-list-container');
    if (!listContainer) return;

    if (this.ordersList.length === 0) {
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 4rem 1rem; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-xl);">
          <div style="font-size: 3rem; margin-bottom: 1rem;">🛒</div>
          <h3 style="font-size: 1.3rem; font-weight: 800; margin-bottom: 0.5rem;">No Orders Placed Yet</h3>
          <p style="color: var(--text-muted); margin-bottom: 1.5rem; font-size: 0.9rem;">When you complete a purchase, your order history and receipt will appear here.</p>
          <a href="index.html" class="btn-primary">Start Shopping</a>
        </div>
      `;
      return;
    }

    listContainer.innerHTML = this.ordersList.map(order => {
      const orderDate = new Date(order.created_at || Date.now()).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric'
      });

      return `
        <div class="order-card" style="background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 1.75rem; margin-bottom: 1.5rem; box-shadow: var(--shadow-sm);">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; padding-bottom: 1.25rem; border-bottom: 1px solid var(--border); margin-bottom: 1.25rem;">
            <div>
              <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.25rem;">
                <span style="font-weight: 800; font-family: monospace; font-size: 1.1rem; color: var(--primary);">#${order.order_number}</span>
                <span style="background: var(--success-bg); color: var(--success); font-weight: 700; font-size: 0.75rem; padding: 0.2rem 0.6rem; border-radius: var(--radius-full);">
                  ${order.status}
                </span>
              </div>
              <p style="font-size: 0.85rem; color: var(--text-muted);">Placed on ${orderDate} • Paid via ${order.payment_method}</p>
            </div>
            <div style="text-align: right;">
              <span style="font-size: 1.35rem; font-weight: 800; color: var(--text-primary);">$${order.total.toFixed(2)}</span>
              <p style="font-size: 0.8rem; color: var(--text-muted);">${order.items.length} items</p>
            </div>
          </div>

          <!-- Items Preview Grid -->
          <div style="display: flex; flex-direction: column; gap: 0.85rem; margin-bottom: 1.5rem;">
            ${order.items.map(item => `
              <div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.9rem;">
                <div style="display: flex; align-items: center; gap: 0.85rem;">
                  <img src="${item.image_url}" style="width: 46px; height: 46px; border-radius: var(--radius-sm); object-fit: cover;">
                  <div>
                    <h5 style="font-weight: 700;">${item.name}</h5>
                    <p style="color: var(--text-muted); font-size: 0.8rem;">Qty: ${item.quantity} × $${item.price.toFixed(2)}</p>
                  </div>
                </div>
                <span style="font-weight: 700;">$${item.total.toFixed(2)}</span>
              </div>
            `).join('')}
          </div>

          <!-- Actions -->
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; border-top: 1px solid var(--border); padding-top: 1.25rem;">
            <p style="font-size: 0.85rem; color: var(--text-secondary);">
              📍 Shipping to: <strong>${order.customer_name}</strong> (${order.city}, ${order.postal_code})
            </p>
            <div style="display: flex; gap: 0.75rem;">
              <button class="btn-secondary" style="font-size: 0.85rem; padding: 0.5rem 1rem;" onclick="Orders.viewInvoice('${order.order_number}')">
                🧾 View Invoice
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  async viewInvoice(orderNumber) {
    try {
      const res = await API.getOrderByNumber(orderNumber);
      Checkout.showOrderConfirmation(res.order);
    } catch (err) {
      App.toast(err.message || 'Could not fetch order details', 'error');
    }
  },

  async trackSpecificOrder(orderNumber) {
    const cleanNum = orderNumber.trim();
    if (!cleanNum) {
      App.toast('Please enter an order number (e.g. CA-XXXXX)', 'error');
      return;
    }

    try {
      const res = await API.getOrderByNumber(cleanNum);
      Checkout.showOrderConfirmation(res.order);
    } catch (err) {
      App.toast(`Order "${cleanNum}" was not found. Please verify the order number.`, 'error');
    }
  },

  setupEventListeners() {
    const trackForm = document.getElementById('order-tracking-form');
    if (trackForm) {
      trackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('track-order-input');
        if (input) this.trackSpecificOrder(input.value);
      });
    }
  }
};

window.Orders = Orders;
