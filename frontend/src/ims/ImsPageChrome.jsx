/** En-tête et panneaux réutilisables — charte alignée au portail public */

export function ImsPageHeader({ title, subtitle, actions }) {
  return (
    <header className="ims-page-header">
      <div className="ims-page-header-text">
        <h1 className="ims-page-title">{title}</h1>
        {subtitle ? <p className="ims-page-subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="ims-page-header-actions">{actions}</div> : null}
    </header>
  );
}

export function ImsPanel({ children, flush }) {
  return <section className={`ims-panel${flush ? " ims-panel-flush" : ""}`}>{children}</section>;
}

export function ImsTableWrap({ children }) {
  return <div className="ims-table-wrap">{children}</div>;
}
