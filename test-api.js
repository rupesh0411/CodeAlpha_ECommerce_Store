// Automated Test Script for CodeAlpha E-Commerce Store
const http = require('http');

const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}/api`;

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${BASE_URL}${path}`);
    const reqOptions = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);

    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Starting API Automated Test Suite...\n');
  let passed = 0;
  let total = 0;

  async function test(name, fn) {
    total++;
    process.stdout.write(`• Testing: ${name}... `);
    try {
      await fn();
      console.log('✅ PASSED');
      passed++;
    } catch (err) {
      console.log(`❌ FAILED: ${err.message}`);
    }
  }

  // 1. Health check
  await test('Server Health Check', async () => {
    const res = await request('/health');
    if (res.status !== 200 || res.body.status !== 'healthy') {
      throw new Error(`Expected status 200 and healthy, got ${res.status}`);
    }
  });

  // 2. Fetch Products
  let sampleProduct;
  await test('GET /api/products (List products & category count)', async () => {
    const res = await request('/products');
    if (res.status !== 200 || !Array.isArray(res.body.products) || res.body.products.length === 0) {
      throw new Error(`Expected products array, got: ${JSON.stringify(res.body)}`);
    }
    sampleProduct = res.body.products[0];
  });

  // 3. Filter by Category
  await test('GET /api/products?category=Audio (Filter by Category)', async () => {
    const res = await request('/products?category=Audio');
    if (res.status !== 200 || !res.body.products.every(p => p.category === 'Audio')) {
      throw new Error('All products returned must belong to Audio category');
    }
  });

  // 4. Search Products
  await test('GET /api/products?search=Sony (Search Debounce endpoint)', async () => {
    const res = await request('/products?search=Sony');
    if (res.status !== 200 || res.body.products.length === 0) {
      throw new Error('Search query for "Sony" should return matching products');
    }
  });

  // 5. Get Single Product
  await test(`GET /api/products/${sampleProduct.id} (Product details & reviews)`, async () => {
    const res = await request(`/products/${sampleProduct.id}`);
    if (res.status !== 200 || res.body.product.id !== sampleProduct.id) {
      throw new Error(`Product detail mismatch for ID ${sampleProduct.id}`);
    }
  });

  // 6. User Login with Demo Account
  let authToken;
  await test('POST /api/auth/login (Demo login)', async () => {
    const res = await request('/auth/login', {
      method: 'POST',
      body: { email: 'demo@codealpha.com', password: 'codealpha123' }
    });
    if (res.status !== 200 || !res.body.token) {
      throw new Error(`Login failed: ${res.body.message}`);
    }
    authToken = res.body.token;
  });

  // 7. Get Authenticated User Profile
  await test('GET /api/auth/me (Protected route)', async () => {
    const res = await request('/auth/me', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (res.status !== 200 || res.body.user.email !== 'demo@codealpha.com') {
      throw new Error('Profile auth verification failed');
    }
  });

  // 8. Create New Order (Checkout flow)
  let createdOrder;
  await test('POST /api/orders (Place new order with CODEALPHA20 promo)', async () => {
    const orderData = {
      customer_name: 'CodeAlpha Test User',
      customer_email: 'demo@codealpha.com',
      customer_phone: '+1 555-0199',
      shipping_address: '100 Tech Lane',
      city: 'San Francisco',
      postal_code: '94105',
      payment_method: 'Credit Card',
      promo_code: 'CODEALPHA20',
      items: [
        { id: sampleProduct.id, quantity: 2 }
      ]
    };

    const res = await request('/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
      body: orderData
    });

    if (res.status !== 201 || !res.body.order || !res.body.order.order_number) {
      throw new Error(`Order creation failed: ${JSON.stringify(res.body)}`);
    }
    createdOrder = res.body.order;
  });

  // 9. Lookup Order by Tracking Number
  await test(`GET /api/orders/${createdOrder.order_number} (Track Order)`, async () => {
    const res = await request(`/orders/${createdOrder.order_number}`);
    if (res.status !== 200 || res.body.order.order_number !== createdOrder.order_number) {
      throw new Error('Order lookup failed');
    }
  });

  // 10. Fetch Customer Order History
  await test('GET /api/orders/my-orders (Order History)', async () => {
    const res = await request('/orders/my-orders', {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    if (res.status !== 200 || !Array.isArray(res.body.orders) || res.body.orders.length === 0) {
      throw new Error('User orders retrieval failed');
    }
  });

  console.log(`\n=======================================================`);
  console.log(`📊 Test Results: ${passed} / ${total} passed (${Math.round((passed / total) * 100)}%)`);
  console.log(`=======================================================\n`);

  if (passed === total) {
    console.log('🎉 All automated tests passed with flying colors!');
    process.exit(0);
  } else {
    process.exit(1);
  }
}

// Check if server is running, then run
setTimeout(() => {
  runTests().catch(err => {
    console.error('Fatal test error:', err);
    process.exit(1);
  });
}, 1000);
