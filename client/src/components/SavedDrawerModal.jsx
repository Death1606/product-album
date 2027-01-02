import { useEffect } from 'react';
import { MessageCircle, Trash2, X } from 'lucide-react';
import { pickLocalized } from '../i18n/translations';

export default function SavedDrawerModal({
  isOpen,
  onClose,
  savedProducts,
  lang,
  t,
  title,
  subtitle,
  emptyText,
  onRemoveSaved,
  onClearSaved,
  onSendWhatsapp
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        <h2 className="section-title" style={{ textAlign: 'left' }}>
          {title || t.savedDrawerTitle}
        </h2>
        <p style={{ color: 'var(--ink-muted)', marginTop: 4, marginBottom: 16 }}>
          {subtitle || t.savedDrawerSub}
        </p>

        {savedProducts.length === 0 ? (
          <div
            style={{
              padding: 28,
              textAlign: 'center',
              background: 'var(--parchment-dark)',
              borderRadius: 12,
              border: '2px dashed var(--gold-border)'
            }}
          >
            <p style={{ margin: 0, fontWeight: 600 }}>{emptyText || t.emptySaved}</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {savedProducts.map((item) => {
                const title = pickLocalized(item, 'name', lang);
                const making = pickLocalized(item, 'making_time', lang);
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      background: '#fffdf7',
                      border: '2px solid var(--gold-border)',
                      borderRadius: 12,
                      padding: 10
                    }}
                  >
                    <img
                      src={item.images?.[0] || '/samples/varmala-rose.svg'}
                      alt={title}
                      style={{
                        width: 78,
                        height: 62,
                        objectFit: 'cover',
                        borderRadius: 8,
                        border: '1px solid var(--gold-border)',
                        flexShrink: 0
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--royal-red-deep)' }}>{title}</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                        ₹{item.price_min} – ₹{item.price_max} • {making}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-icon"
                      onClick={() => onRemoveSaved(item.id)}
                      aria-label="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', marginTop: 18 }}>
              <button type="button" className="btn btn-outline" onClick={onClearSaved}>
                {t.clearSaved}
              </button>
              <button
                type="button"
                className="btn btn-whatsapp"
                onClick={() => onSendWhatsapp(savedProducts)}
              >
                <MessageCircle size={17} />
                {t.sendWhatsappBtn} ({savedProducts.length})
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
