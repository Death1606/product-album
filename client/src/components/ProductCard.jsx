import { Check, Heart, Maximize2, Share2 } from 'lucide-react';
import { pickLocalized } from '../i18n/translations';

export default function ProductCard({
  product,
  lang,
  t,
  isSelected,
  isSaved,
  onToggleSelect,
  onToggleSave,
  onShare,
  onOpenModal
}) {
  const title = pickLocalized(product, 'name', lang);
  const makingTime = pickLocalized(product, 'making_time', lang);
  const cover = product.images?.[0] || '/samples/varmala-rose.svg';
  const photoCount = product.images?.length || 1;

  return (
    <article className="product-card">
      <div className="card-top-icons">
        <button
          type="button"
          className="corner-icon-btn"
          onClick={() => onOpenModal(product)}
          title={t.viewPhotos}
          aria-label={t.viewPhotos}
        >
          <Maximize2 size={14} />
        </button>

        <span className={`availability-badge avail-${product.availability}`}>
          {t[product.availability]}
        </span>

        <button
          type="button"
          className={`corner-icon-btn ${isSaved ? 'saved' : ''}`}
          onClick={() => onToggleSave(product.id)}
          title={isSaved ? t.savedItem : t.saveItem}
          aria-label={isSaved ? t.savedItem : t.saveItem}
        >
          <Heart size={14} fill={isSaved ? '#fcf8f0' : 'none'} />
        </button>
      </div>

      <div className="card-img-wrap" onClick={() => onOpenModal(product)}>
        <img src={cover} alt={title} loading="lazy" />
        {photoCount > 1 && (
          <span className="photo-count-badge">
            {photoCount} {t.photosLabel}
          </span>
        )}
      </div>

      <h3 className="card-title">{title}</h3>

      <div className="card-stats">
        <div>
          <span className="stat-label">{t.priceRange}</span>
          <span className="stat-value">
            ₹{product.price_min} – ₹{product.price_max}
          </span>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span className="stat-label">{t.makingTime}</span>
          <span className="stat-value">{makingTime}</span>
        </div>
      </div>

      <div className="card-actions">
        <button
          type="button"
          className={`btn ${isSelected ? 'btn-royal' : 'btn-gold'}`}
          onClick={() => onToggleSelect(product.id)}
        >
          {isSelected && <Check size={15} />}
          {isSelected ? t.selectedForWhatsapp : t.selectForWhatsapp}
        </button>

        <button
          type="button"
          className="btn btn-outline btn-icon"
          title={t.shareFamily}
          aria-label={t.shareFamily}
          onClick={() => onShare(product)}
        >
          <Share2 size={15} />
        </button>
      </div>
    </article>
  );
}
