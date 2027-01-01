import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function FaqSection({ t }) {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section id="faq" className="album-section">
      <div className="section-header">
        <h2 className="section-title">{t.faqHeading}</h2>
        <p className="section-subtitle">{t.faqSubheading}</p>
        <div className="royal-divider">
          <span className="royal-divider-line" />
          <span>✦</span>
          <span className="royal-divider-line" />
        </div>
      </div>

      <div className="faq-list">
        {t.faqs.map((faq, i) => {
          const isOpen = openIdx === i;
          return (
            <div key={i} className="faq-item">
              <button
                type="button"
                className="faq-question"
                onClick={() => setOpenIdx(isOpen ? -1 : i)}
                aria-expanded={isOpen}
              >
                <span>{faq.q}</span>
                {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
              {isOpen && <div className="faq-answer">{faq.a}</div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
