-- Jay Velnath Full Ghar - Initial Seed Data for Supabase
-- Run this in your Supabase SQL Editor AFTER running schema.sql

insert into public.categories (id, name_en, name_hi, name_gu, sort_order)
values
  ('garlands', 'Wedding Garlands (Varmala)', 'वरमाला और विवाह हार', 'વરમાળા અને લગ્ન હાર', 1),
  ('bouquets', 'Royal Bouquets', 'शाही गुलदस्ते', 'શાહી બુકે (ગુલદસ્તા)', 2),
  ('decor', 'Car & Mandap Decor', 'कार और मंडप सजावट', 'કાર અને મંડપ શણગાર', 3),
  ('pooja', 'Pooja & Toran', 'पूजा और तोरण', 'પૂજા અને તોરણ', 4),
  ('gajra', 'Gajra & Bridal Florals', 'गजरा और दुल्हन श्रृंगार', 'ગજરા અને દુલ્હન શણગાર', 5)
on conflict (id) do nothing;

insert into public.shop_settings (
  id, whatsapp_contacts, address_en, address_hi, address_gu, email, map_url, socials
)
values (
  1,
  '[
    {"label_en": "Main Shop Counter", "label_hi": "मुख्य दुकान काउंटर", "label_gu": "મુખ્ય દુકાન કાઉન્ટર", "phone": "919876543210"},
    {"label_en": "Owner (Wedding & Bulk Orders)", "label_hi": "मालिक (शादी और बड़े ऑर्डर)", "label_gu": "માલિક (લગ્ન અને મોટા ઓર્ડર)", "phone": "919876543211"}
  ]'::jsonb,
  'Shop No. 12, Near Temple Chowk, Main Bazaar Road, Gujarat 360001 (Placeholder)',
  'दुकान नं. 12, मंदिर चौक के पास, मेन बाज़ार रोड, गुजरात 360001 (प्लेसहोल्डर)',
  'દુકાન નં. 12, મંદિર ચોક પાસે, મેઈન બજાર રોડ, ગુજરાત 360001 (પ્લેસહોલ્ડર)',
  'jayvelnathfullghar@example.com',
  'https://maps.google.com/?q=Gujarat+India',
  '{"instagram": "https://instagram.com/", "facebook": "https://facebook.com/", "youtube": "https://youtube.com/"}'::jsonb
)
on conflict (id) do nothing;

-- Optional sample products so your gallery isn't empty on first launch
insert into public.products (
  category_id, name_en, name_hi, name_gu,
  description_en, description_hi, description_gu,
  price_min, price_max,
  making_time_en, making_time_hi, making_time_gu,
  availability, is_featured, images
)
values
  (
    'garlands',
    'Rajwadi Rose & Mogra Varmala', 'रजवाड़ी गुलाब और मोगरा वरमाला', 'રજવાડી ગુલાબ અને મોગરા વરમાળા',
    'Hand-woven double-layer red rose petals with fragrant fresh mogra buds and golden zari ribbon finish.',
    'ताजे लाल गुलाब की पंखुड़ियों और सुगंधित मोगरा कलियों से हाथ से बनी शाही वरमाला।',
    'તાજા લાલ ગુલાબની પાંદડીઓ અને સુગંધિત મોગરાની કળીઓથી હાથથી બનાવેલ શાહી વરમાળા.',
    1800, 3200,
    '4 - 5 Hours', '4 - 5 घंटे', '4 - 5 કલાક',
    'made_to_order', true, array['/samples/varmala-rose.svg', '/samples/varmala-detail.svg']
  ),
  (
    'bouquets',
    'Emperor Velvet Rose Bouquet', 'सम्राट वेलवेट गुलाब गुलदस्ता', 'સમ્રાટ વેલ્વેટ ગુલાબ બુકે',
    '24 fresh long-stem crimson roses wrapped in rich gold-trimmed royal fabric with seasonal greens.',
    'सुनहरे रिबन और ताजे 24 लाल गुलाबों का भव्य शाही गुलदस्ता।',
    'સોનેરી રિબન અને તાજા 24 લાલ ગુલાબોનો ભવ્ય શાહી બુકે.',
    750, 1400,
    '30 - 45 Mins', '30 - 45 मिनट', '30 - 45 મિનિટ',
    'ready_today', true, array['/samples/royal-bouquet.svg']
  );
