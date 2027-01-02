import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MessageCircle, Search } from 'lucide-react';
import HeroCarousel from '../components/HeroCarousel';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import FaqSection from '../components/FaqSection';
import HowItWorksSection from '../components/HowItWorksSection';
import ContactFooter from '../components/ContactFooter';
import { pickLocalized } from '../i18n/translations';

const ALBUM_PAGE_SIZE = 10;

export default function HomePage({
  categories,
  products,
  settings,
  lang,
  t,
  selectedIds,
  savedIds,
  onToggleSelect,
  onToggleSave,
  onOpenWhatsapp,
  onNotify
}) {
  const { id: sharedProductId } = useParams();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [modalProduct, setModalProduct] = useState(null);

  useEffect(() => {
    if (sharedProductId && products.length > 0) {
      const found = products.find((p) => p.id === sharedProductId);
      if (found) setModalProduct(found);
    }
  }, [sharedProductId, products]);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.is_featured),
    [products]
  );

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (activeCategory !== 'all' && p.category_id !== activeCategory) return false;
      if (!q) return true;
      return (
        (p.name_en || '').toLowerCase().includes(q) ||
        (p.name_hi || '').toLowerCase().includes(q) ||
        (p.name_gu || '').toLowerCase().includes(q)
      );
    });
  }, [products, activeCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(visibleProducts.length / ALBUM_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = useMemo(
    () => visibleProducts.slice((safePage - 1) * ALBUM_PAGE_SIZE, safePage * ALBUM_PAGE_SIZE),
    [visibleProducts, safePage]
  );

  const selectedProducts = useMemo(
    () => products.filter((p) => selectedIds.includes(p.id)),
    [products, selectedIds]
  );

  const relatedProducts = useMemo(() => {
    if (!modalProduct) return [];
    return products
      .filter((p) => p.category_id === modalProduct.category_id && p.id !== modalProduct.id)
      .slice(0, 2);
  }, [modalProduct, products]);

  const handleShare = async (product) => {
    const shareUrl = `${window.location.origin}/product/${product.id}`;
    const title = pickLocalized(product, 'name', lang);
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `${title} — ₹${product.price_min}–₹${product.price_max}`,
          url: shareUrl
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      onNotify(t.copiedLink);
    } catch {
      onNotify(shareUrl);
    }
  };

  return (
    <>
      <main className="container">
      {/* Outer Framed Royal Board (References 1, 3, 4) */}
      <div className="royal-board">
        <HeroCarousel
          products={featuredProducts.length ? featuredProducts : products.slice(0, 3)}
          lang={lang}
          t={t}
          selectedIds={selectedIds}
          savedIds={savedIds}
          onToggleSelect={onToggleSelect}
          onToggleSave={onToggleSave}
          onOpenModal={setModalProduct}
        />

        {/* Gallery Section */}
        <section id="album" className="gallery-section">
          <div className="editorial-header">
            <div>
              <h2>{t.galleryHeading}</h2>
              <p>{t.gallerySubheading}</p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <select
                aria-label={t.allCategories}
                value={activeCategory}
                onChange={(e) => {
                  setActiveCategory(e.target.value);
                  setPage(1);
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: 12,
                  border: '1px solid rgba(249, 115, 22, 0.3)',
                  background: 'rgba(255, 255, 255, 0.95)',
                  color: 'var(--ink)',
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}
              >
                <option value="all">
                  {t.allCategories} ({products.length})
                </option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {pickLocalized(cat, 'name', lang)} (
                    {products.filter((p) => p.category_id === cat.id).length})
                  </option>
                ))}
              </select>

              <div style={{ position: 'relative', width: 'min(260px, 100%)' }}>
                <Search size={15} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--ink-muted)' }} />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  style={{
                    width: '100%',
                    padding: '8px 12px 8px 34px',
                    borderRadius: 12,
                    border: '1px solid rgba(249, 115, 22, 0.3)',
                    background: 'rgba(255, 255, 255, 0.95)',
                    color: 'var(--ink)',
                    fontSize: '0.9rem'
                  }}
                />
              </div>
            </div>
          </div>

          <div className="product-grid">
            {pagedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                lang={lang}
                t={t}
                isSelected={selectedIds.includes(product.id)}
                isSaved={savedIds.includes(product.id)}
                onToggleSelect={onToggleSelect}
                onToggleSave={onToggleSave}
                onShare={handleShare}
                onOpenModal={setModalProduct}
              />
            ))}
          </div>

          {pagedProducts.length === 0 && (
            <div className="contact-box" style={{ textAlign: 'center', marginTop: 12 }}>
              <p style={{ margin: '0 0 12px', fontWeight: 600, color: 'var(--ink-muted)' }}>
                {lang === 'hi'
                  ? 'इस खोज से मेल खाने वाला कोई डिज़ाइन नहीं मिला।'
                  : lang === 'gu'
                    ? 'આ શોધ મુજબ કોઈ ડિઝાઇન મળી નથી.'
                    : 'No designs matched your search.'}
              </p>
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                  setPage(1);
                }}
              >
                {t.clearSaved}
              </button>
            </div>
          )}

          {totalPages > 1 && (
            <div className="pagination-bar">
              <button
                type="button"
                className="btn btn-outline"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={17} />
                {t.prevBtn}
              </button>

              <div className="page-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (num) =>
                      num === 1 ||
                      num === totalPages ||
                      Math.abs(num - safePage) <= 1
                  )
                  .reduce((acc, num, idx, arr) => {
                    if (idx > 0 && num - arr[idx - 1] > 1) acc.push('...');
                    acc.push(num);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    item === '...' ? (
                      <span key={`dots-${idx}`} style={{ padding: '0 4px', fontWeight: 700 }}>
                        …
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        className={`page-num-btn ${item === safePage ? 'active' : ''}`}
                        onClick={() => setPage(item)}
                      >
                        {item}
                      </button>
                    )
                  )}
              </div>

              <button
                type="button"
                className="btn btn-outline"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                {t.nextBtn}
                <ChevronRight size={17} />
              </button>
            </div>
          )}

          {selectedProducts.length > 0 && (
            <div className="floating-inquiry-bar">
              <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                {selectedProducts.length} {t.selectedCountLabel}
              </div>
              <button
                type="button"
                className="btn btn-whatsapp"
                onClick={() => onOpenWhatsapp(selectedProducts)}
              >
                <MessageCircle size={18} />
                {t.sendWhatsappBtn}
              </button>
            </div>
          )}
        </section>
      </div>

      <HowItWorksSection t={t} />
      <FaqSection t={t} />
    </main>

    <ContactFooter settings={settings} lang={lang} t={t} />

    <ProductModal
        product={modalProduct}
        relatedProducts={relatedProducts}
        lang={lang}
        t={t}
        isSelected={modalProduct ? selectedIds.includes(modalProduct.id) : false}
        isSaved={modalProduct ? savedIds.includes(modalProduct.id) : false}
        onSelectProduct={setModalProduct}
        onToggleSelect={onToggleSelect}
        onToggleSave={onToggleSave}
        onShare={handleShare}
        onClose={() => {
          setModalProduct(null);
          if (sharedProductId) navigate('/', { replace: true });
        }}
      />
    </>
  );
}
