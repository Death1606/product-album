function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function getSupabaseHeaders(env, extra = {}) {
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra
  };
}

function checkPin(request, env) {
  const expected = String(env.OWNER_PIN || '').trim();
  const provided = String(request.headers.get('x-owner-pin') || '').trim();
  return Boolean(expected && provided && provided === expected);
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const url = new URL(request.url);
  const pathParts = Array.isArray(params.path) ? params.path : params.path ? [params.path] : [];
  const route = '/' + pathParts.join('/');
  const method = request.method.toUpperCase();

  const supabaseUrl = String(env.SUPABASE_URL || '').replace(/\/$/, '');
  const bucket = env.SUPABASE_STORAGE_BUCKET || 'product-images';

  if (!supabaseUrl || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: 'Supabase environment variables are not configured on Cloudflare Pages.' }, 500);
  }

  try {
    // Health
    if (route === '/health' && method === 'GET') {
      return json({ ok: true, storageMode: 'supabase-cloudflare' });
    }

    // Categories
    if (route === '/categories' && method === 'GET') {
      const res = await fetch(`${supabaseUrl}/rest/v1/categories?select=*&order=sort_order.asc`, {
        headers: getSupabaseHeaders(env)
      });
      const data = await res.json();
      return json(data, res.status);
    }

    // Products list
    if (route === '/products' && method === 'GET') {
      let query = `${supabaseUrl}/rest/v1/products?select=*&order=created_at.desc`;
      const category = url.searchParams.get('category');
      const featured = url.searchParams.get('featured');
      if (category && category !== 'all') query += `&category_id=eq.${encodeURIComponent(category)}`;
      if (featured === 'true') query += `&is_featured=eq.true`;

      const res = await fetch(query, { headers: getSupabaseHeaders(env) });
      const data = await res.json();
      return json(data, res.status);
    }

    // Single product
    if (route.startsWith('/products/') && method === 'GET') {
      const id = route.split('/')[2];
      const res = await fetch(`${supabaseUrl}/rest/v1/products?id=eq.${encodeURIComponent(id)}&select=*`, {
        headers: getSupabaseHeaders(env)
      });
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) return json({ error: 'Product not found' }, 404);
      return json(data[0]);
    }

    // Settings
    if (route === '/settings' && method === 'GET') {
      const res = await fetch(`${supabaseUrl}/rest/v1/shop_settings?id=eq.1&select=*`, {
        headers: getSupabaseHeaders(env)
      });
      const data = await res.json();
      return json(Array.isArray(data) ? data[0] || null : data, res.status);
    }

    // Verify Owner PIN
    if (route === '/owner/verify-pin' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const expected = String(env.OWNER_PIN || '').trim();
      const provided = String(body?.pin || '').trim();
      if (expected && provided && provided === expected) {
        return json({ valid: true });
      }
      return json({ valid: false, error: 'Incorrect passcode' }, 401);
    }

    // Protected Owner Routes
    if (route.startsWith('/owner/')) {
      if (!checkPin(request, env)) {
        return json({ error: 'Invalid owner passcode' }, 401);
      }

      // Upload images
      if (route === '/owner/upload' && method === 'POST') {
        const formData = await request.formData();
        const files = formData.getAll('images');
        if (!files || files.length === 0) {
          return json({ error: 'No image files provided' }, 400);
        }

        const urls = [];
        for (const file of files) {
          const origName = file.name || 'photo.jpg';
          const ext = origName.includes('.') ? origName.slice(origName.lastIndexOf('.')) : '.jpg';
          const fileName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
          const buf = await file.arrayBuffer();

          const upRes = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${fileName}`, {
            method: 'POST',
            headers: {
              apikey: env.SUPABASE_SERVICE_ROLE_KEY,
              Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
              'Content-Type': file.type || 'image/jpeg',
              'x-upsert': 'false'
            },
            body: buf
          });
          if (!upRes.ok) {
            const errTxt = await upRes.text();
            return json({ error: errTxt || 'Upload failed' }, upRes.status);
          }
          urls.push(`${supabaseUrl}/storage/v1/object/public/${bucket}/${fileName}`);
        }
        return json({ urls });
      }

      // Create product
      if (route === '/owner/products' && method === 'POST') {
        const payload = await request.json();
        const record = {
          category_id: payload.category_id || 'har',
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

        const res = await fetch(`${supabaseUrl}/rest/v1/products`, {
          method: 'POST',
          headers: getSupabaseHeaders(env, { Prefer: 'return=representation' }),
          body: JSON.stringify(record)
        });
        const data = await res.json();
        return json(Array.isArray(data) ? data[0] : data, res.status === 201 ? 201 : res.status);
      }

      // Update / Delete product
      if (route.startsWith('/owner/products/')) {
        const id = route.split('/')[3];
        if (method === 'PUT') {
          const payload = await request.json();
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

          const res = await fetch(`${supabaseUrl}/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
            method: 'PATCH',
            headers: getSupabaseHeaders(env, { Prefer: 'return=representation' }),
            body: JSON.stringify(updates)
          });
          const data = await res.json();
          if (!Array.isArray(data) || data.length === 0) return json({ error: 'Product not found' }, 404);
          return json(data[0]);
        }

        if (method === 'DELETE') {
          const res = await fetch(`${supabaseUrl}/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: getSupabaseHeaders(env)
          });
          if (!res.ok) return json({ error: 'Delete failed' }, res.status);
          return json({ deleted: true });
        }
      }

      // Bulk update category
      if (route.startsWith('/owner/categories/') && route.endsWith('/bulk-update') && method === 'PUT') {
        const categoryId = route.split('/')[3];
        const payload = await request.json();
        const updates = {
          ...(payload.price_min !== undefined && { price_min: Number(payload.price_min) || 0 }),
          ...(payload.price_max !== undefined && { price_max: Number(payload.price_max) || 0 }),
          ...(payload.making_time_en !== undefined && { making_time_en: payload.making_time_en }),
          ...(payload.making_time_hi !== undefined && { making_time_hi: payload.making_time_hi }),
          ...(payload.making_time_gu !== undefined && { making_time_gu: payload.making_time_gu }),
          ...(payload.availability !== undefined && { availability: payload.availability }),
          updated_at: new Date().toISOString()
        };

        const res = await fetch(`${supabaseUrl}/rest/v1/products?category_id=eq.${encodeURIComponent(categoryId)}`, {
          method: 'PATCH',
          headers: getSupabaseHeaders(env, { Prefer: 'return=representation' }),
          body: JSON.stringify(updates)
        });
        const data = await res.json();
        return json({ updatedCount: Array.isArray(data) ? data.length : 0 });
      }

      // Update shop settings
      if (route === '/owner/settings' && method === 'PUT') {
        const payload = await request.json();
        const next = {
          ...payload,
          id: 1,
          updated_at: new Date().toISOString()
        };
        const res = await fetch(`${supabaseUrl}/rest/v1/shop_settings?on_conflict=id`, {
          method: 'POST',
          headers: getSupabaseHeaders(env, { Prefer: 'resolution=merge-duplicates,return=representation' }),
          body: JSON.stringify(next)
        });
        const data = await res.json();
        return json(Array.isArray(data) ? data[0] : data, res.status);
      }
    }

    return json({ error: 'Not found' }, 404);
  } catch (err) {
    return json({ error: err.message || 'Internal error' }, 500);
  }
}
