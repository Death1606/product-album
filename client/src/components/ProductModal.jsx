import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Clock, Heart, Maximize2, Share2, X } from 'lucide-react';
import { pickLocalized } from '../i18n/translations';

export default function ProductModal({
  product,
  relatedProducts = [],
  lang,
  t,
  isSelected,
  isSaved,
  onSelectProduct,
  onToggleSelect,
  onToggleSave,
  onShare,
  onClose
}) {
  const [activePhoto, setActivePhoto] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    setActivePhoto(0);
    setFullscreen(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (fullscreen) {
          setFullscreen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, fullscreen, onClose]);

  if (!product) return null;

  const images = product.images?.length ? product.images : ['/samples/varmala-rose.svg'];

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || images.length <= 1) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 45) {
      if (diff < 0) {
        setActivePhoto((prev) => (prev + 1) % images.length);
      } else {
        setActivePhoto((prev) => (prev - 1 + images.length) % images.length);
      }
    }
    touchStartX.current = null;
  };
  const title = pickLocalized(product, 'name', lang);
  const desc = pickLocalized(product, 'description', lang);
  const makingTime = pickLocalized(product, 'making_time', lang);

  return (
    <>
      <div className="modal-backdrop" onClick={onClose}>
        <div
          className="modal-stage-card"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Close Bar */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
              aria-label={t.closeBtn}
              style={{ padding: '7px 14px' }}
            >
              <X size={18} />
              {t.closeBtn}
            </button>
          </div>

          {/* 3-Panel Stage Layout (Reference 2) */}
          <div className="stage-grid">
            {/* Left Panel: Related Items */}
            <div className="stage-side-panel">
              <div style={{ fontWeight: 800, fontSize: '0.9rem', letterSpacing: '0.02em', color: 'var(--ink)' }}>
                {t.galleryHeading}
              </div>
              {relatedProducts.length > 0 ? (
                relatedProducts.map((rel) => {
                  const relTitle = pickLocalized(rel, 'name', lang);
                  return (
                    <button
                      key={rel.id}
                      type="button"
                      className="related-mini-card"
                      onClick={() => onSelectProduct(rel)}
                    >
                      <img
                        src={rel.images?.[0] || '/samples/varmala-rose.svg'}
                        alt={relTitle}
                        style={{
                          width: 54,
                          height: 44,
                          objectFit: 'contain',
                          background: 'var(--parchment-dark)',
                          borderRadius: 8,
                          flexShrink: 0
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--royal-red-deep)' }}>
                          {relTitle}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                          ₹{rel.price_min} – ₹{rel.price_max}
                        </div>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div style={{ fontSize: '0.84rem', opacity: 0.85 }}>{desc}</div>
              )}
            </div>

            {/* Center Elevated Card */}
            <div className="stage-center-card">
              <h2 className="section-title" style={{ fontSize: '1.38rem' }}>
                {title}
              </h2>

              <div className="stage-photo-box" onClick={() => setFullscreen(true)} title={t.fullScreen}>
                <img src={images[activePhoto] || images[0]} alt={title} />

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="stage-arrow-btn"
                      style={{ left: 8 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhoto((prev) => (prev - 1 + images.length) % images.length);
                      }}
                      aria-label="Previous photo"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      className="stage-arrow-btn"
                      style={{ right: 8 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActivePhoto((prev) => (prev + 1) % images.length);
                      }}
                      aria-label="Next photo"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}

                <button
                  type="button"
                  className="photo-count-badge"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, border: 'none', cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFullscreen(true);
                  }}
                >
                  <Maximize2 size={13} />
                  {t.fullScreen}
                </button>
              </div>

              {images.length > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
                  {images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActivePhoto(i)}
                      style={{
                        padding: 0,
                        border: i === activePhoto ? '3px solid var(--royal-red)' : '2px solid var(--gold-border)',
                        borderRadius: 8,
                        overflow: 'hidden',
                        width: 62,
                        height: 48,
                        cursor: 'pointer'
                      }}
                    >
                      <img
                        src={img}
                        alt=""
                        style={{ width: '100%', height: '100%', objectFit: 'contain', background: 'var(--parchment-dark)' }}
                      />
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                className={`btn ${isSelected ? 'btn-royal' : 'btn-gold'}`}
                style={{ width: '100%' }}
                onClick={() => onToggleSelect(product.id)}
              >
                {isSelected && <Check size={16} />}
                {isSelected ? t.selectedForWhatsapp : t.selectForWhatsapp}
              </button>
            </div>

            {/* Right Panel: Price, Making Time, Save & Share */}
            <div className="stage-side-panel">
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', fontWeight: 700 }}>{t.priceRange}</div>
                <div style={{ fontSize: '1.55rem', fontWeight: 800, color: '#2c2d6e' }}>
                  ₹{product.price_min} – ₹{product.price_max}
                </div>
              </div>

              <div>
                <span className={`availability-badge avail-${product.availability}`}>
                  {t[product.availability]}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: 'var(--ink)' }}>
                <Clock size={16} />
                <span>
                  {t.makingTime}: {makingTime}
                </span>
              </div>

              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-muted)' }}>{desc}</p>

              <button
                type="button"
                className={`btn btn-outline ${isSaved ? 'selected' : ''}`}
                onClick={() => onToggleSave(product.id)}
              >
                <Heart size={16} fill={isSaved ? '#fff8eb' : 'none'} />
                {isSaved ? t.savedItem : t.saveItem}
              </button>

              <button type="button" className="btn btn-outline" onClick={() => onShare(product)}>
                <Share2 size={16} />
                {t.shareFamily}
              </button>
            </div>
          </div>
        </div>
      </div>

      {fullscreen && (
        <div
          className="fullscreen-lightbox"
          onClick={() => setFullscreen(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setFullscreen(false)}
            aria-label={t.closeBtn}
          >
            <X size={22} />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              className="lightbox-nav"
              style={{ left: 16 }}
              onClick={(e) => {
                e.stopPropagation();
                setActivePhoto((prev) => (prev - 1 + images.length) % images.length);
              }}
              aria-label="Previous photo"
            >
              <ChevronLeft size={22} />
            </button>
          )}

          <img
            src={images[activePhoto] || images[0]}
            alt={title}
            onClick={(e) => e.stopPropagation()}
          />

          {images.length > 1 && (
            <button
              type="button"
              className="lightbox-nav"
              style={{ right: 16 }}
              onClick={(e) => {
                e.stopPropagation();
                setActivePhoto((prev) => (prev + 1) % images.length);
              }}
              aria-label="Next photo"
            >
              <ChevronRight size={22} />
            </button>
          )}
        </div>
      )}
    </>
  );
}
