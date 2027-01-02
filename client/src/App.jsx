import { useCallback, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Header from './components/Header';
import SavedDrawerModal from './components/SavedDrawerModal';
import WhatsappModal from './components/WhatsappModal';
import HomePage from './pages/HomePage';
import OwnerPage from './pages/OwnerPage';
import InfoPage from './pages/InfoPage';
import { fetchCategories, fetchProducts, fetchSettings } from './services/api';
import { translations } from './i18n/translations';

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname === '/info' || pathname === '/owner') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [pathname]);
  return null;
}

export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('jv_lang') || 'en');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(null);

  const [savedIds, setSavedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('jv_saved_ids') || '[]');
    } catch {
      return [];
    }
  });
  const [selectedIds, setSelectedIds] = useState([]);

  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [selectedDrawerOpen, setSelectedDrawerOpen] = useState(false);
  const [whatsappProducts, setWhatsappProducts] = useState(null);
  const [toast, setToast] = useState('');

  const t = translations[lang] || translations.en;

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }, []);

  const loadAll = useCallback(async () => {
    try {
      const [cats, prods, sett] = await Promise.all([
        fetchCategories(),
        fetchProducts(),
        fetchSettings()
      ]);
      setCategories(cats);
      setProducts(prods);
      setSettings(sett);
    } catch (err) {
      notify(err.message);
    }
  }, [notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    localStorage.setItem('jv_lang', lang);
    document.title =
      lang === 'hi'
        ? 'जय वेलनाथ फूल घर — पुष्प एवं सजावट एल्बम'
        : lang === 'gu'
          ? 'જય વેલનાથ ફુલ ઘર — ફૂલ અને શણગાર આલ્બમ'
          : 'Jay Velnath Full Ghar — Floral & Decor Gallery';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('jv_saved_ids', JSON.stringify(savedIds));
  }, [savedIds]);

  const toggleSave = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const savedProducts = useMemo(
    () => products.filter((p) => savedIds.includes(p.id)),
    [products, savedIds]
  );

  const selectedProducts = useMemo(
    () => products.filter((p) => selectedIds.includes(p.id)),
    [products, selectedIds]
  );

  return (
    <BrowserRouter>
      <ScrollToTopOnRoute />
      <Header
        lang={lang}
        setLang={setLang}
        t={t}
        savedCount={savedProducts.length}
        selectedCount={selectedProducts.length}
        onOpenSaved={() => setSavedDrawerOpen(true)}
        onOpenSelected={() => setSelectedDrawerOpen(true)}
      />

      {toast && <div className="toast-banner">{toast}</div>}

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              categories={categories}
              products={products}
              settings={settings}
              lang={lang}
              t={t}
              selectedIds={selectedIds}
              savedIds={savedIds}
              onToggleSelect={toggleSelect}
              onToggleSave={toggleSave}
              onOpenWhatsapp={(list) => setWhatsappProducts(list)}
              onNotify={notify}
            />
          }
        />
        <Route
          path="/product/:id"
          element={
            <HomePage
              categories={categories}
              products={products}
              settings={settings}
              lang={lang}
              t={t}
              selectedIds={selectedIds}
              savedIds={savedIds}
              onToggleSelect={toggleSelect}
              onToggleSave={toggleSave}
              onOpenWhatsapp={(list) => setWhatsappProducts(list)}
              onNotify={notify}
            />
          }
        />
        <Route
          path="/owner"
          element={
            <OwnerPage
              categories={categories}
              products={products}
              settings={settings}
              lang={lang}
              t={t}
              onRefresh={loadAll}
              onNotify={notify}
            />
          }
        />
        <Route path="/info" element={<InfoPage lang={lang} />} />
        <Route
          path="*"
          element={
            <HomePage
              categories={categories}
              products={products}
              settings={settings}
              lang={lang}
              t={t}
              selectedIds={selectedIds}
              savedIds={savedIds}
              onToggleSelect={toggleSelect}
              onToggleSave={toggleSave}
              onOpenWhatsapp={(list) => setWhatsappProducts(list)}
              onNotify={notify}
            />
          }
        />
      </Routes>

      <SavedDrawerModal
        isOpen={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        savedProducts={savedProducts}
        lang={lang}
        t={t}
        onRemoveSaved={(id) => setSavedIds((prev) => prev.filter((x) => x !== id))}
        onClearSaved={() => setSavedIds([])}
        onSendWhatsapp={(list) => {
          setSavedDrawerOpen(false);
          setWhatsappProducts(list);
        }}
      />

      <SavedDrawerModal
        isOpen={selectedDrawerOpen}
        onClose={() => setSelectedDrawerOpen(false)}
        savedProducts={selectedProducts}
        lang={lang}
        t={t}
        title={t.selectedDrawerTitle}
        subtitle={t.selectedDrawerSub}
        emptyText={t.emptySelected}
        onRemoveSaved={(id) => setSelectedIds((prev) => prev.filter((x) => x !== id))}
        onClearSaved={() => setSelectedIds([])}
        onSendWhatsapp={(list) => {
          setSelectedDrawerOpen(false);
          setWhatsappProducts(list);
        }}
      />

      <WhatsappModal
        isOpen={Boolean(whatsappProducts)}
        onClose={() => setWhatsappProducts(null)}
        products={whatsappProducts || []}
        contacts={settings?.whatsapp_contacts || []}
        lang={lang}
        t={t}
      />
    </BrowserRouter>
  );
}
