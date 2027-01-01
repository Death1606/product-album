import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRouter from './routes/api.js';
import { isSupabaseConfigured } from './config/supabase.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true
  })
);
app.use(express.json({ limit: '4mb' }));
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/', (_req, res) => {
  res.send(
    'Jay Velnath Full Ghar API is running. Open http://localhost:5173 to view the website.'
  );
});

app.use('/api', apiRouter);

app.listen(PORT, () => {
  console.log(`Jay Velnath Full Ghar API running on http://localhost:${PORT}`);
  console.log(`Storage mode: ${isSupabaseConfigured ? 'Supabase' : 'Local JSON fallback'}`);
});
