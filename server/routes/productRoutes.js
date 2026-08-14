const express = require('express');
const router = express.Router();
const { query } = require('../db/database');

// GET /api/products/categories - Fetch distinct categories with count
router.get('/categories', async (req, res) => {
  try {
    const categories = await query.all(`
      SELECT category, COUNT(*) as count, MIN(image_url) as sample_image
      FROM products
      GROUP BY category
      ORDER BY count DESC
    `);
    res.json({ success: true, categories });
  } catch (err) {
    console.error('Fetch categories error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching categories.' });
  }
});

// GET /api/products - Search, filter, and sort products
router.get('/', async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort, inStock, featured, limit = 50, page = 1 } = req.query;

    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (search && search.trim() !== '') {
      sql += ' AND (name LIKE ? OR description LIKE ? OR category LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term);
    }

    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (minPrice && !isNaN(Number(minPrice))) {
      sql += ' AND price >= ?';
      params.push(Number(minPrice));
    }

    if (maxPrice && !isNaN(Number(maxPrice))) {
      sql += ' AND price <= ?';
      params.push(Number(maxPrice));
    }

    if (inStock === '1' || inStock === 'true') {
      sql += ' AND stock > 0';
    }

    if (featured === '1' || featured === 'true') {
      sql += ' AND is_featured = 1';
    }

    // Sorting
    switch (sort) {
      case 'price_asc':
        sql += ' ORDER BY price ASC';
        break;
      case 'price_desc':
        sql += ' ORDER BY price DESC';
        break;
      case 'rating':
        sql += ' ORDER BY rating DESC, rating_count DESC';
        break;
      case 'newest':
        sql += ' ORDER BY created_at DESC';
        break;
      case 'featured':
      default:
        sql += ' ORDER BY is_featured DESC, rating DESC, id ASC';
        break;
    }

    const offset = (Number(page) - 1) * Number(limit);
    sql += ' LIMIT ? OFFSET ?';
    params.push(Number(limit), offset);

    const products = await query.all(sql, params);

    // Parse JSON fields
    const parsedProducts = products.map((p) => ({
      ...p,
      gallery: p.gallery_json ? JSON.parse(p.gallery_json) : [p.image_url],
      specs: p.specs_json ? JSON.parse(p.specs_json) : {}
    }));

    // Get total count for pagination metadata
    const countRow = await query.get('SELECT COUNT(*) as total FROM products');

    res.json({
      success: true,
      count: parsedProducts.length,
      total: countRow.total,
      products: parsedProducts
    });
  } catch (err) {
    console.error('Fetch products error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching products.' });
  }
});

// GET /api/products/:id - Single product with reviews and related items
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let product;

    if (isNaN(Number(id))) {
      product = await query.get('SELECT * FROM products WHERE slug = ?', [id]);
    } else {
      product = await query.get('SELECT * FROM products WHERE id = ? OR slug = ?', [id, id]);
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Parse JSON specs & gallery
    product.gallery = product.gallery_json ? JSON.parse(product.gallery_json) : [product.image_url];
    product.specs = product.specs_json ? JSON.parse(product.specs_json) : {};

    // Fetch reviews for this product
    const reviews = await query.all('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC', [product.id]);
    product.reviews = reviews;

    // Fetch related products in the same category
    const related = await query.all(
      'SELECT id, name, slug, price, original_price, rating, rating_count, image_url, badge, category FROM products WHERE category = ? AND id != ? LIMIT 4',
      [product.category, product.id]
    );
    product.related = related;

    res.json({ success: true, product });
  } catch (err) {
    console.error('Fetch product detail error:', err);
    res.status(500).json({ success: false, message: 'Server error fetching product details.' });
  }
});

// POST /api/products/:id/reviews - Add customer review
router.post('/:id/reviews', async (req, res) => {
  try {
    const { id } = req.params;
    const { user_name, rating, comment } = req.body;

    if (!user_name || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Please provide user name, rating (1-5), and review comment.' });
    }

    const numRating = parseInt(rating, 10);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be an integer between 1 and 5.' });
    }

    const product = await query.get('SELECT id, rating, rating_count FROM products WHERE id = ?', [id]);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Insert review
    const result = await query.run(
      `INSERT INTO reviews (product_id, user_name, rating, comment) VALUES (?, ?, ?, ?)`,
      [product.id, user_name.trim(), numRating, comment.trim()]
    );

    // Recalculate average rating
    const stats = await query.get('SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews FROM reviews WHERE product_id = ?', [product.id]);
    const newAvg = stats.avg_rating ? parseFloat(stats.avg_rating.toFixed(1)) : numRating;
    const newCount = stats.total_reviews || 1;

    await query.run('UPDATE products SET rating = ?, rating_count = ? WHERE id = ?', [newAvg, newCount, product.id]);

    const newReview = await query.get('SELECT * FROM reviews WHERE id = ?', [result.lastID]);

    res.status(201).json({
      success: true,
      message: 'Review posted successfully!',
      review: newReview,
      newRating: newAvg,
      newRatingCount: newCount
    });
  } catch (err) {
    console.error('Post review error:', err);
    res.status(500).json({ success: false, message: 'Server error posting review.' });
  }
});

module.exports = router;
