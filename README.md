# CodeAlpha_ECommerce_Store 🛍️⚡

> **Full Stack E-Commerce Web Application** built for **CodeAlpha Full Stack Development Internship (Task 1)**.

![CodeAlpha Internship](https://img.shields.io/badge/CodeAlpha-Internship_Task_1-4f46e5?style=for-the-badge&logo=codeforces&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-v22+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-REST_API-black?style=for-the-badge&logo=express&logoColor=white)
![SQLite3](https://img.shields.io/badge/SQLite3-Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)

---

## 🌟 Overview

**AlphaStore** is a modern, responsive, full-stack e-commerce web platform engineered from scratch. It features dynamic product discovery, real-time live search, interactive shopping cart drawers, coupon code calculation, multi-step express checkout, JWT user authentication, past order history tracking, and itemized invoice generation.

---

## 🚀 Key Features

### 🛒 1. Product Catalog & Smart Discovery
- **Live Search with Debounce**: Instant real-time filtering by product title, specs, or brand.
- **Dynamic Category Filtering**: Audio, Wearables, Laptops, Accessories, Gaming, and Cameras.
- **Price Range & Stock Filters**: Interactive slider with live price boundaries.
- **Sorting Options**: Featured, Price: Low to High, Price: High to Low, Top Rated, and Newest.
- **Quick View Modal**: Rapid modal preview with multi-image gallery switcher without leaving the catalog.

### 🛍️ 2. Slide-Out Shopping Cart Drawer
- Real-time quantity increment/decrement and item removal.
- **Free Shipping Progress Tracker**: Visual progress bar showing remaining amount needed to qualify for Free Express Shipping ($100 threshold).
- **Promo Code Engine**: Supports coupon codes (e.g. `CODEALPHA20` for 20% off, `SAVE10` for $10 off, `FREESHIP`).
- Persistent storage across sessions via `localStorage`.

### 💳 3. Multi-Step Checkout & Order Processing
- Customer shipping address and contact validation.
- Flexible payment methods (Credit/Debit Card, UPI / QR Code / Net Banking, Cash on Delivery).
- Order persistence in SQLite database with unique tracking ID (e.g. `CA-2026-XXXX`).
- Real-time stock reduction and receipt generation.

### 🧾 4. Printable Invoice Receipt & Order Tracking
- Itemized breakdown (Subtotal, Promo Discounts, Shipping, 8% Tax, Total Paid).
- Visual 4-step delivery milestone tracker (`Confirmed` ➔ `Processing` ➔ `Shipped` ➔ `Delivered`).
- One-click print / PDF invoice generation.

### 🔐 5. User Authentication & Customer Dashboard
- Secure registration and login powered by **JWT (JSON Web Tokens)** and **bcryptjs** password hashing.
- One-click **Demo Account Autofill** (`demo@codealpha.com` / `codealpha123`).
- Dedicated **My Orders** page (`/orders.html`) showing full past purchase history.

### 🎨 6. Premium Glassmorphic UI & Dark/Light Theme
- Built with custom Vanilla CSS design tokens (Google Fonts *Outfit* & *Plus Jakarta Sans*).
- Instant Dark / Light mode toggle with system preference auto-detection.
- Toast notifications system for real-time feedback.
- 100% responsive across mobile, tablet, and ultra-wide displays.

---

## 📂 Project Architecture

```
CodeAlpha_ECommerce_Store/
├── public/                     # Frontend Client
│   ├── index.html              # Main Storefront & Catalog
│   ├── product.html            # Single Product Deep-Dive & Reviews
│   ├── orders.html             # Order History & Tracking Dashboard
│   ├── css/
│   │   ├── style.css           # Design Tokens, Dark/Light Themes, Typography
│   │   ├── components.css      # Cards, Drawers, Modals, Badges, Toasts
│   │   └── responsive.css      # Mobile/Tablet Breakpoints
│   └── js/
│       ├── api.js              # Central REST API Client
│       ├── auth.js             # JWT Session & Auth Modal
│       ├── cart.js             # Cart Drawer & Discount Logic
│       ├── wishlist.js         # Wishlist State Management
│       ├── catalog.js          # Search, Filters, Sorting & Quick View
│       ├── checkout.js         # Checkout Processing & Invoices
│       ├── product-detail.js   # Single Product Gallery & Reviews
│       ├── orders.js           # Orders Dashboard & Tracking
│       └── app.js              # Theme Switcher & Toast Alerts
├── server/                     # Backend Server
│   ├── db/
│   │   ├── database.js         # SQLite Connection & Table Schemas
│   │   └── seed.js             # Initial Product Catalog & Demo Accounts
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT Auth & Security Middleware
│   ├── routes/
│   │   ├── authRoutes.js       # Register, Login, Profile Endpoints
│   │   ├── productRoutes.js    # Catalog, Filters, Reviews Endpoints
│   │   └── orderRoutes.js      # Orders Placement & Tracking Endpoints
│   └── server.js               # Express Server & Static File Hosting
├── LINKEDIN_POST.md            # Ready-to-copy LinkedIn Post copy
├── DEMO_SCRIPT.md              # 60-90s Video Walkthrough Script
├── test-api.js                 # Automated API Test Suite
├── package.json
└── README.md
```

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | Semantic HTML5, Vanilla CSS3 (CSS Variables, Flexbox, Grid, Glassmorphism), Modern JavaScript (ES6+ Modules) |
| **Backend** | Node.js, Express.js |
| **Database** | SQLite3 (Persistent file database with promise query wrappers) |
| **Security** | JWT (JSON Web Tokens), bcryptjs password hashing, CORS |
| **Fonts & Icons** | Google Fonts (Outfit, Plus Jakarta Sans), Custom SVGs |

---

## ⚡ Quick Start & Installation

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- npm (Node Package Manager)

### Step 1: Clone or Navigate to the Project
```bash
cd CodeAlpha_ECommerce_Store
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Seed Database & Start Server
```bash
npm start
```

### Step 4: Open in Your Browser
Visit [http://localhost:5000](http://localhost:5000) in your web browser.

---

## 🧪 Running Automated Tests

Run the automated test suite to verify that all 10 API endpoints, database operations, and authentication checks pass:

```bash
npm test
```

---

## 🔑 Demo Credentials

To test the user authentication and past order history immediately:
- **Email**: `demo@codealpha.com`
- **Password**: `codealpha123`
*(Or click the "Autofill" button inside the Sign In modal).*

---

## 📡 REST API Reference

### Authentication Endpoints
- `POST /api/auth/register` — Register a new customer account
- `POST /api/auth/login` — Login and receive JWT token
- `GET /api/auth/me` — Get current user profile and order statistics *(Requires Bearer Token)*

### Product Endpoints
- `GET /api/products` — Fetch products with search, category, price range, and sorting query parameters
- `GET /api/products/categories` — Get list of categories with product counts
- `GET /api/products/:id` — Get single product details, image gallery, specs, and reviews
- `POST /api/products/:id/reviews` — Add a new customer rating and review

### Order Endpoints
- `POST /api/orders` — Place new order (supports guest and authenticated users)
- `GET /api/orders/my-orders` — Get authenticated user's order history *(Requires Bearer Token)*
- `GET /api/orders/:orderNumber` — Lookup order by tracking number (e.g. `CA-2026-XXXX`)

---

## 👨‍💻 Author & Acknowledgements

Developed as part of the **CodeAlpha Full Stack Development Internship**.
- **Organization**: [CodeAlpha](https://www.codealpha.tech/)
- **Task 1**: Simple E-Commerce Store
