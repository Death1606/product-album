import { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Lock, LogOut, Plus, Pencil, Trash2, Upload, Download, Save, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  verifyOwnerPin,
  uploadProductImages,
  createProduct,
  updateProduct,
  deleteProduct,
  updateShopSettings
} from '../services/api';
import { pickLocalized, translations } from '../i18n/translations';

const EMPTY_FORM = {
  category_id: 'har',
  name: '',
  description: '',
  price_min: 500,
  price_max: 1200,
  making_time: '2 Hours',
  availability: 'made_to_order',
  is_featured: false,
  images: []
};

const PAGE_SIZE = 12;

async function translateText(text, sourceLang, targetLang) {
  const clean = String(text || '').trim();
  if (!clean || sourceLang === targetLang) return clean;
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(clean)}`;
    const res = await fetch(url);
    if (!res.ok) return clean;
    const data = await res.json();
    const translated = Array.isArray(data?.[0]) ? data[0].map((part) => part?.[0] || '').join('') : '';
    return translated.trim() || clean;
  } catch {
    return clean;
  }
}

async function buildTrilingualField(text, sourceLang, prefix) {
  const langs = ['en', 'hi', 'gu'];
  const entries = await Promise.all(
    langs.map(async (target) => [`${prefix}_${target}`, await translateText(text, sourceLang, target)])
  );
  return Object.fromEntries(entries);
}

export default function OwnerPage({ categories, products, settings, lang = 'en', t = translations.en, onRefresh, onNotify }) {
  const ot = t.owner || translations.en.owner;
  const [pin, setPin] = useState(() => sessionStorage.getItem('jv_owner_pin') || '');
  const [pinInput, setPinInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [page, setPage] = useState(1);

  const [shopForm, setShopForm] = useState(settings);

  useEffect(() => {
    const savedPin = sessionStorage.getItem('jv_owner_pin');
    if (!savedPin) return;
    verifyOwnerPin(savedPin)
      .then(() => {
        setPin(savedPin);
        setUnlocked(true);
      })
      .catch(() => {
        sessionStorage.removeItem('jv_owner_pin');
        setPin('');
        setUnlocked(false);
      });
  }, []);

  useEffect(() => {
    if (settings) setShopForm(settings);
  }, [settings]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCat !== 'all' && p.category_id !== filterCat) return false;
      if (!q) return true;
      return (
        (p.name_en || '').toLowerCase().includes(q) ||
        (p.name_hi || '').toLowerCase().includes(q) ||
        (p.name_gu || '').toLowerCase().includes(q)
      );
    });
  }, [products, filterCat, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await verifyOwnerPin(pinInput);
      sessionStorage.setItem('jv_owner_pin', pinInput);
      setPin(pinInput);
      setUnlocked(true);
      setShopForm(settings);
    } catch {
      setAuthError(ot.wrongPasscode);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('jv_owner_pin');
    setPin('');
    setPinInput('');
    setUnlocked(false);
    onNotify(ot.lockedToast);
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    setUploading(true);
    try {
      const { urls } = await uploadProductImages(pin, files);
      setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
      onNotify(ot.photosUploaded);
    } catch (err) {
      onNotify(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const [names, descs, times] = await Promise.all([
        buildTrilingualField(form.name, lang, 'name'),
        buildTrilingualField(form.description, lang, 'description'),
        buildTrilingualField(form.making_time, lang, 'making_time')
      ]);

      const payload = {
        category_id: form.category_id,
        ...names,
        ...descs,
        ...times,
        price_min: Number(form.price_min) || 0,
        price_max: Number(form.price_max) || 0,
        availability: form.availability,
        is_featured: Boolean(form.is_featured),
        images: form.images
      };

      if (editingId) {
        await updateProduct(pin, editingId, payload);
        onNotify(ot.productUpdated);
      } else {
        await createProduct(pin, payload);
        onNotify(ot.productAdded);
      }
      setEditingId(null);
      setForm(EMPTY_FORM);
      await onRefresh();
    } catch (err) {
      onNotify(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEditClick = (p) => {
    setEditingId(p.id);
    setForm({
      category_id: p.category_id,
      name: pickLocalized(p, 'name', lang),
      description: pickLocalized(p, 'description', lang),
      price_min: p.price_min || 0,
      price_max: p.price_max || 0,
      making_time: pickLocalized(p, 'making_time', lang),
      availability: p.availability || 'made_to_order',
      is_featured: Boolean(p.is_featured),
      images: p.images || []
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm(ot.confirmDelete)) return;
    try {
      await deleteProduct(pin, id);
      onNotify(ot.productDeleted);
      await onRefresh();
    } catch (err) {
      onNotify(err.message);
    }
  };

  const addContactRow = () => {
    const current = shopForm?.whatsapp_contacts || [];
    setShopForm({
      ...shopForm,
      whatsapp_contacts: [
        ...current,
        { label_en: '', label_hi: '', label_gu: '', phone: '', type: 'both' }
      ]
    });
  };

  const removeContactRow = (idx) => {
    const current = shopForm?.whatsapp_contacts || [];
    setShopForm({
      ...shopForm,
      whatsapp_contacts: current.filter((_, i) => i !== idx)
    });
  };

  const updateContactField = (idx, field, value) => {
    const updated = [...(shopForm?.whatsapp_contacts || [])];
    const row = { ...updated[idx], [field]: value };
    if (field === 'label_active') {
      row[`label_${lang}`] = value;
    }
    updated[idx] = row;
    setShopForm({ ...shopForm, whatsapp_contacts: updated });
  };

  const handleSaveShopSettings = async (e) => {
    e.preventDefault();
    try {
      const addrText = shopForm[`address_${lang}`] || shopForm.address_en || '';
      const addrAll = await buildTrilingualField(addrText, lang, 'address');

      const contactsAll = await Promise.all(
        (shopForm.whatsapp_contacts || []).map(async (c) => {
          const baseLabel = c[`label_${lang}`] || c.label_en || '';
          const translatedLabels = await buildTrilingualField(baseLabel, lang, 'label');
          return {
            ...c,
            ...translatedLabels
          };
        })
      );

      await updateShopSettings(pin, {
        ...shopForm,
        ...addrAll,
        whatsapp_contacts: contactsAll
      });
      onNotify(ot.contactsSaved);
      await onRefresh();
    } catch (err) {
      onNotify(err.message);
    }
  };

  const downloadQr = () => {
    const svg = document.getElementById('shop-qr-svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jay-velnath-full-ghar-qr.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!unlocked) {
    return (
      <main className="container" style={{ maxWidth: 460 }}>
        <section className="album-section" style={{ textAlign: 'center' }}>
          <Lock size={38} color="var(--crimson)" style={{ margin: '0 auto 10px' }} />
          <h1 className="section-title" style={{ fontSize: '1.6rem' }}>
            {ot.portalTitle}
          </h1>
          <p className="section-subtitle" style={{ marginBottom: 18 }}>
            {ot.portalSub}
          </p>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              type="password"
              placeholder={ot.passcodePlaceholder}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                border: '1px solid var(--gold-hairline)',
                fontSize: '1.1rem',
                textAlign: 'center',
                letterSpacing: '0.15em'
              }}
              required
            />
            {authError && <div style={{ color: 'var(--crimson)', fontWeight: 700 }}>{authError}</div>}
            <button type="submit" className="btn btn-royal">
              {ot.unlockBtn}
            </button>
          </form>
        </section>
      </main>
    );
  }

  const albumUrl = window.location.origin;
  const langName = lang === 'hi' ? 'हिन्दी' : lang === 'gu' ? 'ગુજરાતી' : 'English';

  return (
    <main className="container">
      {/* Add / Edit Product Form */}
      <section className="album-section">
        <div className="section-header" style={{ textAlign: 'left', marginBottom: 18, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div>
            <h1 className="section-title" style={{ fontSize: '1.65rem' }}>
              {editingId ? ot.editTitle : ot.addTitle}
            </h1>
            <p className="section-subtitle">
              {ot.enteringIn} <strong>{langName}</strong>. {ot.autoTranslateHint}
            </p>
          </div>
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            <LogOut size={16} />
            {ot.lockBtn}
          </button>
        </div>

        <form onSubmit={handleSubmitProduct} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-grid">
            <div className="form-field">
              <label>{ot.categoryLabel}</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {pickLocalized(c, 'name', lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>{ot.availabilityLabel}</label>
              <select
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
              >
                <option value="ready_today">{t.ready_today}</option>
                <option value="made_to_order">{t.made_to_order}</option>
                <option value="seasonal">{t.seasonal}</option>
              </select>
            </div>

            <div className="form-field">
              <label>{ot.minPriceLabel}</label>
              <input
                type="number"
                value={form.price_min}
                onChange={(e) => setForm({ ...form, price_min: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label>{ot.maxPriceLabel}</label>
              <input
                type="number"
                value={form.price_max}
                onChange={(e) => setForm({ ...form, price_max: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label>{ot.productNameLabel} ({langName}) *</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label>{ot.makingTimeLabel} ({langName})</label>
              <input
                value={form.making_time}
                onChange={(e) => setForm({ ...form, making_time: e.target.value })}
              />
            </div>
          </div>

          <div className="form-field">
            <label>{ot.descriptionLabel} ({langName})</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
            <label className="btn btn-gold" style={{ cursor: 'pointer' }}>
              <Upload size={16} />
              {uploading ? ot.uploading : ot.uploadPhotos}
              <input type="file" multiple accept="image/*" hidden onChange={handleUpload} />
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              />
              {ot.featuredLabel}
            </label>
          </div>

          {form.images.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {form.images.map((url, idx) => (
                <div key={idx} style={{ position: 'relative' }}>
                  <img
                    src={url}
                    alt=""
                    style={{
                      width: 84,
                      height: 66,
                      objectFit: 'contain',
                      background: 'var(--silk)',
                      borderRadius: 6,
                      border: '1px solid var(--gold-hairline)'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, images: form.images.filter((_, i) => i !== idx) })
                    }
                    style={{
                      position: 'absolute',
                      top: -6,
                      right: -6,
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      border: 'none',
                      background: 'var(--crimson)',
                      color: '#fff',
                      cursor: 'pointer'
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-royal" disabled={saving}>
              <Plus size={17} />
              {saving ? ot.saving : editingId ? ot.updateBtn : ot.addBtn}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                {ot.cancelEdit}
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Manage Existing Products */}
      <section className="album-section">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
          <h2 className="section-title" style={{ textAlign: 'left', fontSize: '1.5rem' }}>
            {ot.manageTitle} ({filteredProducts.length} {ot.ofLabel} {products.length})
          </h2>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--ink-muted)' }} />
              <input
                type="text"
                placeholder={ot.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                style={{
                  padding: '8px 12px 8px 32px',
                  borderRadius: 7,
                  border: '1px solid var(--gold-hairline)',
                  background: '#ffffff'
                }}
              />
            </div>

            <select
              value={filterCat}
              onChange={(e) => {
                setFilterCat(e.target.value);
                setPage(1);
              }}
              style={{
                padding: '8px 12px',
                borderRadius: 7,
                border: '1px solid var(--gold-hairline)',
                background: '#ffffff',
                fontWeight: 600
              }}
            >
              <option value="all">{ot.allCategories} ({products.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {pickLocalized(c, 'name', lang)} ({products.filter((p) => p.category_id === c.id).length})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {pagedProducts.map((p) => (
            <div
              key={p.id}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 12,
                background: '#ffffff',
                border: '1px solid var(--gold-hairline)',
                borderRadius: 8,
                padding: 10
              }}
            >
              <img
                src={p.images?.[0] || '/samples/varmala-rose.svg'}
                alt=""
                style={{
                  width: 72,
                  height: 56,
                  objectFit: 'contain',
                  background: 'var(--silk)',
                  borderRadius: 6
                }}
              />
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ fontWeight: 700, color: 'var(--crimson-deep)' }}>
                  {pickLocalized(p, 'name', lang)}
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>
                  ₹{p.price_min} – ₹{p.price_max} • {pickLocalized(p, 'making_time', lang)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-gold" onClick={() => handleEditClick(p)}>
                  <Pencil size={15} />
                  {ot.editBtn}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => handleDelete(p.id)}>
                  <Trash2 size={15} />
                  {ot.deleteBtn}
                </button>
              </div>
            </div>
          ))}
        </div>

        {totalPages > 1 && (
          <div className="pagination-bar">
            <button
              type="button"
              className="btn btn-outline"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={16} />
              {ot.prevBtn}
            </button>
            <span style={{ fontWeight: 700 }}>
              {ot.pageLabel} {safePage} / {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              {ot.nextBtn}
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </section>

      {/* In-Shop QR Code & Shop Settings */}
      <section className="album-section" style={{ marginBottom: 36 }}>
        <div className="contact-grid">
          <div className="contact-box" style={{ textAlign: 'center' }}>
            <h3>{ot.qrTitle}</h3>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              {ot.qrSub}
            </p>
            <div style={{ background: '#fff', display: 'inline-block', padding: 14, borderRadius: 8, border: '1px solid var(--gold-hairline)', marginBottom: 12 }}>
              <QRCodeSVG id="shop-qr-svg" value={albumUrl} size={170} fgColor="#4c1014" />
            </div>
            <div>
              <button type="button" className="btn btn-royal" onClick={downloadQr}>
                <Download size={16} />
                {ot.downloadQr}
              </button>
            </div>
          </div>

          {shopForm && (
            <form onSubmit={handleSaveShopSettings} className="contact-box owner-settings-form">
              <h3>{ot.settingsTitle}</h3>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-field">
                  <label>{ot.addressLabel} ({langName})</label>
                  <input
                    placeholder={ot.addressPlaceholder}
                    value={shopForm[`address_${lang}`] || shopForm.address_en || ''}
                    onChange={(e) => setShopForm({ ...shopForm, [`address_${lang}`]: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>{ot.emailLabel}</label>
                  <input
                    placeholder="yourshop@example.com"
                    value={shopForm.email || ''}
                    onChange={(e) => setShopForm({ ...shopForm, email: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>{ot.mapsLabel}</label>
                  <input
                    placeholder="https://maps.google.com/?q=..."
                    value={shopForm.map_url || ''}
                    onChange={(e) => setShopForm({ ...shopForm, map_url: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-field">
                  <label>{ot.instagramLabel}</label>
                  <input
                    placeholder="https://instagram.com/yourpage"
                    value={shopForm.socials?.instagram || ''}
                    onChange={(e) =>
                      setShopForm({
                        ...shopForm,
                        socials: { ...(shopForm.socials || {}), instagram: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>{ot.facebookLabel}</label>
                  <input
                    placeholder="https://facebook.com/yourpage"
                    value={shopForm.socials?.facebook || ''}
                    onChange={(e) =>
                      setShopForm({
                        ...shopForm,
                        socials: { ...(shopForm.socials || {}), facebook: e.target.value }
                      })
                    }
                  />
                </div>
                <div className="form-field">
                  <label>{ot.youtubeLabel}</label>
                  <input
                    placeholder="https://youtube.com/@yourchannel"
                    value={shopForm.socials?.youtube || ''}
                    onChange={(e) =>
                      setShopForm({
                        ...shopForm,
                        socials: { ...(shopForm.socials || {}), youtube: e.target.value }
                      })
                    }
                  />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <strong style={{ color: 'var(--crimson-deep)' }}>{ot.phonesHeading}</strong>
                <button type="button" className="btn btn-gold" onClick={addContactRow}>
                  <Plus size={15} />
                  {ot.addNumberBtn}
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
                {(shopForm.whatsapp_contacts || []).map((c, idx) => (
                  <div key={idx} className="owner-contact-row">
                    <div className="form-field">
                      <label>{ot.contactNameLabel} ({langName})</label>
                      <input
                        placeholder={ot.contactNamePlaceholder}
                        value={c[`label_${lang}`] ?? c.label_en ?? ''}
                        onChange={(e) => updateContactField(idx, 'label_active', e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>{ot.phoneLabel}</label>
                      <input
                        placeholder="e.g. 919876543210"
                        value={c.phone || ''}
                        onChange={(e) => updateContactField(idx, 'phone', e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>{ot.typeLabel}</label>
                      <select
                        value={c.type || 'both'}
                        onChange={(e) => updateContactField(idx, 'type', e.target.value)}
                      >
                        <option value="both">{ot.typeBoth}</option>
                        <option value="whatsapp">{ot.typeWhatsapp}</option>
                        <option value="call">{ot.typeCall}</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-icon"
                      onClick={() => removeContactRow(idx)}
                      aria-label={ot.deleteBtn}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <button type="submit" className="btn btn-royal">
                <Save size={16} />
                {ot.saveContactsBtn}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
