import { useEffect, useState } from 'react';
import { Calendar, MessageCircle, Phone, X } from 'lucide-react';
import { pickLocalized } from '../i18n/translations';

function formatRupees(val) {
  const num = Number(val);
  return Number.isFinite(num) ? `₹${num.toLocaleString('en-IN')}` : `₹${val}`;
}

export default function WhatsappModal({ isOpen, onClose, products, contacts, lang, t }) {
  const [eventDate, setEventDate] = useState('');
  const [eventNote, setEventNote] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const whatsappContacts = (contacts || []).filter(
    (c) => (c.type || 'both') !== 'call' && String(c.phone || '').trim()
  );

  const buildMessage = () => {
    const header =
      lang === 'hi'
        ? `*जय वेलनाथ फूल घर — पूछताछ*\nनमस्ते! मुझे इन डिज़ाइन के बारे में जानकारी चाहिए:`
        : lang === 'gu'
          ? `*જય વેલનાથ ફુલ ઘર — પૂછપરછ*\nનમસ્તે! મને નીચેની ડિઝાઇન વિશે માહિતી જોઈએ છે:`
          : `*Jay Velnath Full Ghar — Inquiry*\nNamaste! I would like to know more about:`;

    const priceWord = lang === 'hi' ? 'कीमत' : lang === 'gu' ? 'કિંમત' : 'Price';
    const timeWord = lang === 'hi' ? 'समय' : lang === 'gu' ? 'સમય' : 'Time';
    const photoWord = lang === 'hi' ? 'फ़ोटो' : lang === 'gu' ? 'ફોટો' : 'Photo';

    const lines = products.map((p, idx) => {
      const name = pickLocalized(p, 'name', lang);
      const time = pickLocalized(p, 'making_time', lang);
      const link = `${window.location.origin}/product/${p.id}`;
      return [
        `*${idx + 1}. ${name}*`,
        `• ${priceWord}: ${formatRupees(p.price_min)} – ${formatRupees(p.price_max)}`,
        `• ${timeWord}: ${time}`,
        `• ${photoWord}: ${link}`
      ].join('\n');
    });

    const extra = [];
    if (eventDate.trim()) {
      extra.push(
        lang === 'hi'
          ? `*तारीख:* ${eventDate.trim()}`
          : lang === 'gu'
            ? `*તારીખ:* ${eventDate.trim()}`
            : `*Event Date:* ${eventDate.trim()}`
      );
    }
    if (eventNote.trim()) {
      extra.push(
        lang === 'hi'
          ? `*स्थान / नोट:* ${eventNote.trim()}`
          : lang === 'gu'
            ? `*સ્થળ / નોંધ:* ${eventNote.trim()}`
            : `*Area / Note:* ${eventNote.trim()}`
      );
    }

    const fullText = [header, '', lines.join('\n\n'), ...(extra.length ? ['---', ...extra] : [])].join('\n');
    return encodeURIComponent(fullText);
  };

  const encodedText = buildMessage();

  const dateLabel =
    lang === 'hi' ? 'समारोह की तारीख (वैकल्पिक)' : lang === 'gu' ? 'પ્રસંગની તારીખ (વૈકલ્પિક)' : 'Event Date (Optional)';
  const noteLabel =
    lang === 'hi' ? 'शहर / विशेष नोट (वैकल्पिक)' : lang === 'gu' ? 'વિસ્તાર / ખાસ નોંધ (વૈકલ્પિક)' : 'Area / Note (Optional)';
  const noContactsMsg =
    lang === 'hi'
      ? 'अभी कोई व्हाट्सएप नंबर सेट नहीं है। कृपया मालिक पोर्टल में नंबर जोड़ें।'
      : lang === 'gu'
        ? 'હાલમાં કોઈ વોટ્સએપ નંબર સેટ નથી. કૃપા કરીને માલિક પોર્ટલમાં નંબર ઉમેરો.'
        : 'No WhatsApp-enabled numbers configured yet. Please add one in the Owner Portal.';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <h2 className="section-title" style={{ textAlign: 'left', fontSize: '1.45rem', paddingRight: 44 }}>
          {t.chooseWhatsappTitle}
        </h2>
        <p style={{ color: 'var(--ink-muted)', marginTop: 6, marginBottom: 14 }}>
          {t.chooseWhatsappSub}
        </p>

        <div className="form-grid" style={{ marginBottom: 16 }}>
          <div className="form-field">
            <label>
              <Calendar size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
              {dateLabel}
            </label>
            <input
              type="text"
              placeholder={lang === 'hi' ? 'जैसे: 15 फरवरी' : lang === 'gu' ? 'જેમ કે: 15 ફેબ્રુઆરી' : 'e.g. 15 Feb'}
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label>{noteLabel}</label>
            <input
              type="text"
              placeholder={lang === 'hi' ? 'जैसे: सुरेन्द्रनगर' : lang === 'gu' ? 'જેમ કે: સુરેન્દ્રનગર' : 'e.g. Surendranagar'}
              value={eventNote}
              onChange={(e) => setEventNote(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {whatsappContacts.length === 0 ? (
            <div style={{ padding: 14, borderRadius: 12, background: '#fff', color: 'var(--ink-muted)', fontWeight: 600 }}>
              {noContactsMsg}
            </div>
          ) : (
            whatsappContacts.map((c, idx) => {
              const cleanPhone = String(c.phone || '').replace(/[^0-9]/g, '');
              const label = pickLocalized(c, 'label', lang) || `Contact ${idx + 1}`;
              return (
                <a
                  key={idx}
                  href={`https://wa.me/${cleanPhone}?text=${encodedText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp"
                  style={{ justifyContent: 'space-between', padding: '13px 16px', textDecoration: 'none' }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <MessageCircle size={18} />
                    {label}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, opacity: 0.92 }}>
                    <Phone size={14} />+{cleanPhone}
                  </span>
                </a>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
