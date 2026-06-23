import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import Product from './models/Product.js';

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' } // Allow serving images cross-origin
}));

// CORS — restrict to known origins in production via env var
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : ['http://localhost:4200'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. curl, mobile apps, same-origin)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS: Origin ${origin} is not allowed`));
    }
  }
}));

app.use(express.json({ limit: '10kb' })); // Prevent large payload attacks

// Rate limiting — 100 requests per 15 minutes per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests. Please try again later.' }
});
app.use('/api/', apiLimiter);

// Static files for product images
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/images', express.static(path.join(__dirname, 'public/images')));

// ─── Helper ────────────────────────────────────────────────────────────────
/** Validate that a string is a valid MongoDB ObjectId */
function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// ─── Routes ────────────────────────────────────────────────────────────────

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// GET /api/categories — return the distinct category list
app.get('/api/categories', async (_req, res) => {
  try {
    const categories = await Product.distinct('category');
    res.json(['All', ...categories.sort()]);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Server error. Unable to fetch categories.' });
  }
});

// GET /api/products — list products with optional filtering
// Query params: category, search, featured, limit, skip
app.get('/api/products', async (req, res) => {
  try {
    const { category, search, featured, limit, skip } = req.query;
    const query = {};

    if (category && category !== 'All') {
      // Only allow known enum values to prevent NoSQL-injection style abuse
      const validCategories = ['PLC', 'Inverter', 'Display'];
      if (!validCategories.includes(category)) {
        return res.status(400).json({ message: 'Invalid category value.' });
      }
      query.category = category;
    }

    if (featured === 'true') {
      query.featured = true;
    }

    if (search) {
      if (typeof search !== 'string' || search.length > 100) {
        return res.status(400).json({ message: 'Invalid search query.' });
      }
      // Escape special regex chars from user input
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.$or = [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { brand: { $regex: escapedSearch, $options: 'i' } },
        { modelNumber: { $regex: escapedSearch, $options: 'i' } },
        { description: { $regex: escapedSearch, $options: 'i' } }
      ];
    }

    const parsedLimit = Math.min(parseInt(limit) || 50, 100); // Cap at 100
    const parsedSkip = parseInt(skip) || 0;

    const [products, total] = await Promise.all([
      Product.find(query).sort({ featured: -1, createdAt: -1 }).limit(parsedLimit).skip(parsedSkip),
      Product.countDocuments(query)
    ]);

    res.json({ total, products });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Server error. Unable to fetch products.' });
  }
});

// GET /api/products/:id — single product detail
app.get('/api/products/:id', async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: 'Invalid product ID format.' });
  }

  try {
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ message: 'Server error. Unable to fetch product details.' });
  }
});

// Root — friendly API info
app.get('/', (_req, res) => {
  res.json({
    name: 'Industrial Power Electronics API',
    version: '1.0.0',
    endpoints: [
      'GET /api/health',
      'GET /api/categories',
      'GET /api/products?category=&search=&featured=&limit=&skip=',
      'GET /api/products/:id'
    ]
  });
});

// 404 handler for unknown routes
app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'An unexpected server error occurred.' });
});

const PORT = process.env.PORT || 5000;
const ENV = process.env.NODE_ENV || 'development';
app.listen(PORT, () => {
  console.log(`Server running in ${ENV} mode on port ${PORT}`);
});
