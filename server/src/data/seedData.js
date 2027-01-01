export const seedCategories = [
  {
    id: 'garlands',
    name_en: 'Wedding Garlands (Varmala)',
    name_hi: 'वरमाला और विवाह हार',
    name_gu: 'વરમાળા અને લગ્ન હાર',
    sort_order: 1
  },
  {
    id: 'bouquets',
    name_en: 'Royal Bouquets',
    name_hi: 'शाही गुलदस्ते',
    name_gu: 'શાહી બુકે (ગુલદસ્તા)',
    sort_order: 2
  },
  {
    id: 'decor',
    name_en: 'Car & Mandap Decor',
    name_hi: 'कार और मंडप सजावट',
    name_gu: 'કાર અને મંડપ શણગાર',
    sort_order: 3
  },
  {
    id: 'pooja',
    name_en: 'Pooja & Toran',
    name_hi: 'पूजा और तोरण',
    name_gu: 'પૂજા અને તોરણ',
    sort_order: 4
  },
  {
    id: 'gajra',
    name_en: 'Gajra & Bridal Florals',
    name_hi: 'गजरा और दुल्हन श्रृंगार',
    name_gu: 'ગજરા અને દુલ્હન શણગાર',
    sort_order: 5
  }
];

export const seedProducts = [
  {
    id: 'prod-1',
    category_id: 'garlands',
    name_en: 'Rajwadi Rose & Mogra Varmala',
    name_hi: 'रजवाड़ी गुलाब और मोगरा वरमाला',
    name_gu: 'રજવાડી ગુલાબ અને મોગરા વરમાળા',
    description_en: 'Hand-woven double-layer red rose petals with fragrant fresh mogra buds and golden zari ribbon finish.',
    description_hi: 'ताजे लाल गुलाब की पंखुड़ियों और सुगंधित मोगरा कलियों से हाथ से बनी शाही वरमाला।',
    description_gu: 'તાજા લાલ ગુલાબની પાંદડીઓ અને સુગંધિત મોગરાની કળીઓથી હાથથી બનાવેલ શાહી વરમાળા.',
    price_min: 1800,
    price_max: 3200,
    making_time_en: '4 - 5 Hours',
    making_time_hi: '4 - 5 घंटे',
    making_time_gu: '4 - 5 કલાક',
    availability: 'made_to_order',
    is_featured: true,
    images: ['/samples/varmala-rose.svg', '/samples/varmala-detail.svg']
  },
  {
    id: 'prod-2',
    category_id: 'garlands',
    name_en: 'Lotus & Pearl Maharaja Haar',
    name_hi: 'कमल और मोती महाराजा हार',
    name_gu: 'કમળ અને મોતી મહારાજા હાર',
    description_en: 'Regal pink lotus blossoms accented with pearl beads, crafted for grand wedding ceremonies.',
    description_hi: 'मोतियों और ताजे गुलाबी कमल के फूलों से सजा भव्य महाराजा हार।',
    description_gu: 'મોતી અને તાજા ગુલાબી કમળના ફૂલોથી સજાવેલ ભવ્ય મહારાજા હાર.',
    price_min: 2500,
    price_max: 4500,
    making_time_en: '1 Day Advance',
    making_time_hi: '1 दिन पहले ऑर्डर',
    making_time_gu: '1 દિવસ અગાઉ ઓર્ડર',
    availability: 'made_to_order',
    is_featured: true,
    images: ['/samples/lotus-haar.svg']
  },
  {
    id: 'prod-3',
    category_id: 'bouquets',
    name_en: 'Emperor Velvet Rose Bouquet',
    name_hi: 'सम्राट वेलवेट गुलाब गुलदस्ता',
    name_gu: 'સમ્રાટ વેલ્વેટ ગુલાબ બુકે',
    description_en: '24 fresh long-stem crimson roses wrapped in rich gold-trimmed royal fabric with seasonal greens.',
    description_hi: 'सुनहरे रिबन और ताजे 24 लाल गुलाबों का भव्य शाही गुलदस्ता।',
    description_gu: 'સોનેરી રિબન અને તાજા 24 લાલ ગુલાબોનો ભવ્ય શાહી બુકે.',
    price_min: 750,
    price_max: 1400,
    making_time_en: '30 - 45 Mins',
    making_time_hi: '30 - 45 मिनट',
    making_time_gu: '30 - 45 મિનિટ',
    availability: 'ready_today',
    is_featured: true,
    images: ['/samples/royal-bouquet.svg']
  },
  {
    id: 'prod-4',
    category_id: 'decor',
    name_en: 'Shahi Wedding Car Decoration',
    name_hi: 'शाही शादी कार सजावट',
    name_gu: 'શાહી લગ્ન કાર શણગાર',
    description_en: 'Full bonnet floral heart, door handle ribbons, and fresh marigold & orchid accents on site.',
    description_hi: 'ताजे ऑर्किड, गुलाब और गेंदे के फूलों से पूरी कार की शाही सजावट।',
    description_gu: 'તાજા ઓર્કિડ, ગુલાબ અને ગલગોટાના ફૂલોથી આખી કારનો શાહી શણગાર.',
    price_min: 2200,
    price_max: 5500,
    making_time_en: '2 - 3 Hours',
    making_time_hi: '2 - 3 घंटे',
    making_time_gu: '2 - 3 કલાક',
    availability: 'made_to_order',
    is_featured: true,
    images: ['/samples/car-decor.svg']
  },
  {
    id: 'prod-5',
    category_id: 'pooja',
    name_en: 'Marigold & Mango Leaf Royal Toran',
    name_hi: 'गेंदा और आम पत्ती शाही तोरण',
    name_gu: 'ગલગોટા અને આસોપાલવ શાહી તોરણ',
    description_en: 'Traditional festive doorway toran woven with fresh saffron marigolds, ashoka leaves, and rose bells.',
    description_hi: 'ताजे गेंदे, अशोक की पत्तियों और गुलाब से बना पारंपरिक मुख्य द्वार तोरण।',
    description_gu: 'તાજા ગલગોટા, આસોપાલવના પાન અને ગુલાબથી બનાવેલ પરંપરાગત તોરણ.',
    price_min: 350,
    price_max: 900,
    making_time_en: '1 - 2 Hours',
    making_time_hi: '1 - 2 घंटे',
    making_time_gu: '1 - 2 કલાક',
    availability: 'ready_today',
    is_featured: false,
    images: ['/samples/marigold-toran.svg']
  },
  {
    id: 'prod-6',
    category_id: 'gajra',
    name_en: 'Fragrant Mogra Bridal Gajra Set',
    name_hi: 'सुगंधित मोगरा दुल्हन गजरा सेट',
    name_gu: 'સુગંધિત મોગરા દુલ્હન ગજરા સેટ',
    description_en: 'Thick, long-lasting Madurai mogra veni & wrist gajra set, cooled and packed fresh.',
    description_hi: 'ताजे और खुशबूदार मदुरै मोगरा वेणी और कंगन गजरा सेट।',
    description_gu: 'તાજા અને સુગંધિત મદુરાઈ મોગરા વેણી અને હાથના ગજરાનો સેટ.',
    price_min: 200,
    price_max: 600,
    making_time_en: '30 Mins',
    making_time_hi: '30 मिनट',
    making_time_gu: '30 મિનિટ',
    availability: 'seasonal',
    is_featured: false,
    images: ['/samples/mogra-gajra.svg']
  }
];

export const seedShopSettings = {
  id: 1,
  whatsapp_contacts: [
    {
      label_en: 'Main Shop Counter',
      label_hi: 'मुख्य दुकान काउंटर',
      label_gu: 'મુખ્ય દુકાન કાઉન્ટર',
      phone: '919876543210'
    },
    {
      label_en: 'Owner (Wedding & Bulk Orders)',
      label_hi: 'मालिक (शादी और बड़े ऑर्डर)',
      label_gu: 'માલિક (લગ્ન અને મોટા ઓર્ડર)',
      phone: '919876543211'
    }
  ],
  address_en: 'Shop No. 12, Near Temple Chowk, Main Bazaar Road, Gujarat 360001 (Placeholder)',
  address_hi: 'दुकान नं. 12, मंदिर चौक के पास, मेन बाज़ार रोड, गुजरात 360001 (प्लेसहोल्डर)',
  address_gu: 'દુકાન નં. 12, મંદિર ચોક પાસે, મેઈન બજાર રોડ, ગુજરાત 360001 (પ્લેસહોલ્ડર)',
  email: 'jayvelnathfullghar@example.com',
  map_url: 'https://maps.google.com/?q=Gujarat+India',
  socials: {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    youtube: 'https://youtube.com/'
  }
};
