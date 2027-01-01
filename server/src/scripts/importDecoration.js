import fs from 'fs';
import path from 'path';
import { supabase, STORAGE_BUCKET, isSupabaseConfigured } from '../config/supabase.js';

if (!isSupabaseConfigured) {
  console.error('Supabase is not configured in server/.env');
  process.exit(1);
}

const BASE_DIR = 'E:\\DCIM\\Decoration';

const CATEGORIES = [
  {
    id: 'har',
    folder: 'Har',
    name_en: 'Har (Garlands & Varmala)',
    name_hi: 'हार और वरमाला',
    name_gu: 'હાર અને વરમાળા',
    title_en: 'Royal Har Design',
    title_hi: 'शाही हार डिज़ाइन',
    title_gu: 'શાહી હાર ડિઝાઇન',
    desc_en: 'Handcrafted fresh floral garland design. Contact us for custom flowers and size.',
    desc_hi: 'ताजे फूलों से हाथ से बना शाही हार। अपनी पसंद के फूल और साइज़ के लिए संपर्क करें।',
    desc_gu: 'તાજા ફૂલોથી હાથથી બનાવેલ શાહી હાર. કસ્ટમ ફૂલો અને સાઈઝ માટે સંપર્ક કરો.',
    price_min: 1500,
    price_max: 4000,
    making_time_en: '3 - 5 Hours',
    making_time_hi: '3 - 5 घंटे',
    making_time_gu: '3 - 5 કલાક',
    availability: 'made_to_order',
    sort_order: 1
  },
  {
    id: 'bouquets',
    folder: 'Bouquet',
    name_en: 'Bouquet',
    name_hi: 'गुलदस्ते (बुके)',
    name_gu: 'બુકે (ગુલદસ્તા)',
    title_en: 'Royal Bouquet',
    title_hi: 'शाही गुलदस्ता',
    title_gu: 'શાહી બુકે',
    desc_en: 'Fresh hand-arranged floral bouquet crafted for gifting and celebrations.',
    desc_hi: 'उपहार और खास अवसरों के लिए ताजे फूलों का शाही गुलदस्ता।',
    desc_gu: 'ભેટ અને ખાસ પ્રસંગો માટે તાજા ફૂલોનો શાહી બુકે.',
    price_min: 400,
    price_max: 1500,
    making_time_en: '30 - 45 Mins',
    making_time_hi: '30 - 45 मिनट',
    making_time_gu: '30 - 45 મિનિટ',
    availability: 'ready_today',
    sort_order: 2
  },
  {
    id: 'cars',
    folder: 'Cars',
    name_en: 'Cars (Car Decoration)',
    name_hi: 'कार सजावट',
    name_gu: 'કાર શણગાર',
    title_en: 'Wedding Car Decor',
    title_hi: 'शाही कार सजावट',
    title_gu: 'શાહી કાર શણગાર',
    desc_en: 'Fresh floral wedding car decoration with bonnet and handle styling.',
    desc_hi: 'ताजे फूलों से बोनट और हैंडल सहित पूरी कार की शाही सजावट।',
    desc_gu: 'તાજા ફૂલોથી બોનેટ અને હેન્ડલ સાથે આખી કારનો શાહી શણગાર.',
    price_min: 2000,
    price_max: 5500,
    making_time_en: '2 - 3 Hours',
    making_time_hi: '2 - 3 घंटे',
    making_time_gu: '2 - 3 કલાક',
    availability: 'made_to_order',
    sort_order: 3
  },
  {
    id: 'gate',
    folder: 'Gate',
    name_en: 'Gate (Entry Gate Decor)',
    name_hi: 'गेट सजावट',
    name_gu: 'ગેટ શણગાર',
    title_en: 'Royal Gate Decor',
    title_hi: 'शाही गेट सजावट',
    title_gu: 'શાહી ગેટ શણગાર',
    desc_en: 'Grand floral entrance gate decoration for weddings, events, and functions.',
    desc_hi: 'शादी और शुभ अवसरों के लिए मुख्य प्रवेश द्वार की भव्य फूलों की सजावट।',
    desc_gu: 'લગ્ન અને શુભ પ્રસંગો માટે મુખ્ય પ્રવેશદ્વારનો ભવ્ય ફૂલોનો શણગાર.',
    price_min: 3000,
    price_max: 8000,
    making_time_en: '4 - 6 Hours',
    making_time_hi: '4 - 6 घंटे',
    making_time_gu: '4 - 6 કલાક',
    availability: 'made_to_order',
    sort_order: 4
  },
  {
    id: 'mandap',
    folder: 'Mandap',
    name_en: 'Mandap (Mandap Decor)',
    name_hi: 'मंडप सजावट',
    name_gu: 'મંડપ શણગાર',
    title_en: 'Royal Mandap Decor',
    title_hi: 'शाही मंडप सजावट',
    title_gu: 'શાહી મંડપ શણગાર',
    desc_en: 'Complete royal floral mandap decoration tailored to your venue and theme.',
    desc_hi: 'आपके समारोह के अनुसार संपूर्ण शाही फूलों का मंडप सजावट डिज़ाइन।',
    desc_gu: 'તમારા પ્રસંગ મુજબ સંપૂર્ણ શાહી ફૂલોનો મંડપ શણગાર ડિઝાઇન.',
    price_min: 8000,
    price_max: 25000,
    making_time_en: '1 Day Advance',
    making_time_hi: '1 दिन पहले ऑर्डर',
    making_time_gu: '1 દિવસ અગાઉ ઓર્ડર',
    availability: 'made_to_order',
    sort_order: 5
  }
];

async function run() {
  console.log('1. Removing old products...');
  const { error: delProdErr } = await supabase
    .from('products')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');
  if (delProdErr) throw delProdErr;

  console.log('2. Replacing categories...');
  const { error: delCatErr } = await supabase.from('categories').delete().neq('id', '__none__');
  if (delCatErr) throw delCatErr;

  const categoryRows = CATEGORIES.map((c) => ({
    id: c.id,
    name_en: c.name_en,
    name_hi: c.name_hi,
    name_gu: c.name_gu,
    sort_order: c.sort_order
  }));
  const { error: insCatErr } = await supabase.from('categories').insert(categoryRows);
  if (insCatErr) throw insCatErr;

  console.log('3. Uploading photos & inserting products...');
  let totalUploaded = 0;

  for (const cat of CATEGORIES) {
    const dirPath = path.join(BASE_DIR, cat.folder);
    const files = fs
      .readdirSync(dirPath)
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
      .sort();

    console.log(`   -> ${cat.folder}: ${files.length} files`);

    const batchSize = 8;
    const productRows = [];

    for (let i = 0; i < files.length; i += batchSize) {
      const slice = files.slice(i, i + batchSize);
      const uploadedBatch = await Promise.all(
        slice.map(async (fileName, offset) => {
          const idx = i + offset + 1;
          const filePath = path.join(dirPath, fileName);
          const buffer = fs.readFileSync(filePath);
          const storagePath = `${cat.id}/${fileName}`;

          const { error: upErr } = await supabase.storage
            .from(STORAGE_BUCKET)
            .upload(storagePath, buffer, {
              contentType: 'image/jpeg',
              upsert: true
            });
          if (upErr) throw upErr;

          const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);

          return {
            category_id: cat.id,
            name_en: `${cat.title_en} #${idx}`,
            name_hi: `${cat.title_hi} #${idx}`,
            name_gu: `${cat.title_gu} #${idx}`,
            description_en: cat.desc_en,
            description_hi: cat.desc_hi,
            description_gu: cat.desc_gu,
            price_min: cat.price_min,
            price_max: cat.price_max,
            making_time_en: cat.making_time_en,
            making_time_hi: cat.making_time_hi,
            making_time_gu: cat.making_time_gu,
            availability: cat.availability,
            is_featured: idx <= 2,
            images: [pub.publicUrl]
          };
        })
      );
      productRows.push(...uploadedBatch);
      totalUploaded += uploadedBatch.length;
    }

    const { error: insProdErr } = await supabase.from('products').insert(productRows);
    if (insProdErr) throw insProdErr;
  }

  console.log(`Done! Uploaded and inserted ${totalUploaded} products across 5 categories.`);
}

run().catch((err) => {
  console.error('Import failed:', err);
  process.exit(1);
});
