import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { isSupabaseConfigured, supabase, STORAGE_BUCKET } from '../config/supabase.js';
import { requireOwnerPin } from '../middleware/authPin.js';
import {
  getCategories,
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  bulkUpdateCategoryProducts,
  getShopSettings,
  updateShopSettings
} from '../services/dataStore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }
});

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    storageMode: isSupabaseConfigured ? 'supabase' : 'local-json'
  });
});

router.get('/categories', async (_req, res) => {
  try {
    const categories = await getCategories();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/products', async (req, res) => {
  try {
    const products = await getProducts({
      category: req.query.category,
      featured: req.query.featured
    });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/products/:id', async (req, res) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/settings', async (_req, res) => {
  try {
    const settings = await getShopSettings();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/owner/verify-pin', (req, res) => {
  const expectedPin = (process.env.OWNER_PIN || '1234').trim();
  const providedPin = String(req.body?.pin || '').trim();
  if (providedPin && providedPin === expectedPin) {
    return res.json({ valid: true });
  }
  return res.status(401).json({ valid: false, error: 'Incorrect PIN' });
});

router.post('/owner/upload', requireOwnerPin, upload.array('images', 6), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'No image files provided' });
    }

    const uploadedUrls = [];
    for (const file of files) {
      const ext = path.extname(file.originalname || '.jpg') || '.jpg';
      const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;

      if (isSupabaseConfigured) {
        const { error } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(fileName, file.buffer, {
            contentType: file.mimetype,
            upsert: false
          });
        if (error) throw error;
        const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fileName);
        uploadedUrls.push(pub.publicUrl);
      } else {
        const dest = path.join(UPLOADS_DIR, fileName);
        fs.writeFileSync(dest, file.buffer);
        uploadedUrls.push(`/uploads/${fileName}`);
      }
    }

    res.json({ urls: uploadedUrls });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/owner/products', requireOwnerPin, async (req, res) => {
  try {
    const created = await createProduct(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/owner/products/:id', requireOwnerPin, async (req, res) => {
  try {
    const updated = await updateProduct(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Product not found' });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/owner/products/:id', requireOwnerPin, async (req, res) => {
  try {
    const ok = await deleteProduct(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Product not found' });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/owner/settings', requireOwnerPin, async (req, res) => {
  try {
    const updated = await updateShopSettings(req.body);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/owner/categories/:id/bulk-update', requireOwnerPin, async (req, res) => {
  try {
    const updatedCount = await bulkUpdateCategoryProducts(req.params.id, req.body);
    res.json({ updatedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
