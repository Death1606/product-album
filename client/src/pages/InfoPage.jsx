import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, Info, Shield } from 'lucide-react';

const INFO_CONTENT = {
  en: {
    back: 'Back to Royal Album',
    title: 'Website Information & License',
    subtitle: 'About the Jay Velnath Full Ghar Digital Album & Usage Terms',
    aboutTitle: 'About This Album',
    aboutText:
      'Jay Velnath Full Ghar (Shri Laljibhai Devjibhai Makwana - Kukawa), located beside Hatkeshwar Mandir, Near Tower, Surendranagar, offers fresh floral garlands (Har), Gajra, Chotla-Veni, Tagar-Zari, Mandap, Car & Stage Decoration, Shravan Bilipatra & Lotus, and Pooja items (Shrifal, Agarbatti, Chundadi). This album lets you comfortably browse designs, estimated prices, and making times before contacting us on WhatsApp or visiting the shop.',
    photosTitle: 'Photos & Design Rights',
    photosText:
      'All product photos, floral arrangements, garlands, car decorations, gate designs, and mandap work displayed in this album belong to Jay Velnath Full Ghar. Price ranges and making times are indicative and may vary slightly based on seasonal flower availability.',
    licenseTitle: 'Software & Open-Source License',
    licenseText:
      'This web application is built with React, Vite, Express, Node.js, and Supabase. Application source code is provided under the MIT License; third-party icons (Lucide) and QR utilities (qrcode.react) remain under their respective open-source licenses.'
  },
  hi: {
    back: 'एल्बम पर वापस जाएं',
    title: 'वेबसाइट जानकारी और लाइसेंस',
    subtitle: 'जय वेलनाथ फूल घर डिजिटल एल्बम एवं उपयोग की शर्तें',
    aboutTitle: 'इस एल्बम के बारे में',
    aboutText:
      'जय वेलनाथ फूल घर (श्री लालजीभाई देवजीभाई मकवाणा - कुकावा), हाटकेश्वर मंदिर के पास, टावर के पास, सुरेन्द्रनगर में ताज़े फूलहार, गजरा, चोटला-वेणी, टगर-झारी, मंडप, कार व स्टेज सजावट, श्रावण मास में बिल्वपत्र व कमल के फूल तथा श्रीफल, अगरबत्ती, चूँदड़ी आदि पूजा सामग्री उपलब्ध है। यह एल्बम आपको घर बैठे डिज़ाइन, अनुमानित कीमत और बनने का समय देखने के लिए बनाया गया है।',
    photosTitle: 'फ़ोटो और डिज़ाइन अधिकार',
    photosText:
      'इस एल्बम में दिखाए गए सभी फूलों के डिज़ाइन, हार, कार, गेट और मंडप सजावट के फ़ोटो जय वेलनाथ फूल घर के हैं। कीमत और बनने का समय मौसम व फूलों की उपलब्धता के अनुसार थोड़ा बदल सकते हैं।',
    licenseTitle: 'सॉफ़्टवेयर और लाइसेंस',
    licenseText:
      'यह वेबसाइट React, Vite, Express, Node.js और Supabase की सहायता से बनाई गई है तथा MIT License के अंतर्गत है।'
  },
  gu: {
    back: 'આલ્બમ પર પાછા જાઓ',
    title: 'વેબસાઇટ માહિતી અને લાઇસન્સ',
    subtitle: 'જય વેલનાથ ફુલ ઘર ડિજિટલ આલ્બમ અને ઉપયોગની શરતો',
    aboutTitle: 'આ આલ્બમ વિશે',
    aboutText:
      'જય વેલનાથ ફુલ ઘર (શ્રી લાલજીભાઈ દેવજીભાઈ મકવાણા - કુકાવા), હાટકેશ્વર મંદિરની બાજુમાં, ટાવર પાસે, સુરેન્દ્રનગર ખાતે ફુલહાર, ગજરા, ચોટલા-વેણી, ટગર-ઝારી, બોય તેમજ મંડપ, મોટર, સ્ટેજ ડેકોરેશન, શ્રાવણ માસમાં બીલીપત્ર, કમળના ફૂલ અને શ્રીફળ, અગરબત્તી, ચૂંદડી, પૂજાપા વગેરે મળશે. આ આલ્બમ તમને ઘરે બેઠા ડિઝાઇન, અંદાજિત કિંમત અને બનાવવાનો સમય જોવા માટે બનાવવામાં આવ્યું છે.',
    photosTitle: 'ફોટા અને ડિઝાઇન હક્ક',
    photosText:
      'આ આલ્બમમાં દર્શાવેલ બધી ડિઝાઇન, હાર, કાર, ગેટ અને મંડપ શણગારના ફોટા જય વેલનાથ ફુલ ઘરના છે. કિંમત અને બનાવવાનો સમય મોસમ તથા ફૂલોની ઉપલબ્ધતા મુજબ થોડા બદલાઈ શકે છે.',
    licenseTitle: 'સોફ્ટવેર અને લાઇસન્સ',
    licenseText:
      'આ વેબસાઇટ React, Vite, Express, Node.js અને Supabase થી બનાવવામાં આવી છે અને MIT License હેઠળ છે.'
  }
};

export default function InfoPage({ lang }) {
  const c = INFO_CONTENT[lang] || INFO_CONTENT.en;

  return (
    <main className="container" style={{ maxWidth: 820 }}>
      <section className="album-section" style={{ marginBottom: 36 }}>
        <Link to="/" className="btn btn-outline" style={{ textDecoration: 'none', marginBottom: 16 }}>
          <ArrowLeft size={16} />
          {c.back}
        </Link>

        <div className="section-header" style={{ textAlign: 'left' }}>
          <h1 className="section-title">{c.title}</h1>
          <p className="section-subtitle">{c.subtitle}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'relative' }}>
          <div className="contact-box">
            <h3>
              <Info size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
              {c.aboutTitle}
            </h3>
            <p style={{ margin: 0, color: 'var(--ink-muted)' }}>{c.aboutText}</p>
          </div>

          <div className="contact-box">
            <h3>
              <Shield size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
              {c.photosTitle}
            </h3>
            <p style={{ margin: 0, color: 'var(--ink-muted)' }}>{c.photosText}</p>
          </div>

          <div className="contact-box">
            <h3>
              <FileText size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
              {c.licenseTitle}
            </h3>
            <p style={{ margin: 0, color: 'var(--ink-muted)' }}>{c.licenseText}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
