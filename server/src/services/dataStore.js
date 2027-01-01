import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { isSupabaseConfigured, supabase } from '../config/supabase.js';
import { seedCategories, seedProducts, seedShopSettings } from '../data/seedData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_DB_PATH = path.resolve(__dirname, '../../data/local-db.json');

function ensureLocalDb() {
  const dir = path.dirname(LOCAL_DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(LOCAL_DB_PATH)) {
    const initial = {
      categories: seedCategories,
      products: seedProducts.map((p) => ({
        ...p,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })),
      shop_settings: seedShopSettings
    };
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

function readLocalDb() {
  ensureLocalDb();
  return JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf-8'));
}

function writeLocalDb(data) {
  ensureLocalDb();
  fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getCategories() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw error;
    if (data && data.length > 0) return data;
  }
  return readLocalDb().categories.sort((a, b) => a.sort_order - b.sort_order);
}

export async function getProducts({ category, featured } = {}) {
  if (isSupabaseConfigured) {
    let query = supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (category && category !== 'all') query = query.eq('category_id', category);
    if (featured === 'true') query = query.eq('is_featured', true);
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }
  let products = readLocalDb().products;
  if (category && category !== 'all') {
    products = products.filter((p) => p.category_id === category);
  }
  if (featured === 'true') {
    products = products.filter((p) => p.is_featured);
  }
  return products.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function getProductById(id) {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  }
  return readLocalDb().products.find((p) => p.id === id) || null;
}

export async function createProduct(payload) {
  const record = {
    category_id: payload.category_id || 'garlands',
    name_en: payload.name_en || '',
    name_hi: payload.name_hi || payload.name_en || '',
    name_gu: payload.name_gu || payload.name_en || '',
    description_en: payload.description_en || '',
    description_hi: payload.description_hi || payload.description_en || '',
    description_gu: payload.description_gu || payload.description_en || '',
    price_min: Number(payload.price_min) || 0,
    price_max: Number(payload.price_max) || Number(payload.price_min) || 0,
    making_time_en: payload.making_time_en || '2 Hours',
    making_time_hi: payload.making_time_hi || payload.making_time_en || '2 घंटे',
    making_time_gu: payload.making_time_gu || payload.making_time_en || '2 કલાક',
    availability: ['ready_today', 'made_to_order', 'seasonal'].includes(payload.availability)
      ? payload.availability
      : 'made_to_order',
    is_featured: Boolean(payload.is_featured),
    images: Array.isArray(payload.images) ? payload.images : []
  };

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('products')
      .insert(record)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const db = readLocalDb();
  const newItem = {
    id: `prod-${crypto.randomUUID().slice(0, 8)}`,
    ...record,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  db.products.unshift(newItem);
  writeLocalDb(db);
  return newItem;
}

export async function updateProduct(id, payload) {
  const updates = {
    ...(payload.category_id !== undefined && { category_id: payload.category_id }),
    ...(payload.name_en !== undefined && { name_en: payload.name_en }),
    ...(payload.name_hi !== undefined && { name_hi: payload.name_hi }),
    ...(payload.name_gu !== undefined && { name_gu: payload.name_gu }),
    ...(payload.description_en !== undefined && { description_en: payload.description_en }),
    ...(payload.description_hi !== undefined && { description_hi: payload.description_hi }),
    ...(payload.description_gu !== undefined && { description_gu: payload.description_gu }),
    ...(payload.price_min !== undefined && { price_min: Number(payload.price_min) || 0 }),
    ...(payload.price_max !== undefined && { price_max: Number(payload.price_max) || 0 }),
    ...(payload.making_time_en !== undefined && { making_time_en: payload.making_time_en }),
    ...(payload.making_time_hi !== undefined && { making_time_hi: payload.making_time_hi }),
    ...(payload.making_time_gu !== undefined && { making_time_gu: payload.making_time_gu }),
    ...(payload.availability !== undefined && { availability: payload.availability }),
    ...(payload.is_featured !== undefined && { is_featured: Boolean(payload.is_featured) }),
    ...(payload.images !== undefined && { images: Array.isArray(payload.images) ? payload.images : [] }),
    updated_at: new Date().toISOString()
  };

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .maybeSingle();
    if (error) throw error;
    return data;
  }

  const db = readLocalDb();
  const idx = db.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.products[idx] = { ...db.products[idx], ...updates };
  writeLocalDb(db);
  return db.products[idx];
}

export async function deleteProduct(id) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
  const db = readLocalDb();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);
  writeLocalDb(db);
  return db.products.length < before;
}

export async function bulkUpdateCategoryProducts(categoryId, payload) {
  const updates = {
    ...(payload.price_min !== undefined && { price_min: Number(payload.price_min) || 0 }),
    ...(payload.price_max !== undefined && { price_max: Number(payload.price_max) || 0 }),
    ...(payload.making_time_en !== undefined && { making_time_en: payload.making_time_en }),
    ...(payload.making_time_hi !== undefined && { making_time_hi: payload.making_time_hi }),
    ...(payload.making_time_gu !== undefined && { making_time_gu: payload.making_time_gu }),
    ...(payload.availability !== undefined && { availability: payload.availability }),
    updated_at: new Date().toISOString()
  };

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('category_id', categoryId)
      .select('id');
    if (error) throw error;
    return data?.length || 0;
  }

  const db = readLocalDb();
  let count = 0;
  db.products = db.products.map((p) => {
    if (p.category_id === categoryId) {
      count += 1;
      return { ...p, ...updates };
    }
    return p;
  });
  writeLocalDb(db);
  return count;
}

export async function getShopSettings() {
  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('shop_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
    if (error) throw error;
    if (data) return data;
  }
  return readLocalDb().shop_settings;
}

export async function updateShopSettings(payload) {
  const current = await getShopSettings();
  const next = {
    ...current,
    ...payload,
    id: 1,
    updated_at: new Date().toISOString()
  };

  if (isSupabaseConfigured) {
    const { data, error } = await supabase
      .from('shop_settings')
      .upsert(next)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const db = readLocalDb();
  db.shop_settings = next;
  writeLocalDb(db);
  return next;
}
