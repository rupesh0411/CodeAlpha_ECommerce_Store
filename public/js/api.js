// API Service for CodeAlpha E-Commerce Store
const API = {
  baseUrl: '/api',

  getHeaders() {
    const token = localStorage.getItem('codealpha_token');
    const headers = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  },

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...(options.headers || {})
      }
    };

    try {
      const res = await fetch(url, config);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || `API Error: ${res.statusText}`);
      }
      return data;
    } catch (err) {
      console.error(`API Fetch Error [${endpoint}]:`, err);
      throw err;
    }
  },

  // Auth Endpoints
  login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },

  register(name, email, password) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
  },

  getProfile() {
    return this.request('/auth/me');
  },

  // Products Endpoints
  getProducts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/products?${query}`);
  },

  getProductById(id) {
    return this.request(`/products/${id}`);
  },

  getCategories() {
    return this.request('/products/categories');
  },

  addReview(productId, reviewData) {
    return this.request(`/products/${productId}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData)
    });
  },

  // Orders Endpoints
  createOrder(orderData) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
  },

  getMyOrders() {
    return this.request('/orders/my-orders');
  },

  getOrderByNumber(orderNumber) {
    return this.request(`/orders/${orderNumber}`);
  }
};

window.API = API;
