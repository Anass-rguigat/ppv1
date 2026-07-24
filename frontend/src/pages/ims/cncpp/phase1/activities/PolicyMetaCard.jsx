import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  INTITULE_POLITIQUE_AUTRE,
  emptyPolicyMeta,
  getExistingPolicyTitles,
} from "./policyMetaConstants";
import { obsAdminFetch } from "../../../../../ims/obsApi";

/**
 * Bloc « Politique publique concernée ».
 * Mode contrôlé : passer `value` + `onChange` (objet comme emptyPolicyMeta()).
 * Les dates de période couverte ne s’affichent que si l’intitulé choisi est « Autre » (si `showHorizonTemporel` est vrai).
 * Domaine = ObsDomain (créateur/validateur même département, ou admin).
 * @param {{ idPrefix?: string, value?: object, onChange?: (v: object) => void, readOnly?: boolean, showHorizonTemporel?: boolean, showHeader?: boolean, hideIntituleSelect?: boolean }} props
 */
export default function PolicyMetaCard({
  idPrefix = "policy-meta",
  value: controlledValue,
  onChange: controlledOnChange,
  readOnly = false,
  showHorizonTemporel = true,
  showHeader = true,
  hideIntituleSelect = false,
  fieldErrors: controlledFieldErrors = null,
  onFieldErrorsChange,
}) {
  const [internal, setInternal] = useState(() => emptyPolicyMeta());
  const [internalFieldErrors, setInternalFieldErrors] = useState({});
  const [obsDomains, setObsDomains] = useState([]);
  const isControlled = controlledValue != null && typeof controlledOnChange === "function";
  const pm = isControlled ? controlledValue : internal;

  const setPm = (patch) => {
    const next = typeof patch === "function" ? patch(pm) : { ...pm, ...patch };
    if (isControlled) controlledOnChange(next);
    else setInternal(next);
  };

  useEffect(() => {
    obsAdminFetch("/domains")
      .then((rows) => setObsDomains(Array.isArray(rows) ? rows : []))
      .catch(() => setObsDomains([]));
  }, []);

  const id = (suffix) => `${idPrefix}-${suffix}`;
  const disabled = readOnly;
  const existingPolicies = useMemo(() => {
    if (hideIntituleSelect) return [];
    return getExistingPolicyTitles();
  }, [hideIntituleSelect]);
  const isAutreIntitule = pm.intituleSelection === INTITULE_POLITIQUE_AUTRE;

  const fieldErrors =
    controlledFieldErrors != null && typeof controlledFieldErrors === "object"
      ? controlledFieldErrors
      : internalFieldErrors;

  const setFieldErrors = (next) => {
    const value = typeof next === "function" ? next(fieldErrors) : next || {};
    if (onFieldErrorsChange) onFieldErrorsChange(value);
    else setInternalFieldErrors(value);
  };

  const intituleAutreError = fieldErrors.intituleAutre || fieldErrors.intitulePolitique || null;
  const domaineError = fieldErrors.domainId || fieldErrors.domainePolitique || null;

  const horizonDates =
    showHorizonTemporel ? (
      <>
        <div className="pm-group">
          <label className="pm-label" htmlFor={id("horizon-debut")}>
            Date de début de la période couverte
          </label>
          <input
            id={id("horizon-debut")}
            type="date"
            className="pm-control"
            disabled={disabled}
            value={pm.horizonTemporelDebut ?? ""}
            onChange={(e) => setPm({ horizonTemporelDebut: e.target.value })}
          />
        </div>
        <div className="pm-group">
          <label className="pm-label" htmlFor={id("horizon-fin")}>
            Date de fin de la période couverte
          </label>
          <input
            id={id("horizon-fin")}
            type="date"
            className="pm-control"
            disabled={disabled}
            min={pm.horizonTemporelDebut || undefined}
            value={pm.horizonTemporelFin ?? ""}
            onChange={(e) => setPm({ horizonTemporelFin: e.target.value })}
          />
        </div>
      </>
    ) : null;

  return (
    <div className="policy-meta-root">
      <style>{`
        .policy-meta-root {
          font-family: 'Inter', sans-serif;
        }

        .policy-meta-root .pm-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          position: relative;
        }

        .policy-meta-root .pm-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 12px;
          border-bottom: 1px solid #f1f5f9;
        }

        .policy-meta-root .pm-title {
          font-weight: 600;
          color: #00402f;
          font-size: 15px;
        }

        .policy-meta-root .pm-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
          align-items: start;
        }

        .policy-meta-root .pm-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }

        .policy-meta-root .pm-group-full {
          grid-column: span 2;
        }

        .policy-meta-root .pm-label {
          font-size: 13px;
          font-weight: 600;
          color: #475569;
        }

        .policy-meta-root .pm-control {
          box-sizing: border-box;
          width: 100%;
          max-width: 100%;
          min-width: 0;
          padding: 10px 14px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 14px;
          color: #1e293b;
          font-family: inherit;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .policy-meta-root .pm-control:focus {
          outline: none;
          border-color: #16a34a;
          box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
        }

        .policy-meta-root select.pm-control {
          background-color: #ffffff;
          cursor: pointer;
          text-overflow: ellipsis;
        }

        .policy-meta-root input[type="date"].pm-control {
          min-height: 42px;
        }

        .policy-meta-root .pm-control:disabled {
          background: #f8fafc;
          color: #64748b;
          cursor: not-allowed;
        }

        .policy-meta-root .pm-control.pm-input-error {
          border-color: #dc2626;
        }
        .policy-meta-root .pm-control.pm-input-error:focus {
          border-color: #dc2626;
          box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.12);
        }
        .policy-meta-root .pm-field-error {
          font-size: 12px;
          color: #dc2626;
          line-height: 1.4;
          margin: 0;
        }

        .policy-meta-root .pm-hint {
          margin: 0;
          font-size: 12px;
          color: #64748b;
          line-height: 1.4;
        }

        .policy-meta-root .pm-hint a {
          color: #0f766e;
          font-weight: 600;
        }

        @media (max-width: 640px) {
          .policy-meta-root .pm-grid {
            grid-template-columns: minmax(0, 1fr);
          }
          .policy-meta-root .pm-group-full {
            grid-column: span 1;
          }
        }
      `}</style>

      <div className="pm-card">
        {showHeader ? (
          <div className="pm-header">
            <div className="pm-title">Politique publique concernée</div>
          </div>
        ) : null}
        <div className="pm-grid">
          {!hideIntituleSelect ? (
            <div className="pm-group pm-group-full">
              <label className="pm-label" htmlFor={id("intitule-select")}>
                Intitulé de la politique publique
              </label>
              <select
                id={id("intitule-select")}
                className="pm-control"
                disabled={disabled}
                value={pm.intituleSelection ?? ""}
                onChange={(e) => {
                  const v = e.target.value;
                  const isAutre = v === INTITULE_POLITIQUE_AUTRE;
                  setPm({
                    intituleSelection: v,
                    intitulePolitique: isAutre ? "" : v,
                    intituleAutre: isAutre ? pm.intituleAutre : "",
                    domainId: pm.domainId || "",
                    domainePolitique: pm.domainePolitique || "",
                    ...(isAutre
                      ? {}
                      : {
                          horizonTemporel: "",
                          horizonTemporelDebut: "",
                          horizonTemporelFin: "",
                        }),
                  });
                }}
              >
                <option value="">Sélectionner une politique…</option>
                {existingPolicies.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
                <option value={INTITULE_POLITIQUE_AUTRE}>Autre</option>
              </select>
            </div>
          ) : null}

          {isAutreIntitule && (
            <>
              <div className="pm-group pm-group-full">
                <label className="pm-label" htmlFor={id("intitule-autre")}>
                  {hideIntituleSelect
                    ? "Intitulé de la politique publique"
                    : "Préciser l'intitulé de la politique publique"}
                </label>
                <input
                  id={id("intitule-autre")}
                  type="text"
                  className={`pm-control${intituleAutreError ? " pm-input-error" : ""}`}
                  disabled={disabled}
                  value={pm.intituleAutre ?? ""}
                  aria-invalid={intituleAutreError ? "true" : undefined}
                  aria-describedby={intituleAutreError ? id("intitule-autre-error") : undefined}
                  onChange={(e) => {
                    setPm({ intituleAutre: e.target.value, intitulePolitique: e.target.value });
                    if (intituleAutreError) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.intituleAutre;
                        delete next.intitulePolitique;
                        return next;
                      });
                    }
                  }}
                  placeholder="Saisir l'intitulé…"
                />
                {intituleAutreError ? (
                  <p id={id("intitule-autre-error")} className="pm-field-error" role="alert">
                    {intituleAutreError}
                  </p>
                ) : null}
              </div>

              {horizonDates}
            </>
          )}

          <div className="pm-group pm-group-full">
            <label className="pm-label" htmlFor={id("domaine-politique")}>
              Domaine d&apos;action <span aria-hidden>*</span>
            </label>
            <select
              id={id("domaine-politique")}
              className={`pm-control${domaineError ? " pm-input-error" : ""}`}
              disabled={disabled}
              value={pm.domainId ? String(pm.domainId) : ""}
              aria-invalid={domaineError ? "true" : undefined}
              onChange={(e) => {
                const v = e.target.value;
                const dom = obsDomains.find((d) => String(d.id) === String(v));
                setPm({
                  domainId: v,
                  domainePolitique: dom?.label || "",
                  domaineAutreTexte: "",
                });
                if (domaineError) {
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.domainId;
                    delete next.domainePolitique;
                    return next;
                  });
                }
              }}
            >
              <option value="">Sélectionner un domaine…</option>
              {obsDomains.map((d) => (
                <option key={d.id} value={String(d.id)}>
                  {d.label}
                  {d.department_abbr ? ` (${d.department_abbr})` : ""}
                </option>
              ))}
            </select>
            {domaineError ? (
              <p className="pm-field-error" role="alert">
                {domaineError}
              </p>
            ) : null}
            {!disabled ? (
              <p className="pm-hint">
                Domaines de votre département uniquement.{" "}
                <Link to="/ims/observatoire/domaines">Gérer les domaines</Link>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
