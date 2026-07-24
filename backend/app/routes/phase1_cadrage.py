"""API Phase 1 — interdépendances, parties prenantes, risques (saisies Step 3)."""

from __future__ import annotations

import json
import re
from copy import deepcopy
from datetime import datetime, timezone
from uuid import uuid4

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from marshmallow import Schema, fields, validate
from sqlalchemy.orm import joinedload
from sqlalchemy.orm.attributes import flag_modified

from app.extensions import db
from app.models import (
    InterdependanceSubmission,
    PartiePrenanteSubmission,
    PolitiquePublique,
    ProblematiqueSubmission,
    RisqueSubmission,
    User,
    ValidationCadrageSubmission,
)
from app.security.decorators import current_user, reject_if_actor_blocked, role_required
from app.services.notification_service import (
    entity_type_phase1,
    notify_validators_pending_review,
)
from app.services.audit_service import (
    audit_submission,
    audit_submission_action_for_save,
    audit_submission_decision,
    submission_audit_meta,
)
from app.services.cncpp_submission_workflow import (
    creator_may_patch_validation_cadrage,
    decide_submission,
    is_publishable_activity,
    notify_validators_after_vcd_section_fill,
    on_submission_content_saved,
    publish_submission,
    validation_cadrage_newly_filled_sections,
    workflow_fields,
)
from app.services.submission_payload_persist import persist_submission_payload
from app.security.rbac import (
    apply_submission_list_scope,
    assert_politique_link_allowed,
    can_create_submission,
    can_decide_submission,
    can_delete_submission,
    can_publish_cncpp_submission,
    can_restore_submission,
    can_view_archive_list,
    can_write_submission,
    forbidden,
    is_admin,
    is_creator,
    submission_for_actor,
)

phase1_cadrage_bp = Blueprint("phase1_cadrage", __name__, url_prefix="/api/phase1")

ACTIVITY_TYPES = frozenset(
    {
        "interdependances",
        "parties-prenantes",
        "risques",
        "validation-cadrage",
        "problematiques",
    }
)

PUBLIC_PREFIX = {
    "interdependances": "INT",
    "parties-prenantes": "PP",
    "risques": "RSK",
    "validation-cadrage": "VCD",
    "problematiques": "OBJ",
}

ACTIVITY_MODEL = {
    "interdependances": InterdependanceSubmission,
    "parties-prenantes": PartiePrenanteSubmission,
    "risques": RisqueSubmission,
    "validation-cadrage": ValidationCadrageSubmission,
    "problematiques": ProblematiqueSubmission,
}

ACTIVITY_LABELS = {
    "interdependances": "Interdépendances",
    "parties-prenantes": "Parties prenantes",
    "risques": "Risques",
    "validation-cadrage": "Validation cadrage",
    "problematiques": "Problématiques",
}

_INTITULE_AUTRE = "__autre__"


def _public_policy_meta(pm: dict) -> dict:
    if not isinstance(pm, dict):
        return {}
    return {k: v for k, v in pm.items() if not str(k).startswith("_")}


def _title_from_politique_row(pol: PolitiquePublique | None) -> str:
    if pol is None:
        return ""
    pm_raw = pol.policy_meta
    if not isinstance(pm_raw, dict):
        return ""
    if pm_raw.get("intituleSelection") == _INTITULE_AUTRE:
        return str(pm_raw.get("intituleAutre") or pm_raw.get("intitulePolitique") or "").strip()
    return str(pm_raw.get("intituleSelection") or pm_raw.get("intitulePolitique") or "").strip()


def _payload_for_response(sub) -> dict:
    """Copie du payload stocké sans `policyMeta` (données politique via `politique` + FK)."""
    payload = deepcopy(getattr(sub, "payload", None) or {})
    payload.pop("policyMeta", None)
    return payload


def _politique_snapshot(pid, pol: PolitiquePublique | None = None):
    if not pid:
        return None
    if pol is None or getattr(pol, "id", None) != pid:
        pol = PolitiquePublique.query.filter_by(id=pid).first()
    if pol is None:
        return None
    pm_raw = pol.policy_meta
    if not isinstance(pm_raw, dict):
        pm_raw = {}
    pm = _public_policy_meta(dict(pm_raw))
    title = _title_from_politique_row(pol) or str(pol.referentiel_title or "").strip() or "—"
    return {
        "id": pol.id,
        "title": title,
        "policyMeta": pm,
        "isArchived": pol.deleted_at is not None,
    }


def _fetch_submission_with_politique(Model, sid: int):
    """Charge la soumission avec la politique liée (JOIN) pour alimenter le snapshot."""
    if hasattr(Model, "ref_politique_publique"):
        return (
            Model.query.options(joinedload(Model.ref_politique_publique))
            .filter_by(id=sid)
            .first()
        )
    return Model.query.filter_by(id=sid).first()


def _now():
    return datetime.now(timezone.utc)


def _public_id(activity_type: str, pk: int) -> str:
    return f"{PUBLIC_PREFIX[activity_type]}-{pk}"


def _parse_submission_id(activity_type: str, raw) -> int:
    if raw is None:
        raise ValueError("missing id")
    s = str(raw).strip()
    if s.isdigit():
        return int(s)
    prefix = PUBLIC_PREFIX[activity_type]
    m = re.match(rf"^{prefix}-(\d+)$", s, re.I)
    if m:
        return int(m.group(1))
    raise ValueError("invalid id")


def _empty_payload(activity_type: str) -> dict:
    base = {"history": []}
    if activity_type == "interdependances":
        base["entries"] = []
    elif activity_type == "parties-prenantes":
        base["parties"] = []
    elif activity_type == "validation-cadrage":
        base["notesCadrage"] = []
    elif activity_type == "problematiques":
        base["contenu"] = {}
    else:
        base["risques"] = []
    return base


RISQUES_CATEGORIE_DUPLICATE_MSG = (
    "Cette catégorie est déjà utilisée pour un autre risque de cette politique publique."
)
RISQUES_CATEGORIE_DUPLICATE_SUMMARY = (
    "Chaque risque doit avoir une catégorie unique pour cette politique publique."
)


def _risque_row_key(row: object, index: int) -> str:
    if isinstance(row, dict) and row.get("id") is not None:
        return str(row.get("id"))
    return f"idx:{index}"


def _validate_risques_unique_categories(risques: list) -> dict[str, str] | None:
    """Retourne les erreurs par clé de ligne (`id` ou `idx:N`) si catégories dupliquées."""
    if not isinstance(risques, list):
        return None
    counts: dict[str, int] = {}
    rows_meta: list[tuple[str, str]] = []
    for i, row in enumerate(risques):
        if not isinstance(row, dict):
            continue
        cat = str(row.get("categorie") or "").strip()
        if not cat:
            continue
        key = _risque_row_key(row, i)
        counts[cat] = counts.get(cat, 0) + 1
        rows_meta.append((key, cat))
    dup = {c for c, n in counts.items() if n > 1}
    if not dup:
        return None
    return {
        key: RISQUES_CATEGORIE_DUPLICATE_MSG for key, cat in rows_meta if cat in dup
    }


def _risques_validation_error_response(risques: list):
    field_map = _validate_risques_unique_categories(risques)
    if not field_map:
        return None
    return (
        jsonify(
            {
                "error": RISQUES_CATEGORIE_DUPLICATE_SUMMARY,
                "code": "risques_categorie_duplicate",
                "fieldErrors": {"risques": field_map},
            }
        ),
        422,
    )


def _ensure_risques_payload_valid(activity_type: str, payload: dict):
    if activity_type != "risques":
        return None
    return _risques_validation_error_response(payload.get("risques") or [])


def _merge_payload(activity_type: str, body: dict) -> dict:
    out = _empty_payload(activity_type)
    if activity_type == "interdependances":
        ent = body.get("entries")
        if isinstance(ent, list):
            out["entries"] = ent
    elif activity_type == "parties-prenantes":
        par = body.get("parties")
        if isinstance(par, list):
            out["parties"] = par
    elif activity_type == "validation-cadrage":
        notes = body.get("notesCadrage")
        if isinstance(notes, list):
            out["notesCadrage"] = _sanitize_notes_cadrage_rows(notes)
        elif isinstance(body.get("noteCadrage"), dict):
            out["notesCadrage"] = _sanitize_notes_cadrage_rows([body["noteCadrage"]])
    elif activity_type == "problematiques":
        cont = body.get("contenu")
        if isinstance(cont, dict):
            out["contenu"] = cont
    else:
        ris = body.get("risques")
        if isinstance(ris, list):
            out["risques"] = ris
    return out


def _payload_list_key(activity_type: str) -> str:
    if activity_type == "interdependances":
        return "entries"
    if activity_type == "parties-prenantes":
        return "parties"
    if activity_type == "validation-cadrage":
        return "notesCadrage"
    if activity_type == "problematiques":
        return "contenu"
    return "risques"


def _append_history(payload: dict, action: str, user: User, summary: str, changes=None):
    hist = payload.setdefault("history", [])
    dept_name = user.department.name if getattr(user, "department", None) else "—"
    entry = {
        "id": f"H-{uuid4().hex[:10]}",
        "action": action,
        "actor": user.full_name or user.username,
        "actorDept": dept_name,
        "timestamp": _now().strftime("%d/%m/%Y, %H:%M"),
        "summary": summary,
    }
    if changes:
        entry["changes"] = changes
    hist.append(entry)


def _safe_str(v):
    if v is None:
        return ""
    if isinstance(v, (str, int, float, bool)):
        return v
    return str(v)


def _history_value_str(v, *, max_len: int = 900) -> str:
    """Texte court pour l’historique (évite JSON illisible ; tronque les longs champs)."""
    if v is None:
        return "(vide)"
    if isinstance(v, bool):
        return "Oui" if v else "Non"
    if isinstance(v, (int, float)):
        s = str(v)
    elif isinstance(v, str):
        s = v.strip()
    elif isinstance(v, (list, dict)):
        try:
            s = json.dumps(v, ensure_ascii=False, separators=(",", ":"))
        except TypeError:
            s = str(v)
    else:
        s = str(v)
    s = (s or "").strip()
    if not s:
        return "(vide)"
    if len(s) > max_len:
        return f"{s[: max_len - 1]}…"
    return s


ROW_LABELS = {
    "entries": "Interdépendance",
    "parties": "Partie prenante",
    "risques": "Risque",
    "notesCadrage": "Saisie note de cadrage",
    "contenu": "Problématiques",
}

ROW_FIELD_LABELS = {
    "entries": {
        "label": "Politique sectorielle",
        "department": "Département ministériel",
        "linkType": "Nature du lien",
        "description": "Description (portail public)",
        # Legacy (anciennes saisies)
        "nomPolitiqueExistante": "Politique sectorielle",
        "domainePolitique": "Domaine",
        "domaineAutreTexte": "Domaine (Autre)",
        "departementMinisteriel": "Département ministériel",
        "natureLien": "Nature du lien",
        "descriptionInterdependance": "Description (portail public)",
        "descriptionLien": "Description (portail public)",
    },
    "parties": {
        "nom": "Nom",
        "categorie": "Catégorie",
        "contributions": "Contributions",
        "criticite": "Criticité",
        "implication": "Implication",
    },
    "risques": {
        "categorie": "Catégorie",
        "coteImpact": "Cote d'impact",
        "probabilite": "Probabilité",
        "descriptionPolitique": "Description",
    },
    "notesCadrage": {
        # Uniquement sections propres à la note de validation-cadrage
        # (problématiques / objectifs → soumission `problematiques`)
        "champApplication": "Champ — Application",
        "champSecteursTerritoiresPopulations": "Champ — Secteurs / populations",
        "champElementsExclus": "Champ — Exclus",
        "pilotage": "Gouvernance — Pilotage",
        "coordination": "Gouvernance — Coordination",
        "acteursAssocies": "Gouvernance — Acteurs associés",
        "budgetPrevisionnel": "Gouvernance — Budget prévisionnel",
    },
    "contenu": {
        "enonceProbleme": "Énoncé — Problème / situation",
        "enonceJustification": "Énoncé — Justification",
        "enonceCauses": "Énoncé — Causes",
        "interventionsDeja": "Interventions — Déjà engagées",
        "interventionsLesquelles": "Interventions — Lesquelles",
        "interventionsInsuffisances": "Interventions — Insuffisances",
        "consequencesImpacts": "Conséquences — Impacts",
        "consequencesImportanceAgir": "Conséquences — Importance d'agir",
        "consequencesUrgence": "Conséquences — Urgence",
        "objectifPrincipalPolitique": "Objectifs — Principal",
        "objectifsSpecifiques": "Objectifs — Spécifiques",
        "resultatsAttendus": "Objectifs — Résultats attendus",
    },
}

PROBLEMATIQUES_CONTENU_KEYS = frozenset(ROW_FIELD_LABELS["contenu"].keys())


def _normalize_problematiques_contenu(block: dict) -> dict:
    """Canonique des champs problématiques (trim) pour détecter un PATCH sans effet métier."""
    block = block if isinstance(block, dict) else {}
    out: dict[str, str] = {}
    for k in sorted(PROBLEMATIQUES_CONTENU_KEYS):
        v = block.get(k, "")
        if v is None:
            s = ""
        elif isinstance(v, str):
            s = v.strip()
        else:
            s = str(v).strip()
        out[k] = s
    return out


def _phase1_politique_unchanged(request_pid, sub_politique_id) -> bool:
    """True si le corps de requête ne cherche pas à modifier la politique liée."""
    if request_pid is None:
        return True
    if sub_politique_id is None:
        return False
    try:
        return int(request_pid) == int(sub_politique_id)
    except (TypeError, ValueError):
        return False


def _phase1_row_canonical(row: object) -> dict:
    """Représentation stable d’une ligne (ignore `id`, trim des chaînes, clés triées)."""
    if not isinstance(row, dict):
        return {}
    out: dict[str, object] = {}
    for k in sorted(row.keys()):
        if k == "id":
            continue
        v = row[k]
        if isinstance(v, str):
            out[k] = v.strip()
        elif isinstance(v, dict):
            out[k] = _phase1_row_canonical(v)
        elif isinstance(v, list):
            out[k] = [
                _phase1_row_canonical(x) if isinstance(x, dict) else (x.strip() if isinstance(x, str) else x)
                for x in v
            ]
        else:
            out[k] = v
    return out


def _default_matrix_rows_if_empty(activity_type: str) -> list:
    """Aligné sur les Step3 : une ligne vide si le payload n’a aucune ligne."""
    if activity_type == "interdependances":
        return [
            {
                "label": "",
                "department": "",
                "linkType": "",
                "description": "",
            }
        ]
    if activity_type == "parties-prenantes":
        return [{"nom": "", "categorie": "", "contributions": "", "criticite": "", "implication": ""}]
    if activity_type == "risques":
        return [{"categorie": "", "coteImpact": "", "descriptionPolitique": "", "probabilite": ""}]
    return []


def _phase1_rows_for_semantic_compare(activity_type: str, rows: list | None) -> list:
    r = rows if isinstance(rows, list) else []
    if len(r) > 0:
        return r
    if activity_type in ("interdependances", "parties-prenantes", "risques"):
        return _default_matrix_rows_if_empty(activity_type)
    return []


def _phase1_list_semantically_equal(a: list | None, b: list | None) -> bool:
    ax = a if isinstance(a, list) else []
    bx = b if isinstance(b, list) else []
    if len(ax) != len(bx):
        return False
    return all(_phase1_row_canonical(x) == _phase1_row_canonical(y) for x, y in zip(ax, bx))


NOTE_CAIDRAGE_ALLOWED_KEYS = frozenset(ROW_FIELD_LABELS["notesCadrage"].keys()) | {"id"}


def _sanitize_notes_cadrage_rows(notes) -> list:
    """Ne conserve que champ d'application + gouvernance (pas les problématiques)."""
    if not isinstance(notes, list):
        return []
    out = []
    for row in notes:
        if not isinstance(row, dict):
            continue
        out.append({k: v for k, v in row.items() if k in NOTE_CAIDRAGE_ALLOWED_KEYS})
    return out


def _diff_problematiques_contenu(old_blk: dict, new_blk: dict, limit: int = 80) -> list[dict]:
    """Diff champ à champ du bloc `contenu` (même principe que les lignes interdépendances)."""
    label_map = ROW_FIELD_LABELS.get("contenu", {})
    old_blk = old_blk if isinstance(old_blk, dict) else {}
    new_blk = new_blk if isinstance(new_blk, dict) else {}
    if old_blk == new_blk:
        return []
    changes = []
    keys = sorted(set(old_blk.keys()) | set(new_blk.keys()))
    for k in keys:
        before = old_blk.get(k)
        after = new_blk.get(k)
        if before != after:
            label = label_map.get(k, k)
            changes.append(
                {
                    "field": label,
                    "before": _history_value_str(before),
                    "after": _history_value_str(after),
                }
            )
            if len(changes) >= limit:
                break
    return changes


def _diff_rows(
    key_body: str, old_rows: list, new_rows: list, limit: int = 80
) -> list[dict]:
    """
    Compute field-level diffs for list rows.
    Rows are expected to have a stable `id` generated in the frontend.
    """
    changes = []

    def _row_id(row, idx):
        if isinstance(row, dict) and row.get("id") is not None:
            return row.get("id")
        return f"idx:{idx}"

    def _row_ord(rid):
        # Prefer order in new_rows (current state), fallback to old.
        for i, r in enumerate(new_rows or []):
            if isinstance(r, dict) and _row_id(r, i) == rid:
                return i + 1
        for i, r in enumerate(old_rows or []):
            if isinstance(r, dict) and _row_id(r, i) == rid:
                return i + 1
        return None

    row_name = ROW_LABELS.get(key_body, "Ligne")
    label_map = ROW_FIELD_LABELS.get(key_body, {})

    old_map = {_row_id(r, i): (r if isinstance(r, dict) else {}) for i, r in enumerate(old_rows or [])}
    new_map = {_row_id(r, i): (r if isinstance(r, dict) else {}) for i, r in enumerate(new_rows or [])}

    old_ids = set(old_map.keys())
    new_ids = set(new_map.keys())

    for rid in sorted(old_ids - new_ids, key=str):
        changes.append({"field": row_name, "before": "présent", "after": "supprimé"})
        if len(changes) >= limit:
            return changes

    for rid in sorted(new_ids - old_ids, key=str):
        changes.append({"field": row_name, "before": "absent", "after": "ajouté"})
        if len(changes) >= limit:
            return changes

    for rid in sorted(old_ids & new_ids, key=str):
        o = old_map.get(rid) or {}
        n = new_map.get(rid) or {}
        if key_body == "notesCadrage":
            # Historique VCD : uniquement champ d'application + gouvernance
            o = {k: v for k, v in o.items() if k in NOTE_CAIDRAGE_ALLOWED_KEYS}
            n = {k: v for k, v in n.items() if k in NOTE_CAIDRAGE_ALLOWED_KEYS}
        keys = sorted(set(o.keys()) | set(n.keys()))
        for k in keys:
            if k == "id":
                continue
            before = o.get(k)
            after = n.get(k)
            if before != after:
                label = label_map.get(k, k)
                field_label = f"{row_name} — {label}"
                changes.append(
                    {
                        "field": field_label,
                        "before": _history_value_str(before),
                        "after": _history_value_str(after),
                    }
                )
                if len(changes) >= limit:
                    return changes
    return changes


def _list_title(activity_type: str, payload: dict, sub=None) -> str:
    pid = getattr(sub, "politique_publique_id", None) if sub is not None else None
    if pid:
        pol = PolitiquePublique.query.filter_by(id=pid).first()
        if pol is not None:
            t = _title_from_politique_row(pol)
            if t:
                return t
            rt = str(getattr(pol, "referentiel_title", None) or "").strip()
            if rt:
                return rt
    if activity_type in (
        "interdependances",
        "parties-prenantes",
        "risques",
        "validation-cadrage",
        "problematiques",
    ):
        return "—"
    return "Sans titre"


def _serialize_list_item(activity_type: str, sub) -> dict:
    payload = getattr(sub, "payload", None) or {}
    u = getattr(sub, "user", None)
    d = getattr(sub, "department", None)
    return {
        "id": sub.id,
        "publicId": _public_id(activity_type, sub.id),
        "activity_type": activity_type,
        "author": u.full_name or u.username if u else "—",
        "department": d.name if d else "—",
        "status": sub.status,
        "title": _list_title(activity_type, payload, sub),
        "created_at": sub.created_at.isoformat() if sub.created_at else None,
        "updated_at": sub.updated_at.isoformat() if sub.updated_at else None,
        "deleted_at": sub.deleted_at.isoformat() if sub.deleted_at else None,
    }


def _serialize_detail(activity_type: str, sub) -> dict:
    base = _serialize_list_item(activity_type, sub)
    base["payload"] = _payload_for_response(sub)
    pid = getattr(sub, "politique_publique_id", None)
    base["politique_publique_id"] = pid
    pol_row = getattr(sub, "ref_politique_publique", None)
    base["politique"] = _politique_snapshot(pid, pol=pol_row)
    base["is_archived"] = sub.deleted_at is not None
    base.update(workflow_fields(sub))
    return base


class Phase1CreateSchema(Schema):
    politiquePubliqueId = fields.Integer(required=False, allow_none=True, load_default=None)
    entries = fields.List(fields.Dict(keys=fields.Str(), values=fields.Raw()), required=False)
    parties = fields.List(fields.Dict(keys=fields.Str(), values=fields.Raw()), required=False)
    risques = fields.List(fields.Dict(keys=fields.Str(), values=fields.Raw()), required=False)
    notesCadrage = fields.List(fields.Dict(keys=fields.Str(), values=fields.Raw()), required=False)
    noteCadrage = fields.Dict(keys=fields.Str(), values=fields.Raw(), required=False)
    contenu = fields.Dict(keys=fields.Str(), values=fields.Raw(), required=False)


class Phase1DecisionSchema(Schema):
    status = fields.Str(
        required=True, validate=validate.OneOf(["validated", "rejected"])
    )
    rejection_reason = fields.Str(required=False, allow_none=True, load_default=None)
    reason = fields.Str(required=False, allow_none=True, load_default=None)


class Phase1PublishSchema(Schema):
    publish = fields.Bool(required=False, load_default=True)


@phase1_cadrage_bp.post("/risques/validate")
@jwt_required()
@role_required()
def validate_risques_payload():
    """Valide le corps d'une matrice risques sans persister (unicité des catégories)."""
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    schema = Phase1CreateSchema()
    try:
        body = schema.load(request.get_json(force=True, silent=True) or {})
    except Exception as err:
        return jsonify({"error": "Validation failed", "details": str(err)}), 400
    body.pop("politiquePubliqueId", None)
    payload = _merge_payload("risques", body)
    err = _risques_validation_error_response(payload.get("risques") or [])
    if err:
        return err
    return jsonify({"ok": True})


@phase1_cadrage_bp.get("/<activity_type>")
@jwt_required()
@role_required()
def list_submissions(activity_type):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if activity_type not in ACTIVITY_TYPES:
        return jsonify({"error": "Type d'activité inconnu"}), 404
    Model = ACTIVITY_MODEL[activity_type]
    archived = request.args.get("archived", "0").lower() in ("1", "true", "yes")
    if archived and not can_view_archive_list(user):
        return forbidden("Les créateurs ne peuvent pas consulter les archives.")
    if archived:
        q = Model.query.filter(Model.deleted_at.isnot(None))
    else:
        q = Model.query.filter(Model.deleted_at.is_(None))
    q = apply_submission_list_scope(q, user, Model)
    q = q.order_by(Model.created_at.desc())
    items = [_serialize_list_item(activity_type, s) for s in q.all()]
    return jsonify({"items": items})


@phase1_cadrage_bp.post("/<activity_type>")
@jwt_required()
@role_required()
def create_submission(activity_type):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if activity_type not in ACTIVITY_TYPES:
        return jsonify({"error": "Type d'activité inconnu"}), 404
    if not can_create_submission(user):
        return forbidden("Seuls les créateurs peuvent soumettre des saisies.")
    schema = Phase1CreateSchema()
    try:
        body = schema.load(request.get_json(force=True, silent=True) or {})
    except Exception as err:
        return jsonify({"error": "Validation failed", "details": str(err)}), 400

    pid = body.pop("politiquePubliqueId", None)
    link_err = assert_politique_link_allowed(user, pid)
    if link_err:
        return link_err
    payload = _merge_payload(activity_type, body)
    payload.pop("policyMeta", None)
    validation_err = _ensure_risques_payload_valid(activity_type, payload)
    if validation_err:
        return validation_err
    _append_history(
        payload,
        "created",
        user,
        "Saisie créée et soumise pour revue.",
    )
    Model = ACTIVITY_MODEL[activity_type]
    initial_status = "validated" if is_admin(user) else "in_review"
    sub = Model(
        politique_publique_id=pid,
        user_id=user.id,
        department_id=user.department_id,
        status=initial_status,
        deleted_at=None,
        payload=payload,
    )
    db.session.add(sub)
    db.session.flush()
    et = entity_type_phase1(activity_type)
    audit_submission(
        user.id,
        audit_submission_action_for_save(
            is_create=True, initial_or_previous_status=initial_status
        ),
        et,
        sub.id,
        meta=submission_audit_meta(sub, activity_type=activity_type),
    )
    db.session.commit()
    if initial_status == "in_review":
        notify_validators_pending_review(
            creator=user,
            department_id=sub.department_id,
            entity_type=entity_type_phase1(activity_type),
            entity_id=sub.id,
        )
    sub = _fetch_submission_with_politique(Model, sub.id)
    return jsonify(_serialize_detail(activity_type, sub)), 201


@phase1_cadrage_bp.get("/<activity_type>/<submission_id>")
@jwt_required()
@role_required()
def get_submission(activity_type, submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if activity_type not in ACTIVITY_TYPES:
        return jsonify({"error": "Type d'activité inconnu"}), 404
    try:
        sid = _parse_submission_id(activity_type, submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    Model = ACTIVITY_MODEL[activity_type]
    sub = submission_for_actor(user, Model, sid)
    if not sub:
        return jsonify({"error": "Introuvable"}), 404
    if sub.deleted_at is not None and not can_view_archive_list(user):
        return jsonify({"error": "Introuvable"}), 404
    sub = _fetch_submission_with_politique(Model, sid)
    return jsonify(_serialize_detail(activity_type, sub))


@phase1_cadrage_bp.patch("/<activity_type>/<submission_id>")
@jwt_required()
@role_required()
def update_submission(activity_type, submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if activity_type not in ACTIVITY_TYPES:
        return jsonify({"error": "Type d'activité inconnu"}), 404
    try:
        sid = _parse_submission_id(activity_type, submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    Model = ACTIVITY_MODEL[activity_type]
    sub = submission_for_actor(user, Model, sid)
    if not sub:
        return jsonify({"error": "Introuvable"}), 404
    if sub.deleted_at is not None:
        return jsonify({"error": "Soumission supprimée"}), 410
    write_ok = can_write_submission(user, sub)
    if not write_ok and activity_type == "validation-cadrage" and is_creator(user) and sub.user_id == user.id:
        # Autorisé plus bas après merge du payload (premier remplissage de section)
        write_ok = None  # sentinel: check after building next_payload
    elif not write_ok:
        return forbidden()

    schema = Phase1CreateSchema()
    try:
        body = schema.load(request.get_json(force=True, silent=True) or {})
    except Exception as err:
        return jsonify({"error": "Validation failed", "details": str(err)}), 400

    pid = body.pop("politiquePubliqueId", None)
    link_err = assert_politique_link_allowed(user, pid)
    if link_err:
        return link_err
    next_payload = _merge_payload(activity_type, body)
    next_payload.pop("policyMeta", None)
    validation_err = _ensure_risques_payload_valid(activity_type, next_payload)
    if validation_err:
        return validation_err
    next_payload["history"] = (sub.payload or {}).get("history") or []

    vcd_new_sections: list[str] = []
    if activity_type == "validation-cadrage":
        vcd_new_sections = validation_cadrage_newly_filled_sections(sub.payload, next_payload)

    if write_ok is None:
        if not creator_may_patch_validation_cadrage(sub, next_payload):
            return jsonify(
                {
                    "error": "Cette section de la note de cadrage est déjà enregistrée. "
                    "Elle ne peut être modifiée qu'après un rejet du validateur."
                }
            ), 403

    changes = []
    key_body = _payload_list_key(activity_type)
    if activity_type == "problematiques":
        old_blk = (sub.payload or {}).get(key_body)
        new_blk = next_payload.get(key_body)
        old_blk = old_blk if isinstance(old_blk, dict) else {}
        new_blk = new_blk if isinstance(new_blk, dict) else {}
        if _normalize_problematiques_contenu(old_blk) == _normalize_problematiques_contenu(
            new_blk
        ) and _phase1_politique_unchanged(pid, sub.politique_publique_id):
            return jsonify(_serialize_detail(activity_type, sub)), 200
        if old_blk != new_blk:
            changes.extend(_diff_problematiques_contenu(old_blk, new_blk))
        next_payload[key_body] = new_blk
    else:
        old_rows = (sub.payload or {}).get(key_body) or []
        new_rows = next_payload.get(key_body) or []
        old_cmp = _phase1_rows_for_semantic_compare(activity_type, old_rows)
        new_cmp = _phase1_rows_for_semantic_compare(activity_type, new_rows)
        if _phase1_list_semantically_equal(old_cmp, new_cmp) and _phase1_politique_unchanged(
            pid, sub.politique_publique_id
        ):
            return jsonify(_serialize_detail(activity_type, sub)), 200
        if old_rows != new_rows:
            changes.extend(_diff_rows(key_body, old_rows, new_rows))
        next_payload[key_body] = new_rows
    if changes:
        summary = f"Mise à jour ({len(changes)} changement(s))."
        if vcd_new_sections:
            summary = (
                f"Section(s) ajoutée(s) : {', '.join(vcd_new_sections)}. "
                f"{summary}"
            )
        _append_history(
            next_payload,
            "updated",
            user,
            summary,
            changes=changes,
        )
    persist_submission_payload(sub, next_payload)
    sub.updated_at = _now()
    if pid is not None:
        sub.politique_publique_id = pid
    et = entity_type_phase1(activity_type)
    reopened = sub.status == "rejected" and is_creator(user)
    on_submission_content_saved(sub, user, entity_type=et)
    if activity_type == "validation-cadrage" and vcd_new_sections:
        notify_validators_after_vcd_section_fill(
            sub, user, entity_type=et, section_labels=vcd_new_sections
        )
    audit_submission(
        user.id,
        audit_submission_action_for_save(
            is_create=False, reopened_after_rejection=reopened
        ),
        et,
        sid,
        meta=submission_audit_meta(sub, activity_type=activity_type),
    )
    db.session.commit()
    sub = _fetch_submission_with_politique(Model, sid)
    return jsonify(_serialize_detail(activity_type, sub))


@phase1_cadrage_bp.post("/<activity_type>/<submission_id>/decision")
@jwt_required()
@role_required()
def decision_submission(activity_type, submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if activity_type not in ACTIVITY_TYPES:
        return jsonify({"error": "Type d'activité inconnu"}), 404
    try:
        sid = _parse_submission_id(activity_type, submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    Model = ACTIVITY_MODEL[activity_type]
    sub = submission_for_actor(user, Model, sid)
    if not sub:
        return jsonify({"error": "Introuvable"}), 404
    if sub.deleted_at is not None:
        return jsonify({"error": "Soumission supprimée"}), 410

    schema = Phase1DecisionSchema()
    try:
        data = schema.load(request.get_json(force=True, silent=True) or {})
    except Exception as err:
        return jsonify({"error": "Validation failed", "details": str(err)}), 400

    status = data["status"]
    reason = data.get("rejection_reason") or data.get("reason")
    et = entity_type_phase1(activity_type)
    err = decide_submission(
        sub,
        user,
        status=status,
        rejection_reason=reason,
        entity_type=et,
        activity_type=activity_type,
        activity_label=ACTIVITY_LABELS.get(activity_type, "Saisie"),
    )
    if err:
        return err
    sub.updated_at = _now()
    audit_submission_decision(
        user.id,
        et,
        sid,
        status,
        meta=submission_audit_meta(
            sub,
            activity_type=activity_type,
            rejection_reason=sub.rejection_reason,
        ),
    )
    db.session.commit()
    sub = _fetch_submission_with_politique(Model, sid)
    return jsonify(_serialize_detail(activity_type, sub))


@phase1_cadrage_bp.post("/<activity_type>/<submission_id>/publish")
@jwt_required()
@role_required()
def publish_submission_route(activity_type, submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if activity_type not in ACTIVITY_TYPES:
        return jsonify({"error": "Type d'activité inconnu"}), 404
    if not is_publishable_activity(activity_type):
        return jsonify(
            {
                "error": "La publication n'est disponible que pour interdépendances, "
                "parties prenantes et risques."
            }
        ), 400
    try:
        sid = _parse_submission_id(activity_type, submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    Model = ACTIVITY_MODEL[activity_type]
    sub = submission_for_actor(user, Model, sid)
    if not sub:
        return jsonify({"error": "Introuvable"}), 404
    if sub.deleted_at is not None:
        return jsonify({"error": "Soumission supprimée"}), 410
    schema = Phase1PublishSchema()
    try:
        data = schema.load(request.get_json(force=True, silent=True) or {})
    except Exception as err:
        return jsonify({"error": "Validation failed", "details": str(err)}), 400
    et = entity_type_phase1(activity_type)
    err = publish_submission(
        sub,
        user,
        publish=bool(data.get("publish", True)),
        entity_type=et,
        activity_type=activity_type,
    )
    if err:
        return err
    sub.updated_at = _now()
    audit_submission(
        user.id,
        "published" if sub.status == "published" else "unpublished",
        et,
        sid,
        meta=submission_audit_meta(sub, activity_type=activity_type),
    )
    db.session.commit()
    sub = _fetch_submission_with_politique(Model, sid)
    return jsonify(_serialize_detail(activity_type, sub))


@phase1_cadrage_bp.delete("/<activity_type>/<submission_id>")
@jwt_required()
@role_required()
def soft_delete_submission(activity_type, submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if activity_type not in ACTIVITY_TYPES:
        return jsonify({"error": "Type d'activité inconnu"}), 404
    try:
        sid = _parse_submission_id(activity_type, submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    Model = ACTIVITY_MODEL[activity_type]
    sub = submission_for_actor(user, Model, sid)
    if not sub:
        return jsonify({"error": "Introuvable"}), 404
    if not can_delete_submission(user, sub):
        return forbidden("Seul l'administrateur peut supprimer une saisie.")
    if sub.deleted_at is not None:
        return jsonify({"error": "Déjà supprimée"}), 410
    sub.deleted_at = _now()
    payload = sub.payload or {}
    _append_history(
        payload,
        "deleted",
        user,
        "Saisie supprimée.",
    )
    sub.payload = deepcopy(payload)
    flag_modified(sub, "payload")
    sub.updated_at = _now()
    audit_submission(
        user.id,
        "archive",
        entity_type_phase1(activity_type),
        sid,
        meta=submission_audit_meta(sub, activity_type=activity_type),
    )
    db.session.commit()
    return jsonify({"ok": True, "publicId": _public_id(activity_type, sub.id)})


@phase1_cadrage_bp.post("/<activity_type>/<submission_id>/restore")
@jwt_required()
@role_required()
def restore_submission(activity_type, submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if activity_type not in ACTIVITY_TYPES:
        return jsonify({"error": "Type d'activité inconnu"}), 404
    try:
        sid = _parse_submission_id(activity_type, submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    Model = ACTIVITY_MODEL[activity_type]
    sub = submission_for_actor(user, Model, sid)
    if not sub:
        return jsonify({"error": "Introuvable"}), 404
    if not can_restore_submission(user, sub):
        return forbidden()
    if sub.deleted_at is None:
        return jsonify({"error": "Déjà active"}), 409
    sub.deleted_at = None
    payload = sub.payload or {}
    _append_history(payload, "restored", user, "Saisie restaurée.")
    sub.payload = deepcopy(payload)
    flag_modified(sub, "payload")
    sub.updated_at = _now()
    audit_submission(
        user.id,
        "restore",
        entity_type_phase1(activity_type),
        sid,
        meta=submission_audit_meta(sub, activity_type=activity_type),
    )
    db.session.commit()
    sub = _fetch_submission_with_politique(Model, sid)
    return jsonify(_serialize_detail(activity_type, sub))


# Explicit preflight handler: some auth decorators can block automatic OPTIONS.
@phase1_cadrage_bp.route("/<activity_type>/<submission_id>/restore", methods=["OPTIONS"])
def restore_submission_options(activity_type, submission_id):
    return "", 204
