# 🎥 60-90 Second LinkedIn Video Demo Script & Recording Guide

Follow this simple script and flow when recording your video explanation for LinkedIn to show off the full-stack architecture of your project:

---

## 🎬 Video Recording Checklist (Before Recording)
1. Start your local server: `npm start` (Runs on `http://localhost:5000`).
2. Open `http://localhost:5000` in Google Chrome or your favorite browser.
3. Keep screen recording tool ready (e.g., OBS Studio, Loom, Windows Game Bar `Win + G`, or Clipchamp).

---

## 🎙️ Step-by-Step Voiceover & Screen Walkthrough Script

### **0:00 – 0:15 | Introduction & Overview**
* **What to Show on Screen:** Main homepage hero banner and sleek navbar.
* **What to Say:**
  > *"Hello everyone! In this video, I'm presenting Task 1 of my CodeAlpha Full Stack Development Internship — a full-featured, responsive E-Commerce platform built using HTML5, Vanilla CSS, JavaScript, Node.js, Express, and an SQLite database."*

---

### **0:15 – 0:30 | Product Catalog, Search & Filtering**
* **What to Show on Screen:** 
  1. Type "Sony" or "MacBook" in the search bar (demonstrates real-time debounce).
  2. Click different category pills (*Audio, Laptops, Wearables*).
  3. Drag the price slider or change sort order.
* **What to Say:**
  > *"Users can instantly browse products with live debounced search, filter by category or price range, and sort by rating or price. We also have a quick-view modal that allows customers to preview multi-image galleries and key technical specs without leaving the catalog."*

---

### **0:30 – 0:45 | Cart Drawer & Coupon Engine**
* **What to Show on Screen:**
  1. Click **"Add to Cart"** on 1 or 2 products.
  2. Adjust quantities inside the slide-out cart drawer.
  3. Enter promo code `CODEALPHA20` and click Apply (shows 20% discount & free shipping milestone bar update).
* **What to Say:**
  > *"Adding items opens our smooth sliding cart drawer. Here, quantities update dynamically, and users can apply discount coupons like CODEALPHA20 to receive instant savings and free express delivery."*

---

### **0:45 – 1:05 | Checkout & Instant Order Confirmation**
* **What to Show on Screen:**
  1. Click **"Proceed to Secure Checkout"**.
  2. Fill out shipping details (or show demo autofill).
  3. Select payment method and click **"Complete Order & Pay"**.
  4. Show the animated checkmark confirmation, order ID (`CA-XXXXX`), status timeline, and invoice receipt breakdown.
* **What to Say:**
  > *"During checkout, customer details and payment selections are processed through our Express backend, saving the transaction to SQLite. Upon order completion, an itemized invoice is generated alongside a real-time 4-step package tracking timeline."*

---

### **1:05 – 1:20 | Orders Dashboard & Theme Switcher**
* **What to Show on Screen:**
  1. Navigate to **"My Orders"** page (`orders.html`) to show past orders history.
  2. Click the Dark/Light theme toggle in the header.
* **What to Say:**
  > *"Customers can view all their past purchases in the My Orders dashboard, lookup specific tracking numbers, and enjoy full Dark and Light mode support tailored with custom CSS glassmorphism."*

---

### **1:20 – 1:30 | Conclusion & CodeAlpha Tag**
* **What to Show on Screen:** Switch to the GitHub repository page or IDE code view.
* **What to Say:**
  > *"All the source code is available in my GitHub repository linked in the post. A big thank you to CodeAlpha for this learning opportunity. Thanks for watching!"*
