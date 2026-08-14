const bcrypt = require('bcryptjs');
const { query, initSchema } = require('./database');

const sampleProducts = [
  {
    name: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    slug: 'sony-wh-1000xm5-headphones',
    description: 'Industry-leading noise canceling with two processors and 8 microphones. Ultra-comfortable lightweight design with soft fit leather. Up to 30-hour battery life with quick charging.',
    price: 349.99,
    original_price: 399.99,
    category: 'Audio',
    rating: 4.9,
    rating_count: 248,
    stock: 35,
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80'
    ]),
    badge: 'Best Seller',
    specs_json: JSON.stringify({
      'Battery Life': 'Up to 30 hours',
      'Noise Cancelling': 'Dual Processor V1 & HD QN1',
      'Connectivity': 'Bluetooth 5.2, 3.5mm Aux',
      'Weight': '250 grams',
      'Fast Charge': '3 min charge for 3 hours playback'
    }),
    is_featured: 1
  },
  {
    name: 'Apple Watch Ultra 2 GPS + Cellular Titanium',
    slug: 'apple-watch-ultra-2',
    description: 'Rugged and capable, crafted from aerospace-grade titanium with precision dual-frequency GPS, up to 36-hour battery life, and the brightest display ever in an Apple Watch.',
    price: 799.00,
    original_price: 849.00,
    category: 'Wearables',
    rating: 4.8,
    rating_count: 182,
    stock: 20,
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80'
    ]),
    badge: 'Hot Deal',
    specs_json: JSON.stringify({
      'Display': '3000 nits Always-On Retina OLED',
      'Case': '49mm Aerospace Titanium',
      'Water Resistance': '100m water resistant (EN13319)',
      'Battery': 'Up to 36 hours (72 in Low Power)',
      'Sensors': 'ECG, Blood Oxygen, Depth Gauge'
    }),
    is_featured: 1
  },
  {
    name: 'MacBook Pro 16" M3 Max Space Black',
    slug: 'macbook-pro-16-m3-max',
    description: 'Blistering performance with 16-core CPU and 40-core GPU. Stunning Liquid Retina XDR display with ProMotion 120Hz and unified 36GB memory for creators and developers.',
    price: 2499.00,
    original_price: 2699.00,
    category: 'Laptops',
    rating: 5.0,
    rating_count: 94,
    stock: 15,
    image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80'
    ]),
    badge: 'Editor Choice',
    specs_json: JSON.stringify({
      'Processor': 'Apple M3 Max (16-core CPU, 40-core GPU)',
      'Memory': '36GB Unified RAM',
      'Storage': '1TB NVMe SSD',
      'Display': '16.2-inch Liquid Retina XDR (3456x2234)',
      'Ports': '3x Thunderbolt 4, HDMI, SDXC, MagSafe 3'
    }),
    is_featured: 1
  },
  {
    name: 'Logitech MX Master 3S Ergonomic Wireless Mouse',
    slug: 'logitech-mx-master-3s',
    description: 'Quiet clicks and 8K DPI track-on-glass sensor. MagSpeed electromagnetic scrolling for supreme speed and precision with ergonomic thumb rest and gesture buttons.',
    price: 99.99,
    original_price: 119.99,
    category: 'Accessories',
    rating: 4.8,
    rating_count: 512,
    stock: 75,
    image_url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&q=80'
    ]),
    badge: 'Popular',
    specs_json: JSON.stringify({
      'Sensor': 'Darkfield high precision (8000 DPI)',
      'Battery': '500 mAh rechargeable (70 days)',
      'Connectivity': 'Bluetooth LE & Logi Bolt USB',
      'Customization': 'Logi Options+ App supported'
    }),
    is_featured: 0
  },
  {
    name: 'PlayStation 5 Slim Console Disk Edition',
    slug: 'playstation-5-slim-console',
    description: 'Experience lightning-fast loading with an ultra-high speed SSD, deeper immersion with haptic feedback, adaptive triggers and 3D Audio, and incredible PS5 gaming titles.',
    price: 499.99,
    original_price: 549.99,
    category: 'Gaming',
    rating: 4.9,
    rating_count: 430,
    stock: 22,
    image_url: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&q=80',
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&q=80'
    ]),
    badge: 'Trending',
    specs_json: JSON.stringify({
      'Storage': '1TB Custom PCIe Gen 4 SSD',
      'Graphics': 'AMD RDNA 2 GPU with Ray Tracing',
      'Resolution': 'Up to 4K 120Hz / 8K output',
      'Controller': 'DualSense Wireless Controller included'
    }),
    is_featured: 1
  },
  {
    name: 'Sony Alpha 7 IV Full-Frame Mirrorless Camera',
    slug: 'sony-alpha-7-iv-camera',
    description: '33MP full-frame Exmor R back-illuminated CMOS sensor with BIONZ XR processing engine. 4K 60p 10-bit 4:2:2 video recording with advanced real-time Eye AF.',
    price: 2498.00,
    original_price: 2698.00,
    category: 'Cameras',
    rating: 4.9,
    rating_count: 88,
    stock: 10,
    image_url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80'
    ]),
    badge: 'Pro Tier',
    specs_json: JSON.stringify({
      'Sensor': '33 Megapixel Full-Frame Exmor R CMOS',
      'Video': '4K 60p 10-Bit 4:2:2 S-Cinetone',
      'Autofocus': '759 phase-detection AF points with AI Real-Time Eye AF',
      'Stabilization': '5-axis in-body optical image stabilization'
    }),
    is_featured: 1
  },
  {
    name: 'Keychron Q1 Pro Wireless Custom Mechanical Keyboard',
    slug: 'keychron-q1-pro-keyboard',
    description: 'Full CNC aluminum body, 75% layout, hot-swappable Keychron K Pro Banana Switches, South-facing RGB backlight, double-gasket design, and QMK/VIA programmable.',
    price: 199.00,
    original_price: 219.00,
    category: 'Accessories',
    rating: 4.7,
    rating_count: 140,
    stock: 45,
    image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80'
    ]),
    badge: 'Mechanical',
    specs_json: JSON.stringify({
      'Body Material': 'Full CNC machined 6063 Aluminum',
      'Switches': 'K Pro Banana / Red / Brown (Hot-swappable)',
      'Connectivity': 'Bluetooth 5.1 & Type-C wired',
      'Keycaps': 'KSA double-shot PBT keycaps'
    }),
    is_featured: 0
  },
  {
    name: 'Bose QuietComfort Ultra Earbuds',
    slug: 'bose-quietcomfort-ultra-earbuds',
    description: 'Groundbreaking spatial audio for more immersive listening that makes your music feel realer than ever. World-class active noise cancellation with CustomTune technology.',
    price: 279.00,
    original_price: 299.00,
    category: 'Audio',
    rating: 4.6,
    rating_count: 165,
    stock: 50,
    image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80'
    ]),
    badge: 'New',
    specs_json: JSON.stringify({
      'Spatial Audio': 'Bose Immersive Audio mode',
      'ANC Modes': 'Quiet, Aware, and Immersion',
      'Battery': '6 hours playback (24h with charging case)',
      'Water Resistance': 'IPX4 sweat & weather resistant'
    }),
    is_featured: 0
  },
  {
    name: 'Samsung 49" Odyssey OLED G9 Curved Gaming Monitor',
    slug: 'samsung-odyssey-oled-g9',
    description: 'Dual QHD 5120x1440 resolution with 0.03ms response time and blazing 240Hz refresh rate. Neo Quantum Processor Pro elevates OLED color clarity and HDR depth.',
    price: 1299.99,
    original_price: 1799.99,
    category: 'Gaming',
    rating: 4.8,
    rating_count: 76,
    stock: 8,
    image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80'
    ]),
    badge: 'Save $500',
    specs_json: JSON.stringify({
      'Screen Size': '49-inch 32:9 Super Ultra-Wide OLED',
      'Refresh Rate': '240Hz with 0.03ms (GtG) response time',
      'Resolution': 'Dual QHD (5120 x 1440)',
      'Sync': 'AMD FreeSync Premium Pro'
    }),
    is_featured: 1
  },
  {
    name: 'Dell XPS 14 Core Ultra 7 Laptop',
    slug: 'dell-xps-14-laptop',
    description: 'Stunning CNC aluminum chassis with Gorilla Glass 3 palm rest. Powered by Intel Core Ultra 7 155H with integrated AI NPU and NVIDIA GeForce RTX 4050 graphics.',
    price: 1699.00,
    original_price: 1899.00,
    category: 'Laptops',
    rating: 4.7,
    rating_count: 110,
    stock: 18,
    image_url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&q=80'
    ]),
    badge: 'AI Powered',
    specs_json: JSON.stringify({
      'CPU': 'Intel Core Ultra 7 155H (16-Core, 22-Thread)',
      'GPU': 'NVIDIA GeForce RTX 4050 6GB GDDR6',
      'RAM': '32GB LPDDR5x 7467MHz',
      'Display': '14.5" 3.2K (3200 x 2000) OLED Touch 120Hz'
    }),
    is_featured: 0
  },
  {
    name: 'Garmin Fenix 7 Pro Sapphire Solar GPS Smartwatch',
    slug: 'garmin-fenix-7-pro-sapphire-solar',
    description: 'Ultimate multisport GPS watch with scratch-resistant Power Sapphire solar charging lens, built-in LED flashlight, Hill Score, Endurance Score, and TopoActive mapping.',
    price: 799.99,
    original_price: 899.99,
    category: 'Wearables',
    rating: 4.9,
    rating_count: 215,
    stock: 25,
    image_url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80'
    ]),
    badge: 'Solar Power',
    specs_json: JSON.stringify({
      'Battery': 'Up to 22 days in smartwatch mode with solar',
      'Lens': 'Power Sapphire scratch resistant crystal',
      'Flashlight': 'Built-in multi-LED flashlight with strobe',
      'Maps': 'Preloaded TopoActive & Golf Course maps'
    }),
    is_featured: 0
  },
  {
    name: 'DJI Mini 4 Pro Drone with RC 2 Controller',
    slug: 'dji-mini-4-pro-drone',
    description: 'Under 249g ultra-lightweight foldable drone with omnidirectional obstacle sensing, 4K/60fps HDR true vertical shooting, and 20km FHD video transmission with O4.',
    price: 759.00,
    original_price: 859.00,
    category: 'Cameras',
    rating: 4.9,
    rating_count: 190,
    stock: 30,
    image_url: 'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=800&q=80',
    gallery_json: JSON.stringify([
      'https://images.unsplash.com/photo-1527977966376-1c8408f9f108?w=800&q=80'
    ]),
    badge: 'Top Rated',
    specs_json: JSON.stringify({
      'Weight': '< 249g (No registration required in most countries)',
      'Camera': '1/1.3" CMOS Sensor, 48MP Photo, 4K/60fps HDR Video',
      'Flight Time': 'Up to 34 minutes per battery',
      'Safety': 'Omnidirectional Active Obstacle Avoidance'
    }),
    is_featured: 1
  }
];

const sampleReviews = [
  { product_slug: 'sony-wh-1000xm5-headphones', user_name: 'Alex Johnson', rating: 5, comment: 'The active noise cancellation is pure magic on flights! Battery easily lasts all week.' },
  { product_slug: 'sony-wh-1000xm5-headphones', user_name: 'Sophia Miller', rating: 5, comment: 'Crystal clear sound stage and very comfortable to wear for long coding sessions.' },
  { product_slug: 'apple-watch-ultra-2', user_name: 'Liam Davis', rating: 5, comment: 'The titanium build is bombproof. Outdoor screen visibility in bright sunlight is unbeatable.' },
  { product_slug: 'macbook-pro-16-m3-max', user_name: 'David Chen', rating: 5, comment: 'Compiles large Node/Docker projects in seconds. Fans barely turn on. Best laptop I have ever owned!' },
  { product_slug: 'logitech-mx-master-3s', user_name: 'Emma Watson', rating: 5, comment: 'The electromagnetic scroll wheel is insane. Completely changed my daily productivity.' },
  { product_slug: 'playstation-5-slim-console', user_name: 'Marcus Brody', rating: 5, comment: 'Spider-Man 2 and God of War Ragnarok look breathtaking in 4K 60fps!' }
];

async function seedDatabase() {
  await initSchema();

  console.log('🌱 Checking database seed status...');

  // Check if products already exist
  const existingProducts = await query.get('SELECT COUNT(*) as count FROM products');
  if (existingProducts.count > 0) {
    console.log(` Database already contains ${existingProducts.count} products. Skipping product seed.`);
  } else {
    console.log('🛒 Seeding products into database...');
    for (const p of sampleProducts) {
      await query.run(
        `INSERT INTO products (name, slug, description, price, original_price, category, rating, rating_count, stock, image_url, gallery_json, badge, specs_json, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.name, p.slug, p.description, p.price, p.original_price, p.category, p.rating, p.rating_count, p.stock, p.image_url, p.gallery_json, p.badge, p.specs_json, p.is_featured]
      );
    }
    console.log(` Seeded ${sampleProducts.length} products successfully.`);
  }

  // Seed default demo user
  const demoEmail = 'demo@codealpha.com';
  const existingUser = await query.get('SELECT id FROM users WHERE email = ?', [demoEmail]);
  if (!existingUser) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('codealpha123', salt);
    await query.run(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
      ['CodeAlpha Intern', demoEmail, hashedPassword, 'customer']
    );
    console.log(` Created default demo account: ${demoEmail} (Password: codealpha123)`);
  }

  // Seed sample reviews
  const existingReviews = await query.get('SELECT COUNT(*) as count FROM reviews');
  if (existingReviews.count === 0) {
    for (const r of sampleReviews) {
      const prod = await query.get('SELECT id FROM products WHERE slug = ?', [r.product_slug]);
      if (prod) {
        await query.run(
          `INSERT INTO reviews (product_id, user_name, rating, comment) VALUES (?, ?, ?, ?)`,
          [prod.id, r.user_name, r.rating, r.comment]
        );
      }
    }
    console.log(' Sample reviews seeded.');
  }

  console.log(' Database seed process completed successfully.');
}

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Error during database seeding:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
