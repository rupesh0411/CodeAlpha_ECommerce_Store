const express = require('express');
const router = express.Router();
const { query } = require('../db/database');
const { authenticateToken, optionalToken } = require('../middleware/authMiddleware');

// Helper to calculate promo discount
function calculateDiscount(subtotal, promoCode) {
  if (!promoCode) return 0;
  const code = promoCode.trim().toUpperCase();

  if (code === 'CODEALPHA20') {
    return parseFloat((subtotal * 0.20).toFixed(2)); // 20% off
  }
  if (code === 'SAVE10') {
    return Math.min(10, subtotal); // $10 off
  }
  if (code === 'WELCOME50') {
    return parseFloat((subtotal * 0.15).toFixed(2)); // 15% off
  }
  return 0;
}

// POST /api/orders - Create a new order
router.post('/', optionalToken, async (req, res) => {
  try {
    const {
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      city,
      postal_code,
      payment_method = 'Credit Card',
      promo_code = '',
      items = []
    } = req.body;

    if (!customer_name || !customer_email || !shipping_address || !city || !postal_code) {
      return res.status(400).json({ success: false, message: 'Please provide all required shipping and contact details.' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty. Please add items to your cart before checkout.' });
    }

    // Verify items against database and calculate subtotal
    let verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const prod = await query.get('SELECT id, name, price, image_url, stock FROM products WHERE id = ?', [item.id]);
      if (!prod) {
        return res.status(400).json({ success: false, message: `Product "${item.name || item.id}" no longer exists.` });
      }

      const quantity = Math.max(1, parseInt(item.quantity || 1, 10));
      const itemTotal = parseFloat((prod.price * quantity).toFixed(2));
      subtotal += itemTotal;

      verifiedItems.push({
        id: prod.id,
        name: prod.name,
        price: prod.price,
        image_url: prod.image_url,
        quantity,
        total: itemTotal
      });

      // Reduce product stock
      const newStock = Math.max(0, prod.stock - quantity);
      await query.run('UPDATE products SET stock = ? WHERE id = ?', [newStock, prod.id]);
    }

    subtotal = parseFloat(subtotal.toFixed(2));
    const discount = calculateDiscount(subtotal, promo_code);
    const discountedSubtotal = Math.max(0, subtotal - discount);

    // Free shipping over $100 or with FREESHIP code
    let shipping_fee = (discountedSubtotal >= 100 || promo_code.toUpperCase() === 'FREESHIP') ? 0 : 15.00;
    const tax = parseFloat((discountedSubtotal * 0.08).toFixed(2)); // 8% sales tax
    const total = parseFloat((discountedSubtotal + shipping_fee + tax).toFixed(2));

    // Generate unique order tracking number
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const order_number = `CA-${Date.now().toString().slice(-4)}${randomSuffix}`;

    const userId = req.user ? req.user.id : null;

    const result = await query.run(
      `INSERT INTO orders (
        order_number, user_id, customer_name, customer_email, customer_phone,
        shipping_address, city, postal_code, payment_method, payment_status,
        subtotal, discount, tax, shipping_fee, total, promo_code, status, items_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        order_number,
        userId,
        customer_name.trim(),
        customer_email.trim().toLowerCase(),
        customer_phone ? customer_phone.trim() : '',
        shipping_address.trim(),
        city.trim(),
        postal_code.trim(),
        payment_method,
        'Paid',
        subtotal,
        discount,
        tax,
        shipping_fee,
        total,
        promo_code.toUpperCase(),
        'Confirmed',
        JSON.stringify(verifiedItems)
      ]
    );

    const createdOrder = await query.get('SELECT * FROM orders WHERE id = ?', [result.lastID]);
    createdOrder.items = JSON.parse(createdOrder.items_json);

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      order: createdOrder
    });
  } catch (err) {
    console.error('Order creation error:', err);
    return res.status(500).json({ success: false, message: 'Server error processing order. Please try again.' });
  }
});

// GET /api/orders/my-orders - Get logged in user's order history
router.get('/my-orders', authenticateToken, async (req, res) => {
  try {
    const orders = await query.all(
      'SELECT * FROM orders WHERE user_id = ? OR customer_email = ? ORDER BY created_at DESC',
      [req.user.id, req.user.email]
    );

    const parsedOrders = orders.map((o) => ({
      ...o,
      items: JSON.parse(o.items_json)
    }));

    res.json({
      success: true,
      count: parsedOrders.length,
      orders: parsedOrders
    });
  } catch (err) {
    console.error('Fetch user orders error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching your orders.' });
  }
});

// GET /api/orders/:orderNumber - Lookup order receipt & tracking details
router.get('/:orderNumber', async (req, res) => {
  try {
    const { orderNumber } = req.params;
    const order = await query.get('SELECT * FROM orders WHERE order_number = ?', [orderNumber]);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    order.items = JSON.parse(order.items_json);

    // Tracking milestones
    const orderDate = new Date(order.created_at || Date.now());
    order.tracking = [
      { step: 'Order Placed', time: orderDate.toLocaleString(), done: true },
      { step: 'Payment Verified', time: orderDate.toLocaleString(), done: true },
      { step: 'Preparing Package', time: 'In Progress', done: true },
      { step: 'Out for Delivery', time: 'Estimated 2-3 business days', done: false },
      { step: 'Delivered', time: 'Pending', done: false }
    ];

    res.json({ success: true, order });
  } catch (err) {
    console.error('Lookup order error:', err);
    res.status(500).json({ success: false, message: 'Server error retrieving order.' });
  }
});

module.exports = router;
