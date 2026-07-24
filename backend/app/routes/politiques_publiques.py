"""Politiques publiques — liste, ensure, contexte cadrage agrégé."""

from __future__ import annotations

import hashlib
import json
import re
from datetime import datetime, timezone
from uuid import uuid4

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from marshmallow import Schema, fields

from app.extensions import db
from app.models import (
    ChecklistAdoptionSubmission,
    EvaluationNoteSubmission,
    FormalisationSubmission,
    InterdependanceSubmission,
    PartiePrenanteSubmission,
    PolitiquePublique,
    ProblematiqueSubmission,
    RisqueSubmission,
    User,
    ValidationCadrageSubmission,
)
from app.security.decorators import current_user, reject_if_actor_blocked, role_required
from app.security.rbac import (
    apply_politique_list_scope,
    assert_politique_link_allowed,
    can_create_politique,
    can_restore_politique,
    can_view_archive_list,
    can_write_politique,
    forbidden,
    politique_for_actor,
)
from app.services.audit_service import audit_politique

politiques_bp = Blueprint(
    "politiques_publiques",
    __name__,
    url_prefix="/api/phase1/politiques-publiques",
)

INTITULE_AUTRE = "__autre__"

_INTITULE_DUPLICATE_MSG = (
    "Une politique publique active de votre département porte déjà cet intitulé. "
    "Utilisez un intitulé différent, ou le même intitulé est autorisé uniquement pour un autre département."
)


def _intitule_duplicate_field_errors() -> dict[str, str]:
    return {
        "intituleAutre": _INTITULE_DUPLICATE_MSG,
        "intitulePolitique": _INTITULE_DUPLICATE_MSG,
    }


def _policy_meta_intitule_duplicate_response(
    department_id: int,
    resolved_title: str,
    exclude_politique_id: int | None = None,
):
    if not _department_has_duplicate_intitule(
        department_id, resolved_title, exclude_politique_id
    ):
        return None
    return (
        jsonify(
            {
                "error": _INTITULE_DUPLICATE_MSG,
                "code": "politique_intitule_duplicate",
                "fieldErrors": {"policyMeta": _intitule_duplicate_field_errors()},
            }
        ),
        422,
    )


def _now():
    return datetime.now(timezone.utc)


def _public_policy_meta(pm: dict) -> dict:
    """Retire les clés internes (préfixe _) avant exposition au client."""
    if not isinstance(pm, dict):
        return {}
    return {k: v for k, v in pm.items() if not str(k).startswith("_")}


def _resolved_intitule(pm: dict) -> str:
    if not pm:
        return ""
    if pm.get("intituleSelection") == INTITULE_AUTRE:
        return str(pm.get("intituleAutre") or pm.get("intitulePolitique") or "").strip()
    return str(pm.get("intituleSelection") or pm.get("intitulePolitique") or "").strip()


def _normalize_intitule_for_compare(title: str) -> str:
    s = (title or "").strip()
    if not s:
        return ""
    return re.sub(r"\s+", " ", s.casefold())


def _department_has_duplicate_intitule(
    department_id: int,
    resolved_title: str,
    exclude_politique_id: int | None,
) -> bool:
    norm = _normalize_intitule_for_compare(resolved_title)
    if not norm:
        return False
    q = PolitiquePublique.query.filter_by(
        department_id=department_id,
        deleted_at=None,
    )
    if exclude_politique_id is not None:
        q = q.filter(PolitiquePublique.id != exclude_politique_id)
    for p in q.all():
        pm_raw = p.policy_meta if isinstance(p.policy_meta, dict) else {}
        other = _normalize_intitule_for_compare(_resolved_intitule(pm_raw))
        if other == norm:
            return True
    return False


def canonical_from_policy_meta(pm: dict) -> tuple[str, str]:
    """(canonical_key, source) avec source referentiel|custom."""
    pm = pm or {}
    sel = pm.get("intituleSelection") or ""
    if sel == INTITULE_AUTRE:
        # Département = colonne department_id (créateur) — pas ministerePorteur
        domain_part = str(
            pm.get("domainId") or pm.get("domain_id") or pm.get("domainePolitique") or ""
        )
        parts = "|".join(
            [
                _resolved_intitule(pm).lower(),
                domain_part,
                str(pm.get("horizonTemporelDebut") or ""),
                str(pm.get("horizonTemporelFin") or ""),
            ]
        )
        h = hashlib.sha256(parts.encode("utf-8")).hexdigest()[:28]
        return f"custom:{h}", "custom"
    title = str(sel).strip()
    if not title:
        return "draft:empty", "referentiel"
    norm = re.sub(r"\s+", " ", title.lower())
    return f"ref:{norm[:480]}", "referentiel"


def _serialize_politique_row(p: PolitiquePublique, *, include_history: bool = False) -> dict:
    pm_raw = p.policy_meta
    if not isinstance(pm_raw, dict):
        pm_raw = {}
    pm = _public_policy_meta(pm_raw)
    u = p.created_by
    dom = getattr(p, "domain", None)
    out = {
        "id": p.id,
        "publicId": f"POL-{p.id}",
        "source": p.source,
        "canonicalKey": p.canonical_key,
        "title": _resolved_intitule(pm_raw) or (p.referentiel_title or "—"),
        "policyMeta": pm,
        "author": u.full_name or u.username if u else "—",
        "department": p.department.name if p.department else "—",
        "department_id": p.department_id,
        "department_abbr": p.department.abbr if p.department else None,
        "domain_id": p.domain_id,
        "domain_label": dom.label if dom else (pm.get("domainePolitique") or None),
        "created_at": p.created_at.isoformat() if p.created_at else None,
        "updated_at": p.updated_at.isoformat() if p.updated_at else None,
        "deleted_at": p.deleted_at.isoformat() if p.deleted_at else None,
        "is_archived": p.deleted_at is not None,
    }
    if include_history:
        hist_raw = pm_raw.get("_politiqueHistory")
        out["history"] = list(reversed(hist_raw)) if isinstance(hist_raw, list) else []
    return out


def _resolve_domain_id_for_user(user, raw_domain_id, *, required: bool = False):
    """Valide un domaine pour le rattachement politique (même département uniquement)."""
    from app.models.observatoire import ObsDomain
    from app.security.rbac import apply_obs_domain_list_scope

    if raw_domain_id in (None, "", 0, "0"):
        if required:
            return None, (jsonify({"error": "Le domaine d'action est obligatoire."}), 400)
        return None, None
    try:
        domain_id = int(raw_domain_id)
    except (TypeError, ValueError):
        return None, (jsonify({"error": "Domaine invalide."}), 400)
    domain = apply_obs_domain_list_scope(
        ObsDomain.query.filter_by(id=domain_id), user
    ).first()
    if not domain:
        return None, (
            jsonify(
                {
                    "error": "Domaine introuvable ou hors de votre département.",
                }
            ),
            400,
        )
    return domain_id, None


def _stamp_domain_on_meta(pm: dict, domain_id: int | None) -> dict:
    """Aligne policy_meta avec le domaine ObsDomain (libellé + domainId)."""
    from app.models.observatoire import ObsDomain

    pm = dict(pm or {})
    if domain_id:
        dom = ObsDomain.query.get(domain_id)
        if dom:
            pm["domainePolitique"] = dom.label
            pm["domaineAutreTexte"] = ""
            pm["domainId"] = domain_id
    else:
        pm.pop("domainId", None)
    return pm


def _apply_domain_to_politique(pol: PolitiquePublique, domain_id: int | None, pm: dict) -> dict:
    pol.domain_id = domain_id
    return _stamp_domain_on_meta(pm, domain_id)


def ensure_politique_domain_id(pol: PolitiquePublique) -> int | None:
    """
    Rattache pol.domain_id s'il manque, à partir de policy_meta (domainId ou libellé).
    Cherche / crée un ObsDomain dans le même département que la politique.
    """
    from app.models.observatoire import ObsDomain
    from app.services.observatoire_service import slugify

    if pol.domain_id:
        if ObsDomain.query.get(pol.domain_id):
            return pol.domain_id
        pol.domain_id = None

    pm = pol.policy_meta if isinstance(pol.policy_meta, dict) else {}
    raw = pm.get("domainId") or pm.get("domain_id")
    if raw not in (None, "", 0, "0"):
        try:
            did = int(raw)
        except (TypeError, ValueError):
            did = None
        if did:
            dom = ObsDomain.query.get(did)
            if dom and (
                not pol.department_id or dom.department_id == pol.department_id
            ):
                pol.policy_meta = _stamp_domain_on_meta(pm, did)
                pol.domain_id = did
                return did

    label = str(pm.get("domainePolitique") or "").strip()
    if not label or not pol.department_id:
        return None

    dom = (
        ObsDomain.query.filter(
            ObsDomain.department_id == pol.department_id,
            db.func.lower(ObsDomain.label) == label.lower(),
        ).first()
    )
    if not dom:
        base = (slugify(label) or "domaine")[:50]
        slug = base
        n = 2
        while ObsDomain.query.filter_by(slug=slug).first():
            slug = f"{base}-{n}"[:64]
            n += 1
        dom = ObsDomain(
            slug=slug,
            label=label,
            icon_key="folder",
            department_id=pol.department_id,
        )
        db.session.add(dom)
        db.session.flush()

    pol.policy_meta = _stamp_domain_on_meta(pm, dom.id)
    pol.domain_id = dom.id
    return dom.id


def _serialize_politique_detail(p: PolitiquePublique) -> dict:
    base = _serialize_politique_row(p, include_history=True)
    u = p.created_by
    base["created_by"] = {
        "full_name": u.full_name if u else None,
        "username": u.username if u else None,
    }
    return base


class PolitiquePatchSchema(Schema):
    policyMeta = fields.Dict(keys=fields.Str(), values=fields.Raw(), required=True)
    domainId = fields.Raw(required=False, allow_none=True)
    domain_id = fields.Raw(required=False, allow_none=True)


def _politique_for_user(user, politique_id: int, *, include_deleted: bool = False):
    return politique_for_actor(user, politique_id, include_deleted=include_deleted)


_PHASE1_SUBMISSION_MODELS = (
    InterdependanceSubmission,
    PartiePrenanteSubmission,
    RisqueSubmission,
    ValidationCadrageSubmission,
    ProblematiqueSubmission,
)

_PHASE1_LINK_LABELS: list[tuple[type, str]] = [
    (ProblematiqueSubmission, "Problématiques et objectifs"),
    (InterdependanceSubmission, "Interdépendances"),
    (RisqueSubmission, "Risques"),
    (PartiePrenanteSubmission, "Parties prenantes"),
    (ValidationCadrageSubmission, "Validation du cadrage"),
]

# Clés dont les écarts sont regroupés dans une seule ligne « Intitulé » (voir _diff_policy_meta_for_history).
_POLICY_META_INTITULE_KEYS = frozenset({"intituleSelection", "intitulePolitique", "intituleAutre"})

POLICY_META_FIELD_LABELS = {
    "intituleSelection": "Intitulé (référentiel)",
    "intitulePolitique": "Intitulé (texte)",
    "intituleAutre": "Intitulé (autre)",
    "ministerePorteur": "Ministère porteur",
    "domainePolitique": "Domaine politique",
    "domaineAutreTexte": "Domaine (autre)",
    "horizonTemporel": "Horizon temporel (ancien)",
    "horizonTemporelDebut": "Horizon — début",
    "horizonTemporelFin": "Horizon — fin",
}


def _politique_history_value_str(v, *, max_len: int = 900) -> str:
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


def _diff_policy_meta_for_history(old_public: dict, new_public: dict, limit: int = 40) -> list[dict]:
    old_public = old_public if isinstance(old_public, dict) else {}
    new_public = new_public if isinstance(new_public, dict) else {}
    keys = sorted(set(old_public.keys()) | set(new_public.keys()))
    changes: list[dict] = []
    old_res = _resolved_intitule(old_public)
    new_res = _resolved_intitule(new_public)
    if old_res != new_res:
        changes.append(
            {
                "field": "Intitulé",
                "before": _politique_history_value_str(old_res),
                "after": _politique_history_value_str(new_res),
            }
        )
    for k in keys:
        if str(k).startswith("_"):
            continue
        if k in _POLICY_META_INTITULE_KEYS:
            continue
        before = old_public.get(k)
        after = new_public.get(k)
        if before != after:
            label = POLICY_META_FIELD_LABELS.get(k, k)
            changes.append(
                {
                    "field": label,
                    "before": _politique_history_value_str(before),
                    "after": _politique_history_value_str(after),
                }
            )
            if len(changes) >= limit:
                break
    return changes


def _politique_append_history_entry(
    pm: dict,
    user: User,
    *,
    action: str,
    summary: str,
    changes: list[dict] | None = None,
) -> None:
    hist = pm.get("_politiqueHistory")
    if not isinstance(hist, list):
        hist = []
    dept_name = user.department.name if getattr(user, "department", None) else "—"
    entry = {
        "id": f"H-{uuid4().hex[:10]}",
        "action": action,
        "actor": user.full_name or user.username,
        "actorDept": dept_name,
        "timestamp": _now().strftime("%d/%m/%Y, %H:%M:%S"),
        "summary": summary,
    }
    if changes:
        entry["changes"] = changes
    hist.append(entry)
    pm["_politiqueHistory"] = hist[-120:]


def _phase1_linked_kind_labels_including_deleted(user, politique_id: int) -> list[str]:
    """
    Libellés des types de saisies Phase 1 du département liées à cette politique,
    y compris les soumissions supprimées logiquement (soft delete).
    """
    out: list[str] = []
    for Model, label in _PHASE1_LINK_LABELS:
        exists = (
            Model.query.filter(
                Model.politique_publique_id == politique_id,
                Model.department_id == user.department_id,
            ).first()
        )
        if exists:
            out.append(label)
    return out


def _user_dept_has_active_phase1_ref(user, politique_id: int) -> bool:
    """True si une saisie Phase 1 active du département de l'utilisateur référence cette politique."""
    for Model in _PHASE1_SUBMISSION_MODELS:
        exists = (
            Model.query.filter(
                Model.politique_publique_id == politique_id,
                Model.department_id == user.department_id,
                Model.deleted_at.is_(None),
            ).first()
        )
        if exists:
            return True
    return False


def _soft_archive_politique(p: PolitiquePublique) -> None:
    """Archive logique : libère la contrainte (department_id, canonical_key) pour allow un nouvel ensure."""
    if p.deleted_at is not None:
        return
    pm = dict(p.policy_meta or {})
    pm["_canonicalKeyBeforeArchive"] = p.canonical_key
    digest = hashlib.sha256(p.canonical_key.encode("utf-8")).hexdigest()[:24]
    p.canonical_key = f"arch:{p.id}:{digest}"[:512]
    p.policy_meta = pm
    p.deleted_at = _now()


def _restore_politique(p: PolitiquePublique) -> tuple[bool, str | None]:
    """
    Restaure une politique archivée.
    Retourne (ok, erreur).
    """
    if p.deleted_at is None:
        return False, "already_active"
    pm = dict(p.policy_meta or {})
    backup = pm.pop("_canonicalKeyBeforeArchive", None)
    if backup:
        other = (
            PolitiquePublique.query.filter(
                PolitiquePublique.department_id == p.department_id,
                PolitiquePublique.canonical_key == backup,
                PolitiquePublique.deleted_at.is_(None),
                PolitiquePublique.id != p.id,
            )
            .first()
        )
        if other:
            return False, "canonical_conflict"
        p.canonical_key = backup[:512]
    p.policy_meta = pm
    p.deleted_at = None
    p.updated_at = _now()
    return True, None


def _latest_sub(model, politique_id: int):
    return (
        model.query.filter(
            model.politique_publique_id == politique_id,
            model.deleted_at.is_(None),
        )
        .order_by(model.updated_at.desc())
        .first()
    )


def _note_has_objectifs(note: dict) -> bool:
    if not note:
        return False
    keys = [
        "enonceProbleme",
        "objectifPrincipalPolitique",
        "objectifsSpecifiques",
        "resultatsAttendus",
    ]
    return any(str(note.get(k) or "").strip() for k in keys)


@politiques_bp.get("")
@jwt_required()
@role_required()
def list_politiques():
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    archived = request.args.get("archived", "0").lower() in ("1", "true", "yes")
    if archived and not can_view_archive_list(user):
        return forbidden("Les créateurs ne peuvent pas consulter les archives.")
    q = PolitiquePublique.query
    q = apply_politique_list_scope(q, user)
    if archived:
        q = q.filter(PolitiquePublique.deleted_at.isnot(None))
    else:
        q = q.filter(PolitiquePublique.deleted_at.is_(None))
    rows = q.order_by(PolitiquePublique.updated_at.desc()).all()
    return jsonify({"items": [_serialize_politique_row(p) for p in rows]})


@politiques_bp.get("/<int:politique_id>")
@jwt_required()
@role_required()
def get_politique(politique_id: int):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    archived_ok = request.args.get("archived_ok", "0").lower() in ("1", "true", "yes")
    pol = politique_for_actor(user, politique_id, include_deleted=True)
    if not pol:
        linked = _user_dept_has_active_phase1_ref(user, politique_id)
        if not linked:
            return jsonify({"error": "Politique introuvable"}), 404
        pol = PolitiquePublique.query.filter_by(id=politique_id).first()
        if not pol:
            return jsonify({"error": "Politique introuvable"}), 404
    if pol.deleted_at is not None and not archived_ok:
        return jsonify({"error": "Politique archivée"}), 404
    if pol.deleted_at is not None and not can_view_archive_list(user):
        return jsonify({"error": "Politique introuvable"}), 404
    return jsonify(_serialize_politique_detail(pol))


@politiques_bp.get("/<int:politique_id>/archive-eligibility")
@jwt_required()
@role_required()
def politique_archive_eligibility(politique_id: int):
    """Indique si l’archivage (soft delete) est autorisé (aucune saisie Phase 1 liée, y compris supprimée logiquement)."""
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    pol = _politique_for_user(user, politique_id, include_deleted=False)
    if not pol:
        return jsonify({"error": "Politique introuvable ou archivée"}), 404
    kinds = _phase1_linked_kind_labels_including_deleted(user, politique_id)
    return jsonify({"canArchive": len(kinds) == 0, "assignmentKinds": kinds})


@politiques_bp.patch("/<int:politique_id>")
@jwt_required()
@role_required()
def patch_politique(politique_id: int):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    pol = _politique_for_user(user, politique_id, include_deleted=False)
    if not pol:
        return jsonify({"error": "Politique introuvable ou archivée"}), 404
    if not can_write_politique(user, pol):
        return forbidden()
    schema = PolitiquePatchSchema()
    try:
        body = schema.load(request.get_json(force=True, silent=True) or {})
    except Exception as err:
        return jsonify({"error": "Validation failed", "details": str(err)}), 400
    pm_in = body["policyMeta"]
    if not isinstance(pm_in, dict):
        return jsonify({"error": "policyMeta invalide"}), 400
    incoming_clean = {k: v for k, v in pm_in.items() if not str(k).startswith("_")}
    old_pm_raw = dict(pol.policy_meta or {})
    old_public = {k: v for k, v in old_pm_raw.items() if not str(k).startswith("_")}
    reserved = {
        k: v
        for k, v in old_pm_raw.items()
        if str(k).startswith("_")
    }
    changes = _diff_policy_meta_for_history(old_public, incoming_clean)
    merged_pm = {**incoming_clean, **reserved}
    raw_domain = body.get("domainId", body.get("domain_id"))
    if raw_domain is None:
        raw_domain = incoming_clean.get("domainId") or incoming_clean.get("domain_id")
    domain_id, domain_err = _resolve_domain_id_for_user(user, raw_domain, required=True)
    if domain_err:
        return domain_err
    merged_pm = _apply_domain_to_politique(pol, domain_id, merged_pm)
    # Département = colonne department_id — pas de ministère porteur sur la fiche
    merged_pm.pop("ministerePorteur", None)
    key, source = canonical_from_policy_meta(merged_pm)
    title = _resolved_intitule(merged_pm)
    conflict = (
        PolitiquePublique.query.filter(
            PolitiquePublique.department_id == user.department_id,
            PolitiquePublique.canonical_key == key,
            PolitiquePublique.deleted_at.is_(None),
            PolitiquePublique.id != pol.id,
        )
        .first()
    )
    if conflict:
        return jsonify(
            {
                "error": (
                    "Une autre politique publique active correspond déjà à ces informations "
                    "de rattachement."
                ),
            }
        ), 409
    dup = _policy_meta_intitule_duplicate_response(user.department_id, title, pol.id)
    if dup:
        return dup
    if changes:
        _politique_append_history_entry(
            merged_pm,
            user,
            action="updated",
            summary=f"Mise à jour ({len(changes)} champ(s)).",
            changes=changes,
        )
    pol.policy_meta = merged_pm
    pol.canonical_key = key
    pol.source = source
    pol.referentiel_title = title if source == "referentiel" else None
    pol.updated_at = _now()
    audit_politique(user.id, "update", pol.id, meta={"title": title})
    db.session.commit()
    return jsonify(_serialize_politique_detail(pol)), 200


@politiques_bp.delete("/<int:politique_id>")
@jwt_required()
@role_required()
def delete_politique(politique_id: int):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    pol = _politique_for_user(user, politique_id, include_deleted=False)
    if not pol:
        return jsonify({"error": "Politique introuvable"}), 404
    if not can_write_politique(user, pol):
        return forbidden()
    kinds = _phase1_linked_kind_labels_including_deleted(user, politique_id)
    if kinds:
        joined = " », « ".join(kinds)
        return (
            jsonify(
                {
                    "error": (
                        "Suppression impossible : cette politique est déjà rattachée à des saisies Phase 1 "
                        f"du département (« {joined} »), y compris lorsque ces saisies sont uniquement supprimées "
                        "logiquement (corbeille)."
                    ),
                    "assignmentKinds": kinds,
                }
            ),
            409,
        )
    pm_del = dict(pol.policy_meta or {})
    _politique_append_history_entry(
        pm_del,
        user,
        action="deleted",
        summary="Fiche retirée de la liste active (suppression logique).",
    )
    pol.policy_meta = pm_del
    _soft_archive_politique(pol)
    audit_politique(user.id, "archive", pol.id, meta={"title": _resolved_intitule(pm_del)})
    db.session.commit()
    return jsonify(_serialize_politique_detail(pol)), 200


@politiques_bp.post("/<int:politique_id>/restore")
@jwt_required()
@role_required()
def restore_politique(politique_id: int):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    pol = politique_for_actor(user, politique_id, include_deleted=True)
    if not pol or pol.deleted_at is None:
        return jsonify({"error": "Politique archivée introuvable"}), 404
    if not can_restore_politique(user, pol):
        return forbidden()
    ok, err = _restore_politique(pol)
    if not ok:
        if err == "canonical_conflict":
            return jsonify(
                {"error": "Impossible de restaurer : une politique active occupe déjà cette référence"}
            ), 409
        return jsonify({"error": "Action impossible"}), 400
    pm_rs = dict(pol.policy_meta or {})
    _politique_append_history_entry(
        pm_rs,
        user,
        action="restored",
        summary="Fiche réactivée dans la liste des politiques actives.",
    )
    pol.policy_meta = pm_rs
    audit_politique(user.id, "restore", pol.id, meta={"title": _resolved_intitule(pm_rs)})
    db.session.commit()
    return jsonify(_serialize_politique_detail(pol)), 200


@politiques_bp.post("/validate-policy-meta")
@jwt_required()
@role_required()
def validate_policy_meta():
    """Valide policyMeta (unicité intitulé / département) sans créer de fiche."""
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    body = request.get_json(force=True, silent=True) or {}
    pm = body.get("policyMeta")
    if not isinstance(pm, dict):
        return jsonify({"error": "policyMeta requis"}), 400
    incoming_clean = {k: v for k, v in pm.items() if not str(k).startswith("_")}
    title = _resolved_intitule(incoming_clean)
    if not (title or "").strip():
        return jsonify({"error": "L'intitulé est obligatoire."}), 400
    exclude_raw = body.get("excludePolitiqueId")
    exclude_id = None
    if exclude_raw is not None and exclude_raw != "":
        try:
            exclude_id = int(exclude_raw)
        except (TypeError, ValueError):
            exclude_id = None
    dup = _policy_meta_intitule_duplicate_response(
        user.department_id, title, exclude_id
    )
    if dup:
        return dup
    return jsonify({"ok": True})


@politiques_bp.post("/ensure")
@jwt_required()
@role_required()
def ensure_politique():
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if not can_create_politique(user):
        return forbidden()
    body = request.get_json(force=True, silent=True) or {}
    pm = body.get("policyMeta")
    if not isinstance(pm, dict):
        return jsonify({"error": "policyMeta requis"}), 400
    incoming_clean = {k: v for k, v in pm.items() if not str(k).startswith("_")}
    raw_domain = body.get("domainId", body.get("domain_id"))
    if raw_domain is None:
        raw_domain = incoming_clean.get("domainId") or incoming_clean.get("domain_id")
    domain_id, domain_err = _resolve_domain_id_for_user(user, raw_domain, required=True)
    if domain_err:
        return domain_err
    incoming_clean = _stamp_domain_on_meta(incoming_clean, domain_id)
    # Département = colonne department_id (créateur) — ne pas stocker dans ministerePorteur
    incoming_clean.pop("ministerePorteur", None)
    key, source = canonical_from_policy_meta(incoming_clean)
    title = _resolved_intitule(incoming_clean)
    existing = PolitiquePublique.query.filter_by(
        department_id=user.department_id,
        canonical_key=key,
        deleted_at=None,
    ).first()
    if existing:
        if not can_write_politique(user, existing):
            return forbidden()
        dup = _policy_meta_intitule_duplicate_response(
            user.department_id, title, existing.id
        )
        if dup:
            return dup
        old_pm_raw = dict(existing.policy_meta or {})
        old_public = {k: v for k, v in old_pm_raw.items() if not str(k).startswith("_")}
        reserved = {
            k: v
            for k, v in old_pm_raw.items()
            if str(k).startswith("_")
        }
        changes = _diff_policy_meta_for_history(old_public, incoming_clean)
        merged_pm = {**incoming_clean, **reserved}
        if changes:
            _politique_append_history_entry(
                merged_pm,
                user,
                action="updated",
                summary=f"Mise à jour via « assurer la fiche » ({len(changes)} champ(s)).",
                changes=changes,
            )
        existing.policy_meta = merged_pm
        existing.domain_id = domain_id
        existing.updated_at = _now()
        if source == "referentiel":
            existing.referentiel_title = title or existing.referentiel_title
        if changes:
            audit_politique(
                user.id,
                "update",
                existing.id,
                meta={"title": title, "via": "ensure"},
            )
        db.session.commit()
        return jsonify(_serialize_politique_row(existing)), 200

    if not (title or "").strip():
        return jsonify(
            {"error": "L'intitulé est obligatoire pour créer une politique publique."}
        ), 400
    dup = _policy_meta_intitule_duplicate_response(user.department_id, title, None)
    if dup:
        return dup

    pm_initial = dict(incoming_clean)
    _politique_append_history_entry(
        pm_initial,
        user,
        action="created",
        summary="Création de la fiche politique publique.",
    )
    p = PolitiquePublique(
        department_id=user.department_id,
        domain_id=domain_id,
        created_by_user_id=user.id,
        source=source,
        canonical_key=key,
        referentiel_title=title if source == "referentiel" else None,
        policy_meta=pm_initial,
        deleted_at=None,
    )
    db.session.add(p)
    db.session.flush()
    audit_politique(user.id, "create", p.id, meta={"title": title})
    db.session.commit()
    return jsonify(_serialize_politique_row(p)), 201


@politiques_bp.get("/<int:politique_id>/cadrage-context")
@jwt_required()
@role_required()
def cadrage_context(politique_id: int):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    pol = politique_for_actor(user, politique_id, include_deleted=False)
    if not pol:
        return jsonify({"error": "Politique introuvable"}), 404

    prob = _latest_sub(ProblematiqueSubmission, politique_id)
    vcd = _latest_sub(ValidationCadrageSubmission, politique_id)
    inter = _latest_sub(InterdependanceSubmission, politique_id)
    pp = _latest_sub(PartiePrenanteSubmission, politique_id)
    rsk = _latest_sub(RisqueSubmission, politique_id)
    evn = _latest_sub(EvaluationNoteSubmission, politique_id)
    frm = _latest_sub(FormalisationSubmission, politique_id)
    chk = _latest_sub(ChecklistAdoptionSubmission, politique_id)

    def ser(sub, activity):
        if not sub:
            return None
        return {
            "activity": activity,
            "id": sub.id,
            "publicId": f"{activity}-{sub.id}",
            "payload": sub.payload or {},
            "updated_at": sub.updated_at.isoformat() if sub.updated_at else None,
        }

    note = {}
    if vcd and isinstance(vcd.payload, dict):
        notes = vcd.payload.get("notesCadrage")
        if isinstance(notes, list) and notes:
            note = notes[0] if isinstance(notes[0], dict) else {}
        elif isinstance(vcd.payload.get("noteCadrage"), dict):
            note = vcd.payload["noteCadrage"]

    flags = {
        "problematiquesComplete": bool(
            prob
            and isinstance((prob.payload or {}).get("contenu"), dict)
            and any(
                str(v).strip()
                for v in ((prob.payload or {}).get("contenu") or {}).values()
            )
        ),
        "validationCadrageComplete": bool(vcd and _note_has_objectifs(note)),
        "interdependancesComplete": bool(
            inter
            and isinstance((inter.payload or {}).get("entries"), list)
            and len((inter.payload or {}).get("entries") or []) > 0
        ),
        "partiesPrenantesComplete": bool(
            pp
            and isinstance((pp.payload or {}).get("parties"), list)
            and len((pp.payload or {}).get("parties") or []) > 0
        ),
        "risquesComplete": bool(
            rsk
            and isinstance((rsk.payload or {}).get("risques"), list)
            and len((rsk.payload or {}).get("risques") or []) > 0
        ),
        "evaluationNoteComplete": bool(
            evn
            and isinstance((evn.payload or {}).get("contenu"), dict)
            and any(str(v).strip() for v in ((evn.payload or {}).get("contenu") or {}).values())
        ),
        "formalisationExAnteComplete": bool(
            frm
            and isinstance((frm.payload or {}).get("contenu"), dict)
            and any(str(v).strip() for v in ((frm.payload or {}).get("contenu") or {}).values())
        ),
        "checklistAdoptionComplete": bool(
            chk
            and isinstance((chk.payload or {}).get("contenu"), dict)
            and any(str(v).strip() for v in ((chk.payload or {}).get("contenu") or {}).values())
        ),
    }

    if vcd and isinstance(vcd.payload, dict):
        merged_validation_payload = dict(vcd.payload)
    else:
        merged_validation_payload = {
            "policyMeta": _public_policy_meta(dict(pol.policy_meta or {})),
            "noteCadrage": note,
            "notesCadrage": [note] if note else [],
            "interdependancesMatrice": None,
            "partiesPrenantesMatrice": None,
            "risquesMatrice": None,
        }

    if inter and isinstance(inter.payload, dict):
        merged_validation_payload["interdependancesMatrice"] = {
            "entries": inter.payload.get("entries") or [],
        }
    if pp and isinstance(pp.payload, dict):
        merged_validation_payload["partiesPrenantesMatrice"] = {
            "parties": pp.payload.get("parties") or [],
        }
    if rsk and isinstance(rsk.payload, dict):
        merged_validation_payload["risquesMatrice"] = {
            "risques": rsk.payload.get("risques") or [],
        }

    if prob and isinstance(prob.payload, dict) and isinstance(
        prob.payload.get("contenu"), dict
    ):
        contenu = prob.payload["contenu"]
        note_merged = {**note}
        for k, v in contenu.items():
            if k not in note_merged or not str(note_merged.get(k) or "").strip():
                note_merged[k] = v
        merged_validation_payload["noteCadrage"] = note_merged
        merged_validation_payload["notesCadrage"] = [note_merged]

    merged_validation_payload["policyMeta"] = _public_policy_meta(dict(pol.policy_meta or {}))

    return jsonify(
        {
            "politique": _serialize_politique_row(pol),
            "flags": flags,
            "submissions": {
                "problematiques": ser(prob, "problematiques"),
                "validation-cadrage": ser(vcd, "validation-cadrage"),
                "interdependances": ser(inter, "interdependances"),
                "parties-prenantes": ser(pp, "parties-prenantes"),
                "risques": ser(rsk, "risques"),
                "evaluationNote": (
                    {
                        "activity": "evaluation-note",
                        "id": evn.id,
                        "publicId": f"EVN-{evn.id}",
                        "payload": evn.payload or {},
                        "updated_at": evn.updated_at.isoformat() if evn.updated_at else None,
                    }
                    if evn
                    else None
                ),
                "formalisationExAnte": (
                    {
                        "activity": "formalisation-ex-ante",
                        "id": frm.id,
                        "publicId": f"FRM-{frm.id}",
                        "payload": frm.payload or {},
                        "updated_at": frm.updated_at.isoformat() if frm.updated_at else None,
                    }
                    if frm
                    else None
                ),
                "checklistAdoption": (
                    {
                        "activity": "checklist-adoption",
                        "id": chk.id,
                        "publicId": f"CHK-{chk.id}",
                        "payload": chk.payload or {},
                        "updated_at": chk.updated_at.isoformat() if chk.updated_at else None,
                    }
                    if chk
                    else None
                ),
            },
            "validationPayload": merged_validation_payload,
        }
    )


@politiques_bp.route("/ensure", methods=["OPTIONS"])
def ensure_options():
    return "", 204
