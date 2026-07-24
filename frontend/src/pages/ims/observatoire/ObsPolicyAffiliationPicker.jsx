import { useMemo, useState } from "react";
import { Building2, FolderTree, Search, X } from "lucide-react";
import "./obsPolicyAffiliationPicker.css";

function toggleId(list, id, checked) {
  const n = Number(id);
  if (!n) return list;
  const set = new Set((list || []).map(Number));
  if (checked) set.add(n);
  else set.delete(n);
  return [...set];
}

function itemCode(item) {
  if (item.abbr?.trim()) return item.abbr.trim();
  return null;
}

function AffiliationRow({ item, checked, onToggle, idPrefix, showCode = false }) {
  const inputId = `${idPrefix}-${item.id}`;
  const code = showCode ? itemCode(item) : null;

  return (
    <div
      className={`obs-aff-v2__row${checked ? " obs-aff-v2__row--on" : ""}${showCode ? "" : " obs-aff-v2__row--no-code"}`}
      role="button"
      tabIndex={0}
      onClick={() => onToggle(!checked)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle(!checked);
        }
      }}
    >
      <div className="obs-aff-v2__cell obs-aff-v2__cell--check">
        <input
          id={inputId}
          type="checkbox"
          checked={checked}
          onChange={(e) => {
            e.stopPropagation();
            onToggle(e.target.checked);
          }}
          onClick={(e) => e.stopPropagation()}
          aria-label={item.label}
        />
      </div>
      <div className="obs-aff-v2__cell obs-aff-v2__cell--name">
        <label htmlFor={inputId} className="obs-aff-v2__name">
          {item.label}
        </label>
      </div>
      {showCode ? (
        <div className="obs-aff-v2__cell obs-aff-v2__cell--code">
          {code ? <span className="obs-aff-v2__code">{code}</span> : <span className="obs-aff-v2__code-empty">—</span>}
        </div>
      ) : null}
    </div>
  );
}

export default function ObsPolicyAffiliationPicker({
  domains = [],
  ministries = [],
  domainIds = [],
  ministryIds = [],
  onDomainIdsChange,
  onMinistryIdsChange,
}) {
  const [tab, setTab] = useState("domains");
  const [query, setQuery] = useState("");

  const domainSelected = useMemo(() => domainIds.map(Number), [domainIds]);
  const ministrySelected = useMemo(() => ministryIds.map(Number), [ministryIds]);

  const activeItems = tab === "domains" ? domains : ministries;
  const activeSelected = tab === "domains" ? domainSelected : ministrySelected;
  const onActiveChange = tab === "domains" ? onDomainIdsChange : onMinistryIdsChange;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeItems || [];
    return (activeItems || []).filter(
      (item) =>
        item.label?.toLowerCase().includes(q) ||
        item.abbr?.toLowerCase().includes(q) ||
        item.slug?.toLowerCase().includes(q),
    );
  }, [activeItems, query]);

  const selectedDomainItems = useMemo(
    () => domains.filter((d) => domainSelected.includes(d.id)),
    [domains, domainSelected],
  );
  const selectedMinistryItems = useMemo(
    () => ministries.filter((m) => ministrySelected.includes(m.id)),
    [ministries, ministrySelected],
  );

  const hasAffiliation = domainSelected.length > 0 || ministrySelected.length > 0;

  return (
    <div className="obs-aff-v2">
      <header className="obs-aff-v2__intro">
        <h4 className="obs-aff-v2__intro-title">Rattachements portail public</h4>
        <p className="obs-aff-v2__intro-text">
          La fiche apparaît dans chaque domaine et ministère coché sur le portail.
        </p>
      </header>

      {(selectedDomainItems.length > 0 || selectedMinistryItems.length > 0) && (
        <div className="obs-aff-v2__selection">
          {selectedDomainItems.map((item) => (
            <span key={`d-${item.id}`} className="obs-aff-v2__pill obs-aff-v2__pill--domain">
              <FolderTree size={12} aria-hidden />
              {item.label}
              <button
                type="button"
                onClick={() => onDomainIdsChange(toggleId(domainSelected, item.id, false))}
                aria-label={`Retirer ${item.label}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
          {selectedMinistryItems.map((item) => (
            <span key={`m-${item.id}`} className="obs-aff-v2__pill obs-aff-v2__pill--ministry">
              <Building2 size={12} aria-hidden />
              {item.abbr || item.label}
              <button
                type="button"
                onClick={() => onMinistryIdsChange(toggleId(ministrySelected, item.id, false))}
                aria-label={`Retirer ${item.label}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="obs-aff-v2__tabs" role="tablist" aria-label="Type de rattachement">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "domains"}
          className={`obs-aff-v2__tab${tab === "domains" ? " obs-aff-v2__tab--active" : ""}`}
          onClick={() => {
            setTab("domains");
            setQuery("");
          }}
        >
          <FolderTree size={15} aria-hidden />
          Domaines
          <span className="obs-aff-v2__tab-count">{domainSelected.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "ministries"}
          className={`obs-aff-v2__tab${tab === "ministries" ? " obs-aff-v2__tab--active" : ""}`}
          onClick={() => {
            setTab("ministries");
            setQuery("");
          }}
        >
          <Building2 size={15} aria-hidden />
          Ministères
          <span className="obs-aff-v2__tab-count">{ministrySelected.length}</span>
        </button>
      </div>

      <div className="obs-aff-v2__toolbar">
        <div className="obs-aff-v2__search">
          <Search size={15} aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tab === "domains" ? "Rechercher un domaine…" : "Rechercher un ministère…"}
          />
        </div>
        <div className="obs-aff-v2__toolbar-actions">
          <button
            type="button"
            onClick={() => onActiveChange((activeItems || []).map((x) => x.id))}
          >
            Tout
          </button>
          <button type="button" onClick={() => onActiveChange([])}>
            Aucun
          </button>
        </div>
      </div>

      <div
        className={`obs-aff-v2__table${tab === "ministries" ? "" : " obs-aff-v2__table--no-code"}`}
        role="table"
        aria-label={tab === "domains" ? "Domaines" : "Ministères"}
      >
        <div className={`obs-aff-v2__thead${tab === "ministries" ? "" : " obs-aff-v2__thead--no-code"}`} role="row">
          <div className="obs-aff-v2__cell obs-aff-v2__cell--check" role="columnheader" aria-hidden />
          <div className="obs-aff-v2__cell obs-aff-v2__cell--name" role="columnheader">
            {tab === "domains" ? "Domaine d'action" : "Ministère porteur"}
          </div>
          {tab === "ministries" ? (
            <div className="obs-aff-v2__cell obs-aff-v2__cell--code" role="columnheader">
              Code
            </div>
          ) : null}
        </div>
        <div className="obs-aff-v2__tbody" role="rowgroup">
          {filtered.length ? (
            filtered.map((item) => (
              <AffiliationRow
                key={item.id}
                item={item}
                checked={activeSelected.includes(item.id)}
                idPrefix={tab === "domains" ? "obs-dom" : "obs-min"}
                showCode={tab === "ministries"}
                onToggle={(on) => onActiveChange(toggleId(activeSelected, item.id, on))}
              />
            ))
          ) : (
            <p className="obs-aff-v2__empty">
              {activeItems?.length ? "Aucun résultat pour cette recherche." : "Aucun élément disponible."}
            </p>
          )}
        </div>
      </div>

      {!hasAffiliation ? (
        <p className="obs-aff-v2__warn">
          Sélectionnez au moins un domaine ou un ministère pour publier la fiche sur le portail.
        </p>
      ) : null}
    </div>
  );
}
