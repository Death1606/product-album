const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

async function handleJson(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export async function fetchCategories() {
  if (window.__STATIC_PREVIEW_DATA__?.categories) {
    return window.__STATIC_PREVIEW_DATA__.categories;
  }
  return handleJson(await fetch(`${API_BASE}/categories`));
}

export async function fetchProducts(category = 'all') {
  if (window.__STATIC_PREVIEW_DATA__?.products) {
    const all = window.__STATIC_PREVIEW_DATA__.products;
    return category && category !== 'all' ? all.filter((p) => p.category_id === category) : all;
  }
  const qs = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
  return handleJson(await fetch(`${API_BASE}/products${qs}`));
}

export async function fetchProductById(id) {
  if (window.__STATIC_PREVIEW_DATA__?.products) {
    return window.__STATIC_PREVIEW_DATA__.products.find((p) => p.id === id) || null;
  }
  return handleJson(await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`));
}

export async function fetchSettings() {
  if (window.__STATIC_PREVIEW_DATA__?.settings) {
    return window.__STATIC_PREVIEW_DATA__.settings;
  }
  return handleJson(await fetch(`${API_BASE}/settings`));
}

export async function verifyOwnerPin(pin) {
  const res = await fetch(`${API_BASE}/owner/verify-pin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pin })
  });
  return handleJson(res);
}

export async function uploadProductImages(pin, files) {
  const form = new FormData();
  for (const file of files) {
    form.append('images', file);
  }
  const res = await fetch(`${API_BASE}/owner/upload`, {
    method: 'POST',
    headers: { 'x-owner-pin': pin },
    body: form
  });
  return handleJson(res);
}

export async function createProduct(pin, payload) {
  const res = await fetch(`${API_BASE}/owner/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-owner-pin': pin
    },
    body: JSON.stringify(payload)
  });
  return handleJson(res);
}

export async function updateProduct(pin, id, payload) {
  const res = await fetch(`${API_BASE}/owner/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'x-owner-pin': pin
    },
    body: JSON.stringify(payload)
  });
  return handleJson(res);
}

export async function deleteProduct(pin, id) {
  const res = await fetch(`${API_BASE}/owner/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { 'x-owner-pin': pin }
  });
  return handleJson(res);
}

export async function updateShopSettings(pin, payload) {
  const res = await fetch(`${API_BASE}/owner/settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'x-owner-pin': pin
    },
    body: JSON.stringify(payload)
  });
  return handleJson(res);
}

export async function bulkUpdateCategory(pin, categoryId, payload) {
  const res = await fetch(`${API_BASE}/owner/categories/${encodeURIComponent(categoryId)}/bulk-update`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'x-owner-pin': pin
    },
    body: JSON.stringify(payload)
  });
  return handleJson(res);
}
