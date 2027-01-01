import { Link } from 'react-router-dom';
import { ExternalLink, FileText, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { pickLocalized } from '../i18n/translations';

export default function ContactFooter({ settings, lang, t }) {
  if (!settings) return null;
  const address = pickLocalized(settings, 'address', lang);

  return (
    <footer id="contact" className="album-section" style={{ marginBottom: 36 }}>
      <div className="section-header">
        <h2 className="section-title">{t.contactHeading}</h2>
        <p className="section-subtitle">{t.contactSubheading}</p>
        <div className="royal-divider">
          <span className="royal-divider-line" />
          <span>✦</span>
          <span className="royal-divider-line" />
        </div>
      </div>

      <div className="contact-grid">
        <div className="contact-box">
          <h3>
            <MapPin size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
            {t.addressTitle}
          </h3>
          <p style={{ margin: '0 0 12px', color: 'var(--ink-muted)' }}>{address}</p>
          {settings.map_url && (
            <a
              href={settings.map_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold"
              style={{ textDecoration: 'none' }}
            >
              {t.openMaps}
              <ExternalLink size={15} />
            </a>
          )}
        </div>

        <div className="contact-box">
          <h3>
            <Phone size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
            {t.whatsappTitle}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(settings.whatsapp_contacts || [])
              .filter((c) => String(c.phone || '').trim())
              .map((c, idx) => {
              const cleanPhone = String(c.phone || '').replace(/[^0-9]/g, '');
              const label = pickLocalized(c, 'label', lang) || `Contact ${idx + 1}`;
              const type = c.type || 'both';
              const isCallOnly = type === 'call';
              return (
                <a
                  key={idx}
                  href={isCallOnly ? `tel:+${cleanPhone}` : `https://wa.me/${cleanPhone}`}
                  target={isCallOnly ? undefined : '_blank'}
                  rel={isCallOnly ? undefined : 'noopener noreferrer'}
                  className={isCallOnly ? 'btn btn-gold' : 'btn btn-whatsapp'}
                  style={{ justifyContent: 'space-between', textDecoration: 'none' }}
                >
                  <span>
                    {isCallOnly ? (
                      <Phone size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                    ) : (
                      <MessageCircle size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
                    )}
                    {label}
                  </span>
                  <span>+{cleanPhone}</span>
                </a>
              );
            })}
          </div>
        </div>

        <div className="contact-box">
          <h3>
            <Mail size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 6 }} />
            {t.emailSocialTitle}
          </h3>
          {settings.email && (
            <p style={{ margin: '0 0 10px' }}>
              <a href={`mailto:${settings.email}`} style={{ color: 'var(--royal-red-deep)', fontWeight: 700 }}>
                {settings.email}
              </a>
            </p>
          )}
          <div className="social-links">
            {settings.socials?.instagram && (
              <a href={settings.socials.instagram} target="_blank" rel="noopener noreferrer" className="social-chip">
                Instagram
              </a>
            )}
            {settings.socials?.facebook && (
              <a href={settings.socials.facebook} target="_blank" rel="noopener noreferrer" className="social-chip">
                Facebook
              </a>
            )}
            {settings.socials?.youtube && (
              <a href={settings.socials.youtube} target="_blank" rel="noopener noreferrer" className="social-chip">
                YouTube
              </a>
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 22,
          paddingTop: 14,
          borderTop: '1.5px solid rgba(184, 132, 42, 0.45)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          position: 'relative',
          fontSize: '0.9rem',
          color: 'var(--ink-muted)'
        }}
      >
        <span>© {new Date().getFullYear()} {t.shopName}</span>
        <Link
          to="/info"
          className="social-chip"
          style={{ padding: '6px 12px', fontSize: '0.86rem' }}
        >
          <FileText size={14} />
          {t.licenseInfo}
        </Link>
      </div>
    </footer>
  );
}
