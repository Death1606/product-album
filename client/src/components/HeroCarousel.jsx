import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Heart, Check, Maximize2 } from 'lucide-react';
import { pickLocalized } from '../i18n/translations';

export default function HeroCarousel({
  products,
  lang,
  t,
  selectedIds,
  savedIds,
  onToggleSelect,
  onToggleSave,
  onOpenModal
}) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef(null);

  useEffect(() => {
    if (products.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % products.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [products.length]);

  useEffect(() => {
    if (index >= products.length) setIndex(0);
  }, [products.length, index]);

  if (!products.length) {
    return (
      <section id="home">
        <div className="editorial-header">
          <div>
            <h1>{t.heroHeading}</h1>
            <p>{t.heroSubheading}</p>
          </div>
        </div>
        <div className="hero-spread" style={{ minHeight: 300, justifyItems: 'center' }}>
          <div style={{ gridColumn: '1 / -1', color: 'var(--ink-muted)', fontWeight: 600 }}>
            Loading…
          </div>
        </div>
      </section>
    );
  }

  const item = products[index] || products[0];
  const title = pickLocalized(item, 'name', lang);
  const desc = pickLocalized(item, 'description', lang);
  const makingTime = pickLocalized(item, 'making_time', lang);
  const isSelected = selectedIds.includes(item.id);
  const isSaved = savedIds.includes(item.id);
  const photo = item.images?.[0] || '/samples/varmala-rose.svg';
  const padNum = (n) => String(n).padStart(2, '0');

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || products.length <= 1) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 45) {
      if (diff < 0) {
        setIndex((prev) => (prev + 1) % products.length);
      } else {
        setIndex((prev) => (prev - 1 + products.length) % products.length);
      }
    }
    touchStartX.current = null;
  };

  return (
    <section id="home">
      <div className="editorial-header">
        <div>
          <h1>{t.heroHeading}</h1>
          <p>{t.heroSubheading}</p>
        </div>
        {products.length > 1 && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="corner-icon-btn"
              onClick={() => setIndex((prev) => (prev - 1 + products.length) % products.length)}
              aria-label="Previous featured product"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="corner-icon-btn"
              onClick={() => setIndex((prev) => (prev + 1) % products.length)}
              aria-label="Next featured product"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Double-Page Lookbook Spread */}
      <div
        className="hero-spread"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Left Page: Matted Photo Plate */}
        <div className="hero-plate-frame" onClick={() => onOpenModal(item)} title={t.viewPhotos}>
          <img src={photo} alt={title} />
          <span className="spread-counter">
            {padNum(index + 1)} / {padNum(products.length)}
          </span>
        </div>

        {/* Right Page: Editorial Story & Specs */}
        <div className="hero-story">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <span className="availability-badge avail-made_to_order">{t.mostSoldBadge}</span>
            <span className={`availability-badge avail-${item.availability}`}>
              {t[item.availability]}
            </span>
          </div>

          <h2 className="hero-product-title">{title}</h2>
          <p style={{ margin: 0, color: 'var(--ink-muted)', fontSize: '0.96rem' }}>{desc}</p>

          <div className="editorial-specs">
            <div>
              <span className="spec-label">{t.priceRange}</span>
              <span className="spec-value">
                ₹{item.price_min} – ₹{item.price_max}
              </span>
            </div>
            <div>
              <span className="spec-label">
                <Clock size={12} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 4 }} />
                {t.makingTime}
              </span>
              <span className="spec-value">{makingTime}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              className={`btn ${isSelected ? 'btn-royal' : 'btn-gold'}`}
              onClick={() => onToggleSelect(item.id)}
            >
              {isSelected && <Check size={16} />}
              {isSelected ? t.selectedForWhatsapp : t.selectForWhatsapp}
            </button>

            <button
              type="button"
              className={`btn btn-outline ${isSaved ? 'selected' : ''}`}
              onClick={() => onToggleSave(item.id)}
            >
              <Heart size={15} fill={isSaved ? '#fcf8f0' : 'none'} />
              {isSaved ? t.savedItem : t.saveItem}
            </button>

            <button type="button" className="btn btn-outline" onClick={() => onOpenModal(item)}>
              <Maximize2 size={15} />
              {t.viewPhotos}
            </button>
          </div>
        </div>
      </div>

      {products.length > 1 && (
        <div className="hero-controls" style={{ justifyContent: 'center' }}>
          <div className="carousel-dots">
            {products.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={`carousel-dot ${i === index ? 'active' : ''}`}
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
