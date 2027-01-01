import { useEffect, useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Lock, LogOut, Plus, Pencil, Trash2, Upload, Download, Save, Search, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import {
  verifyOwnerPin,
  uploadProductImages,
  createProduct,
  updateProduct,
  deleteProduct,
  updateShopSettings,
  bulkUpdateCategory
} from '../services/api';

const EMPTY_FORM = {
  category_id: 'har',
  name_en: '',
  name_hi: '',
  name_gu: '',
  description_en: '',
  description_hi: '',
  description_gu: '',
  price_min: 500,
  price_max: 1200,
  making_time_en: '2 Hours',
  making_time_hi: '2 घंटे',
  making_time_gu: '2 કલાક',
  availability: 'made_to_order',
  is_featured: false,
  images: []
};

const PAGE_SIZE = 12;

export default function OwnerPage({ categories, products, settings, onRefresh, onNotify }) {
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

  const [bulkForm, setBulkForm] = useState({
    category_id: 'har',
    price_min: 1500,
    price_max: 4000,
    making_time_en: '3 - 5 Hours',
    making_time_hi: '3 - 5 घंटे',
    making_time_gu: '3 - 5 કલાક',
    availability: 'made_to_order'
  });
  const [bulkSaving, setBulkSaving] = useState(false);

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

  const handleLogout = () => {
    sessionStorage.removeItem('jv_owner_pin');
    setPin('');
    setPinInput('');
    setUnlocked(false);
    onNotify('Owner Portal locked.');
  };

  const handleBulkUpdate = async (e) => {
    e.preventDefault();
    if (!window.confirm(`Update price & making time for ALL items in "${bulkForm.category_id}"?`)) return;
    setBulkSaving(true);
    try {
      const { updatedCount } = await bulkUpdateCategory(pin, bulkForm.category_id, bulkForm);
      onNotify(`Updated ${updatedCount} products in ${bulkForm.category_id}!`);
      await onRefresh();
    } catch (err) {
      onNotify(err.message);
    } finally {
      setBulkSaving(false);
    }
  };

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
      setAuthError('Incorrect passcode.');
    }
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    setUploading(true);
    try {
      const { urls } = await uploadProductImages(pin, files);
      setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
      onNotify('Photos uploaded!');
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
      if (editingId) {
        await updateProduct(pin, editingId, form);
        onNotify('Product updated!');
      } else {
        await createProduct(pin, form);
        onNotify('New product added!');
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
      name_en: p.name_en || '',
      name_hi: p.name_hi || '',
      name_gu: p.name_gu || '',
      description_en: p.description_en || '',
      description_hi: p.description_hi || '',
      description_gu: p.description_gu || '',
      price_min: p.price_min || 0,
      price_max: p.price_max || 0,
      making_time_en: p.making_time_en || '',
      making_time_hi: p.making_time_hi || '',
      making_time_gu: p.making_time_gu || '',
      availability: p.availability || 'made_to_order',
      is_featured: Boolean(p.is_featured),
      images: p.images || []
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product from the album?')) return;
    try {
      await deleteProduct(pin, id);
      onNotify('Product deleted');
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
    if (field === 'label_en') {
      row.label_hi = value;
      row.label_gu = value;
    }
    updated[idx] = row;
    setShopForm({ ...shopForm, whatsapp_contacts: updated });
  };

  const handleSaveShopSettings = async (e) => {
    e.preventDefault();
    try {
      await updateShopSettings(pin, shopForm);
      onNotify('Shop contact details saved!');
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
          <Lock size={38} color="#8b2326" style={{ margin: '0 auto 10px' }} />
          <h1 className="section-title" style={{ fontSize: '1.6rem' }}>
            Owner Portal
          </h1>
          <p className="section-subtitle" style={{ marginBottom: 18 }}>
            Enter your passcode to add, edit, or delete products from any device.
          </p>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              type="password"
              placeholder="Enter Owner Passcode"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                border: '2px solid var(--gold-border)',
                fontSize: '1.1rem',
                textAlign: 'center',
                letterSpacing: '0.15em'
              }}
              required
            />
            {authError && <div style={{ color: '#8b2326', fontWeight: 700 }}>{authError}</div>}
            <button type="submit" className="btn btn-royal">
              Unlock Owner Portal
            </button>
          </form>
        </section>
      </main>
    );
  }

  const albumUrl = window.location.origin;

  return (
    <main className="container">
      {/* Add / Edit Product Form */}
      <section className="album-section">
        <div className="section-header" style={{ textAlign: 'left', marginBottom: 18, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
          <div>
            <h1 className="section-title" style={{ fontSize: '1.65rem' }}>
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h1>
            <p className="section-subtitle">
              Upload photos and enter details once. Hindi &amp; Gujarati auto-fallback to English if left blank.
            </p>
          </div>
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            <LogOut size={16} />
            Lock Portal
          </button>
        </div>

        <form onSubmit={handleSubmitProduct} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-grid">
            <div className="form-field">
              <label>Category</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_en}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Availability Badge</label>
              <select
                value={form.availability}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
              >
                <option value="ready_today">Ready Today</option>
                <option value="made_to_order">Made to Order</option>
                <option value="seasonal">Seasonal</option>
              </select>
            </div>

            <div className="form-field">
              <label>Min Price (₹)</label>
              <input
                type="number"
                value={form.price_min}
                onChange={(e) => setForm({ ...form, price_min: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label>Max Price (₹)</label>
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
              <label>Product Name (English) *</label>
              <input
                value={form.name_en}
                onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label>Product Name (हिन्दी)</label>
              <input
                value={form.name_hi}
                onChange={(e) => setForm({ ...form, name_hi: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Product Name (ગુજરાતી)</label>
              <input
                value={form.name_gu}
                onChange={(e) => setForm({ ...form, name_gu: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label>Making Time (English)</label>
              <input
                value={form.making_time_en}
                onChange={(e) => setForm({ ...form, making_time_en: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Making Time (हिन्दी)</label>
              <input
                value={form.making_time_hi}
                onChange={(e) => setForm({ ...form, making_time_hi: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Making Time (ગુજરાતી)</label>
              <input
                value={form.making_time_gu}
                onChange={(e) => setForm({ ...form, making_time_gu: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label>Description (English)</label>
              <textarea
                rows={2}
                value={form.description_en}
                onChange={(e) => setForm({ ...form, description_en: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Description (हिन्दी)</label>
              <textarea
                rows={2}
                value={form.description_hi}
                onChange={(e) => setForm({ ...form, description_hi: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Description (ગુજરાતી)</label>
              <textarea
                rows={2}
                value={form.description_gu}
                onChange={(e) => setForm({ ...form, description_gu: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
            <label className="btn btn-gold" style={{ cursor: 'pointer' }}>
              <Upload size={16} />
              {uploading ? 'Uploading...' : 'Upload Product Photos'}
              <input type="file" multiple accept="image/*" hidden onChange={handleUpload} />
            </label>

            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              />
              Show in Top Hero Carousel (Most Sold)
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
                      background: 'var(--parchment-dark)',
                      borderRadius: 8,
                      border: '2px solid var(--gold-border)'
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
                      background: '#8b2326',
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
              {saving ? 'Saving...' : editingId ? 'Update Product' : 'Add Product to Album'}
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
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Manage Existing Products with Search, Category Filter & Pagination */}
      <section className="album-section">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
          <h2 className="section-title" style={{ textAlign: 'left', fontSize: '1.5rem' }}>
            Manage Products ({filteredProducts.length} of {products.length})
          </h2>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--ink-muted)' }} />
              <input
                type="text"
                placeholder="Search by name or #..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                style={{
                  padding: '8px 12px 8px 32px',
                  borderRadius: 8,
                  border: '2px solid var(--gold-border)',
                  background: '#fffdf7'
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
                borderRadius: 8,
                border: '2px solid var(--gold-border)',
                background: '#fffdf7',
                fontWeight: 700
              }}
            >
              <option value="all">All Categories ({products.length})</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_en} ({products.filter((p) => p.category_id === c.id).length})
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
                background: '#fffdf7',
                border: '2px solid var(--gold-border)',
                borderRadius: 12,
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
                  background: 'var(--parchment-dark)',
                  borderRadius: 8
                }}
              />
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ fontWeight: 700, color: 'var(--royal-red-deep)' }}>{p.name_en}</div>
                <div style={{ fontSize: '0.88rem', color: 'var(--ink-muted)' }}>
                  ₹{p.price_min} – ₹{p.price_max} • {p.making_time_en}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-gold" onClick={() => handleEditClick(p)}>
                  <Pencil size={15} />
                  Edit
                </button>
                <button type="button" className="btn btn-outline" onClick={() => handleDelete(p.id)}>
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 16 }}>
            <button
              type="button"
              className="btn btn-outline"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={16} />
              Prev
            </button>
            <span style={{ fontWeight: 700 }}>
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </section>

      {/* Bulk Update Category Price & Making Time */}
      <section className="album-section">
        <h2 className="section-title" style={{ textAlign: 'left', fontSize: '1.45rem', marginBottom: 6 }}>
          <Layers size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: 8 }} />
          Bulk Update Entire Category
        </h2>
        <p className="section-subtitle" style={{ marginBottom: 14 }}>
          Update price range, making time, and availability for all items in a category at once.
        </p>

        <form onSubmit={handleBulkUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="form-grid">
            <div className="form-field">
              <label>Category</label>
              <select
                value={bulkForm.category_id}
                onChange={(e) => setBulkForm({ ...bulkForm, category_id: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_en} ({products.filter((p) => p.category_id === c.id).length})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Min Price (₹)</label>
              <input
                type="number"
                value={bulkForm.price_min}
                onChange={(e) => setBulkForm({ ...bulkForm, price_min: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label>Max Price (₹)</label>
              <input
                type="number"
                value={bulkForm.price_max}
                onChange={(e) => setBulkForm({ ...bulkForm, price_max: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label>Availability</label>
              <select
                value={bulkForm.availability}
                onChange={(e) => setBulkForm({ ...bulkForm, availability: e.target.value })}
              >
                <option value="ready_today">Ready Today</option>
                <option value="made_to_order">Made to Order</option>
                <option value="seasonal">Seasonal</option>
              </select>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-field">
              <label>Making Time (English)</label>
              <input
                value={bulkForm.making_time_en}
                onChange={(e) => setBulkForm({ ...bulkForm, making_time_en: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Making Time (हिन्दी)</label>
              <input
                value={bulkForm.making_time_hi}
                onChange={(e) => setBulkForm({ ...bulkForm, making_time_hi: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Making Time (ગુજરાતી)</label>
              <input
                value={bulkForm.making_time_gu}
                onChange={(e) => setBulkForm({ ...bulkForm, making_time_gu: e.target.value })}
              />
            </div>
          </div>

          <div>
            <button type="submit" className="btn btn-gold" disabled={bulkSaving}>
              <Save size={16} />
              {bulkSaving ? 'Updating...' : 'Apply to All Items in Category'}
            </button>
          </div>
        </form>
      </section>

      {/* In-Shop QR Code & Flexible Shop Settings */}
      <section className="album-section" style={{ marginBottom: 36 }}>
        <div className="contact-grid">
          <div className="contact-box" style={{ textAlign: 'center' }}>
            <h3>In-Shop Customer QR Code</h3>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
              Print and place this at your shop counter so customers can scan and view the Royal Album on their phone.
            </p>
            <div style={{ background: '#fff', display: 'inline-block', padding: 14, borderRadius: 12, border: '2px solid var(--gold-border)', marginBottom: 12 }}>
              <QRCodeSVG id="shop-qr-svg" value={albumUrl} size={170} fgColor="#621518" />
            </div>
            <div>
              <button type="button" className="btn btn-royal" onClick={downloadQr}>
                <Download size={16} />
                Download QR Code
              </button>
            </div>
          </div>

          {shopForm && (
            <form onSubmit={handleSaveShopSettings} className="contact-box owner-settings-form">
              <h3>Shop Address, Email, Socials &amp; Phone / WhatsApp Contacts</h3>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-field">
                  <label>Shop Address (English)</label>
                  <input
                    placeholder="Enter your shop address"
                    value={shopForm.address_en || ''}
                    onChange={(e) => setShopForm({ ...shopForm, address_en: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Shop Address (हिन्दी)</label>
                  <input
                    placeholder="दुकान का पता (हिन्दी)"
                    value={shopForm.address_hi || ''}
                    onChange={(e) => setShopForm({ ...shopForm, address_hi: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Shop Address (ગુજરાતી)</label>
                  <input
                    placeholder="દુકાનનું સરનામું (ગુજરાતી)"
                    value={shopForm.address_gu || ''}
                    onChange={(e) => setShopForm({ ...shopForm, address_gu: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Email</label>
                  <input
                    placeholder="yourshop@example.com"
                    value={shopForm.email || ''}
                    onChange={(e) => setShopForm({ ...shopForm, email: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label>Google Maps Link</label>
                  <input
                    placeholder="https://maps.google.com/?q=..."
                    value={shopForm.map_url || ''}
                    onChange={(e) => setShopForm({ ...shopForm, map_url: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-field">
                  <label>Instagram URL</label>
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
                  <label>Facebook URL</label>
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
                  <label>YouTube URL</label>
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
                <strong style={{ color: 'var(--royal-red-deep)' }}>Phone &amp; WhatsApp Numbers</strong>
                <button type="button" className="btn btn-gold" onClick={addContactRow}>
                  <Plus size={15} />
                  Add Number
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
                {(shopForm.whatsapp_contacts || []).map((c, idx) => (
                  <div key={idx} className="owner-contact-row">
                    <div className="form-field">
                      <label>Name / Label</label>
                      <input
                        placeholder="e.g. Main Counter / Owner"
                        value={c.label_en || ''}
                        onChange={(e) => updateContactField(idx, 'label_en', e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>Phone Number</label>
                      <input
                        placeholder="e.g. 919876543210"
                        value={c.phone || ''}
                        onChange={(e) => updateContactField(idx, 'phone', e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label>Type</label>
                      <select
                        value={c.type || 'both'}
                        onChange={(e) => updateContactField(idx, 'type', e.target.value)}
                      >
                        <option value="both">WhatsApp &amp; Call</option>
                        <option value="whatsapp">WhatsApp Only</option>
                        <option value="call">Normal Call Only</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-icon"
                      onClick={() => removeContactRow(idx)}
                      aria-label="Remove contact"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <button type="submit" className="btn btn-royal">
                <Save size={16} />
                Save Shop Contacts
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
