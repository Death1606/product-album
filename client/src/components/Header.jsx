import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckSquare, Crown, Heart, ShieldCheck } from 'lucide-react';

export default function Header({ lang, setLang, t, savedCount, selectedCount, onOpenSaved, onOpenSelected }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isOwner = location.pathname.startsWith('/owner');
  const isHome = location.pathname === '/' || location.pathname.startsWith('/product/');

  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="royal-header">
      <div className="container header-inner">
        <Link to="/" className="brand-block">
          <div className="brand-crest">
            <Crown size={26} />
          </div>
          <div>
            <div className="brand-name royal-title">{t.shopName}</div>
            <div className="brand-tagline">{t.tagline}</div>
          </div>
        </Link>

        <div className="header-actions">
          <nav className="nav-links">
            <a
              href="/#home"
              onClick={(e) => scrollToSection(e, 'home')}
              className={`nav-link ${isHome ? 'active' : ''}`}
            >
              {t.navHome}
            </a>
            <a
              href="/#album"
              onClick={(e) => scrollToSection(e, 'album')}
              className="nav-link"
            >
              {t.navAlbum}
            </a>
            <a
              href="/#faq"
              onClick={(e) => scrollToSection(e, 'faq')}
              className="nav-link"
            >
              {t.navFaq}
            </a>
            <a
              href="/#contact"
              onClick={(e) => scrollToSection(e, 'contact')}
              className="nav-link"
            >
              {t.navContact}
            </a>
            <Link to="/owner" className={`nav-link ${isOwner ? 'active' : ''}`}>
              <ShieldCheck size={15} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
              {t.navOwner}
            </Link>
          </nav>

          <div className="lang-switcher" role="group" aria-label="Language selector">
            <button
              type="button"
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              onClick={() => setLang('en')}
            >
              EN
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'hi' ? 'active' : ''}`}
              onClick={() => setLang('hi')}
            >
              हिन्दी
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'gu' ? 'active' : ''}`}
              onClick={() => setLang('gu')}
            >
              ગુજરાતી
            </button>
          </div>

          {!isOwner && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="icon-circle-btn"
                onClick={onOpenSelected}
                title={t.selectedBtn}
                aria-label={t.selectedBtn}
              >
                <CheckSquare size={18} color="#d81b60" />
                {selectedCount > 0 && <span className="icon-badge-dot">{selectedCount}</span>}
              </button>

              <button
                type="button"
                className="icon-circle-btn"
                onClick={onOpenSaved}
                title={t.savedBtn}
                aria-label={t.savedBtn}
              >
                <Heart size={18} fill={savedCount > 0 ? '#d81b60' : 'none'} color="#d81b60" />
                {savedCount > 0 && <span className="icon-badge-dot">{savedCount}</span>}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
