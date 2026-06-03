function SectionHead({ label, children, theme = "on-dark", className = "" }) {
  const themeClass = theme === "on-light" ? "section-head--on-light" : "section-head--on-dark";

  return (
    <div className={`section-head ${themeClass} ${className}`.trim()}>
      <div className="section-head__label">
        <span className="section-head__dot" aria-hidden="true" />
        <p>{label}</p>
      </div>
      <div className="section-head__title">{children}</div>
    </div>
  );
}

export default SectionHead;
