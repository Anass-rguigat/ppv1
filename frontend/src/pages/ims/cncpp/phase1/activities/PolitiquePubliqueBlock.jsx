import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { toast } from "sonner";
import PolicyMetaCard from "./PolicyMetaCard";
import {
  INTITULE_POLITIQUE_AUTRE,
  emptyPolicyMeta,
  normalizePolicyMeta,
  resolveIntitulePolitique,
} from "./policyMetaConstants";
import {
  ensurePolitiquePublique,
  getPolitiqueCadrageContext,
  listPolitiquesPubliques,
} from "../../../../../ims/phase1Api";
import {
  applyPolicyMetaApiErrorToForm,
  validateNewPolicyMetaBeforeSubmit,
} from "./policyMetaValidation";

/**
 * Un seul sélecteur « Intitulé » : lignes table politiques_publiques + « Autre » (champs via PolicyMetaCard).
 */
const PolitiquePubliqueBlock = forwardRef(function PolitiquePubliqueBlock(
  {
    readOnly = false,
    initialPolitiquePubliqueId = null,
    idPrefix = "politique-pp",
    sectionClassName = "vcs3-section",
    onContextLoaded,
    onPolitiqueIdChange,
    layout = "validation",
  },
  ref
) {
  const [catalog, setCatalog] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [politiquePubliqueId, setPolitiquePubliqueId] = useState(() =>
    initialPolitiquePubliqueId != null && !Number.isNaN(Number(initialPolitiquePubliqueId))
      ? Number(initialPolitiquePubliqueId)
      : null
  );
  const [policyMeta, setPolicyMeta] = useState(() => emptyPolicyMeta());
  const [policyMetaFieldErrors, setPolicyMetaFieldErrors] = useState({});
  const [contextLoading, setContextLoading] = useState(false);
  const idRef = useRef(politiquePubliqueId);

  useEffect(() => {
    idRef.current = politiquePubliqueId;
  }, [politiquePubliqueId]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setCatalogLoading(true);
      try {
        const data = await listPolitiquesPubliques();
        const items = Array.isArray(data?.items) ? data.items : [];
        if (!cancelled) setCatalog(items);
      } catch {
        if (!cancelled) setCatalog([]);
      } finally {
        if (!cancelled) setCatalogLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /** Hydratation initiale (cadrage guidé, édition) sans repasser par le select. */
  useEffect(() => {
    const id = initialPolitiquePubliqueId;
    if (id === undefined || id === null || id === "") return;
    const n = Number(id);
    if (Number.isNaN(n)) return;
    let cancelled = false;
    (async () => {
      setContextLoading(true);
      try {
        const data = await getPolitiqueCadrageContext(n);
        if (cancelled) return;
        setPolitiquePubliqueId(n);
        idRef.current = n;
        setPolicyMeta(emptyPolicyMeta());
        onPolitiqueIdChange?.(n);
        onContextLoaded?.(data);
      } catch {
        /* parent peut afficher une erreur */
      } finally {
        if (!cancelled) setContextLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [initialPolitiquePubliqueId]);

  const intituleSelectValue =
    politiquePubliqueId != null
      ? String(politiquePubliqueId)
      : policyMeta.intituleSelection === INTITULE_POLITIQUE_AUTRE
        ? INTITULE_POLITIQUE_AUTRE
        : "";

  const handleIntituleChange = async (raw) => {
    if (readOnly) return;
    const value = raw ?? "";

    if (value === "") {
      setPolitiquePubliqueId(null);
      idRef.current = null;
      setPolicyMeta(emptyPolicyMeta());
      setPolicyMetaFieldErrors({});
      onPolitiqueIdChange?.(null);
      onContextLoaded?.(null);
      return;
    }

    if (value === INTITULE_POLITIQUE_AUTRE) {
      setPolitiquePubliqueId(null);
      idRef.current = null;
      setPolicyMeta(
        normalizePolicyMeta({
          ...emptyPolicyMeta(),
          intituleSelection: INTITULE_POLITIQUE_AUTRE,
          intitulePolitique: "",
        })
      );
      setPolicyMetaFieldErrors({});
      onPolitiqueIdChange?.(null);
      onContextLoaded?.(null);
      return;
    }

    const id = Number(value);
    if (Number.isNaN(id)) return;

    setPolitiquePubliqueId(id);
    idRef.current = id;
    setPolicyMeta(emptyPolicyMeta());
    onPolitiqueIdChange?.(id);
    onContextLoaded?.(null);

    setContextLoading(true);
    try {
      const data = await getPolitiqueCadrageContext(id);
      setPolitiquePubliqueId(id);
      idRef.current = id;
      setPolicyMeta(emptyPolicyMeta());
      onPolitiqueIdChange?.(id);
      onContextLoaded?.(data);
    } catch (e) {
      toast.error(e.message || "Impossible de charger cette politique");
    } finally {
      setContextLoading(false);
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      getPolitiquePubliqueId: () => idRef.current ?? politiquePubliqueId,
      getPolicyMeta: () => normalizePolicyMeta(policyMeta),
      isCreatingNewPolicy: () =>
        (idRef.current ?? politiquePubliqueId) == null &&
        policyMeta.intituleSelection === INTITULE_POLITIQUE_AUTRE,
      validateNewPolicyMeta: async () => {
        const cur = idRef.current ?? politiquePubliqueId;
        if (cur != null) {
          setPolicyMetaFieldErrors({});
          return true;
        }
        const pm = normalizePolicyMeta(policyMeta);
        if (pm.intituleSelection !== INTITULE_POLITIQUE_AUTRE) return true;
        return validateNewPolicyMetaBeforeSubmit(pm, setPolicyMetaFieldErrors);
      },
      ensurePolitiqueLinked: async () => {
        const cur = idRef.current ?? politiquePubliqueId;
        if (cur != null) return cur;
        if (!String(policyMeta.intituleSelection ?? "").trim()) {
          toast.error("Veuillez sélectionner ou créer une politique publique.");
          throw new Error("policy");
        }
        const pm = normalizePolicyMeta(policyMeta);
        if (!pm.domainId) {
          toast.error("Veuillez sélectionner un domaine d'action.");
          setPolicyMetaFieldErrors({ domainId: "Domaine d'action obligatoire." });
          throw new Error("policy");
        }
        if (pm.intituleSelection === INTITULE_POLITIQUE_AUTRE) {
          const ok = await validateNewPolicyMetaBeforeSubmit(pm, setPolicyMetaFieldErrors);
          if (!ok) throw new Error("policy");
        }
        let row;
        try {
          row = await ensurePolitiquePublique({
            policyMeta: {
              ...pm,
              intitulePolitique: resolveIntitulePolitique(pm),
            },
            domainId: Number(pm.domainId),
          });
        } catch (e) {
          if (applyPolicyMetaApiErrorToForm(setPolicyMetaFieldErrors, e)) {
            toast.error(e.message || "Intitulé déjà utilisé dans votre département.");
          } else {
            toast.error(e.message || "Impossible de créer la politique publique.");
          }
          throw e;
        }
        const nid = row.id;
        idRef.current = nid;
        setPolitiquePubliqueId(nid);
        setPolicyMeta(emptyPolicyMeta());
        setPolicyMetaFieldErrors({});
        try {
          const data = await getPolitiqueCadrageContext(nid);
          onContextLoaded?.(data);
        } catch {
          /* ignore */
        }
        onPolitiqueIdChange?.(nid);
        setCatalog((prev) => {
          const exists = prev.some((p) => Number(p.id) === nid);
          if (exists) return prev;
          const label =
            (row && typeof row.title === "string" && row.title.trim()) ||
            resolveIntitulePolitique(pm) ||
            (row?.publicId ?? `POL-${nid}`);
          return [
            {
              id: nid,
              publicId: row?.publicId ?? `POL-${nid}`,
              title: label,
            },
            ...prev,
          ];
        });
        return nid;
      },
    }),
    [politiquePubliqueId, policyMeta, onPolitiqueIdChange, onContextLoaded]
  );

  const showAutreFields =
    policyMeta.intituleSelection === INTITULE_POLITIQUE_AUTRE && politiquePubliqueId == null;

  const isProbLayout = layout === "problematiques";

  return (
    <div
      id="sec-meta"
      className={`${sectionClassName} vcs3-nav-target politique-pp-block${isProbLayout ? " politique-pp--prob" : ""}`.trim()}
    >
      <style>{`
        .politique-pp-block .politique-pp-title {
          font-size: 18px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 16px 0;
          padding-bottom: 12px;
          border-bottom: 2px solid #f8fafc;
        }
        .politique-pp-block .politique-pp-desc {
          font-size: 14px;
          color: #475569;
          line-height: 1.6;
          margin: 0 0 16px 0;
        }
        ${
          isProbLayout
            ? `
        .politique-pp-block.politique-pp--prob {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 28px;
          margin-bottom: 28px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }
        .politique-pp-block.politique-pp--prob .prob-form-block-title {
          font-size: 16px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 20px;
          padding-bottom: 12px;
          border-bottom: 2px solid #f1f5f9;
        }
        .politique-pp-block.politique-pp--prob .prob-form-label {
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          line-height: 1.45;
        }
        .politique-pp-block.politique-pp--prob select.prob-form-control {
          box-sizing: border-box;
          width: 100%;
          padding: 10px 14px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 14px;
          color: #1e293b;
          font-family: inherit;
          background: #fff;
          cursor: pointer;
        }
        .politique-pp-block.politique-pp--prob select.prob-form-control:focus {
          outline: none;
          border-color: #16a34a;
          box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
        }
        .politique-pp-block.politique-pp--prob select.prob-form-control:disabled {
          background: #f8fafc;
          color: #64748b;
          cursor: not-allowed;
        }
        `
            : ""
        }
      `}</style>

      <h2 className={isProbLayout ? "prob-form-block-title" : "politique-pp-title"}>Politique publique</h2>

      <div>
        <label className={isProbLayout ? "prob-form-label" : "vcs3-label"} htmlFor={`${idPrefix}-intitule`}>
          Intitulé de la politique publique
        </label>
        <select
          id={`${idPrefix}-intitule`}
          className={isProbLayout ? "prob-form-control" : "vcs3-input"}
          disabled={readOnly || catalogLoading}
          value={intituleSelectValue}
          onChange={(e) => void handleIntituleChange(e.target.value)}
        >
          <option value="">Sélectionner…</option>
          {catalog.map((p) => {
            const label = (p.title || "").trim() || (p.publicId ?? `POL-${p.id}`);
            return (
              <option key={p.id} value={String(p.id)}>
                {label}
              </option>
            );
          })}
          <option value={INTITULE_POLITIQUE_AUTRE}>Autre</option>
        </select>
      </div>

      {catalogLoading ? (
        <p style={{ fontSize: 13, color: "#64748b", margin: "8px 0 0 0" }}>Chargement de la liste…</p>
      ) : null}
      {contextLoading ? (
        <p style={{ fontSize: 13, color: "#64748b", margin: "8px 0 0 0" }}>Chargement du contexte…</p>
      ) : null}

      {showAutreFields ? (
        <PolicyMetaCard
          idPrefix={idPrefix}
          value={policyMeta}
          onChange={setPolicyMeta}
          readOnly={readOnly}
          showHeader={false}
          hideIntituleSelect
          fieldErrors={policyMetaFieldErrors}
          onFieldErrorsChange={setPolicyMetaFieldErrors}
        />
      ) : null}

      {readOnly && intituleSelectValue === "" ? (
        <p className="politique-pp-desc">Aucune politique sélectionnée.</p>
      ) : null}
    </div>
  );
});

export default PolitiquePubliqueBlock;
