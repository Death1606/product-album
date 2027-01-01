export default function HowItWorksSection({ t }) {
  return (
    <section className="album-section">
      <div className="editorial-header" style={{ marginBottom: 26 }}>
        <div>
          <h2>{t.howItWorksTitle}</h2>
        </div>
      </div>

      <div className="steps-grid">
        {(t.howItWorksSteps || []).map((step, idx) => (
          <div key={idx} className="step-item">
            <div className="step-circle">{idx + 1}</div>
            <h3>{step.title}</h3>
            <p>{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
