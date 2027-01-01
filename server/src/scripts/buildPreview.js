import fs from 'fs';
import path from 'path';
import { supabase, isSupabaseConfigured } from '../config/supabase.js';

if (!isSupabaseConfigured) {
  console.error('Supabase is not configured');
  process.exit(1);
}

const distDir = 'd:/web/client/dist';
const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
const assetsDir = path.join(distDir, 'assets');
const cssFile = fs.readdirSync(assetsDir).find((f) => f.endsWith('.css'));
const jsFile = fs.readdirSync(assetsDir).find((f) => f.endsWith('.js'));

const css = fs.readFileSync(path.join(assetsDir, cssFile), 'utf-8');
const js = fs.readFileSync(path.join(assetsDir, jsFile), 'utf-8');

const [{ data: categories }, { data: products }, { data: settings }] = await Promise.all([
  supabase.from('categories').select('*').order('sort_order'),
  supabase.from('products').select('*').order('created_at', { ascending: false }),
  supabase.from('shop_settings').select('*').eq('id', 1).single()
]);

const payload = JSON.stringify({ categories, products, settings }).replace(/<\/script/gi, '<\\/script');
const dataScript = `<script>window.__STATIC_PREVIEW_DATA__ = ${payload};</script>`;

let out = html.replace(/<link rel="stylesheet"[^>]*>/i, () => `<style>${css}</style>`);
out = out.replace(
  /<script type="module"[^>]*><\/script>/i,
  () => `${dataScript}\n<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>`
);

const outPath = 'd:/web/Jay-Velnath-Full-Ghar-Preview.html';
fs.writeFileSync(outPath, out, 'utf-8');
console.log(`Created ${outPath} (${Math.round(out.length / 1024)} KB)`);
