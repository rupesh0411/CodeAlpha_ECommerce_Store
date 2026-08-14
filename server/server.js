require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initSchema } = require('./db/database');
const { seedDatabase } = require('./db/seed');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets from public/ directory
const publicDir = path.resolve(__dirname, '../public');
app.use(express.static(publicDir));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'CodeAlpha E-Commerce API',
    author: 'CodeAlpha Full Stack Internship',
    version: '1.0.0'
  });
});

// HTML page routing helpers
app.get('/product', (req, res) => {
  res.sendFile(path.join(publicDir, 'product.html'));
});

app.get('/orders', (req, res) => {
  res.sendFile(path.join(publicDir, 'orders.html'));
});

// Fallback route for SPA / root
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ success: false, message: 'API route not found' });
  }
  res.sendFile(path.join(publicDir, 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server after ensuring database schema is initialized and seeded
async function startServer() {
  try {
    await initSchema();
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`🚀 CodeAlpha E-Commerce Store is LIVE!`);
      console.log(`🌐 Local Web Application: http://localhost:${PORT}`);
      console.log(`📦 REST API Base URL:     http://localhost:${PORT}/api`);
      console.log(`⚙️  Environment:          ${process.env.NODE_ENV || 'development'}`);
      console.log(`=======================================================`);
    });
  } catch (err) {
    console.error('❌ Failed to initialize server & database:', err);
    process.exit(1);
  }
}

startServer();
