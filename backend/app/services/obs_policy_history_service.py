"""Historique des actions d'un indicateur (audit_logs obs_policy)."""

from __future__ import annotations

from app.models import AuditLog, User

ACTION_LABELS_FR = {
    "create": "Création",
    "update": "Modification",
    "submitted": "Soumission pour validation",
    "accepted": "Acceptation",
    "rejected": "Rejet",
    "published": "Publication sur le portail public",
    "unpublished": "Retrait du portail public",
    "delete": "Suppression",
}

CONTENT_FIELD_LABELS = {
    "policy_context_plain": "Contexte de la politique",
    "strategic_horizon": "Horizon stratégique",
    "display_profile": "Profil d'affichage",
    "ministry_ids": "Ministères",
    "ministry_id": "Ministère",
    "sort_order_domain": "Ordre domaine",
    "sort_order_ministry": "Ordre ministère",
    "indicator_profile": "Profil indicateur",
    "national_kpis": "KPI nationaux",
    "regional_kpis": "KPI régionaux",
    "kpis": "KPI",
    "strategies": "Stratégies / analyses",
    "analysis_tiles": "Tuiles d'analyse",
    "rich_texts": "Textes enrichis",
    "national_indicators": "Indicateurs nationaux",
    "charts": "Graphiques",
    "regional": "Espace régional",
    "documents": "Documents",
}


def content_changed_fields(data: dict | None) -> list[str]:
    """Clés de contenu présentes dans le payload PUT (attributs touchés)."""
    if not isinstance(data, dict):
        return []
    skip = {"slug", "title", "politique_publique_id", "submit_for_review", "submit_now"}
    return [k for k in data.keys() if k not in skip]


def content_field_labels(keys: list[str] | None) -> list[str]:
    return [CONTENT_FIELD_LABELS.get(k, k) for k in (keys or [])]


def _normalize_action(action: str, meta: dict) -> str:
    if action != "update":
        return action
    sub = (meta.get("action") or "").strip()
    if sub == "decision":
        status = (meta.get("status") or "").strip()
        if status in ("validated", "accepted"):
            return "accepted"
        if status == "rejected":
            return "rejected"
        return action
    if sub == "submit":
        return "submitted"
    if sub == "publish":
        return "published"
    if sub == "unpublish":
        return "unpublished"
    if sub == "content":
        return "update"
    return action


def serialize_policy_history_entry(log: AuditLog) -> dict:
    meta = log.meta if isinstance(log.meta, dict) else {}
    action = _normalize_action(log.action, meta)
    actor = log.user
    if actor is None and log.user_id:
        actor = User.query.get(log.user_id)
    actor_name = None
    if actor:
        actor_name = (actor.full_name or actor.username or "").strip() or None

    changed_keys = meta.get("changed_fields") or meta.get("fields") or []
    if not isinstance(changed_keys, list):
        changed_keys = []
    changed_labels = meta.get("changed_field_labels") or content_field_labels(changed_keys)

    rejection = meta.get("rejection_reason")
    if rejection is not None:
        rejection = str(rejection).strip() or None

    details_parts: list[str] = []
    if action == "create":
        details_parts.append("Indicateur créé")
        if changed_labels:
            details_parts.append("Attributs : " + ", ".join(changed_labels))
    elif action == "update":
        if changed_labels:
            details_parts.append("Attributs modifiés : " + ", ".join(changed_labels))
        else:
            details_parts.append("Contenu modifié")
    elif action == "submitted":
        details_parts.append("Soumis au validateur")
    elif action == "accepted":
        details_parts.append("Accepté — en attente de publication")
    elif action == "rejected":
        details_parts.append("Rejeté")
        if rejection:
            details_parts.append(f"Motif : {rejection}")
    elif action == "published":
        details_parts.append("Publié sur le portail public")
    elif action == "unpublished":
        details_parts.append("Retiré du portail public")
    elif action == "delete":
        details_parts.append("Supprimé")

    return {
        "id": log.id,
        "action": action,
        "action_label": ACTION_LABELS_FR.get(action, action),
        "at": log.timestamp.isoformat() if log.timestamp else None,
        "actor_user_id": log.user_id,
        "actor_full_name": actor_name,
        "actor_username": actor.username if actor else None,
        "rejection_reason": rejection,
        "changed_fields": changed_keys,
        "changed_field_labels": changed_labels,
        "workflow_status": meta.get("workflow_status") or meta.get("status"),
        "details": " — ".join(details_parts) if details_parts else ACTION_LABELS_FR.get(action, action),
    }


def list_policy_history(policy_id: int, *, limit: int = 100) -> list[dict]:
    rows = (
        AuditLog.query.filter_by(entity_type="obs_policy", entity_id=str(policy_id))
        .order_by(AuditLog.timestamp.desc(), AuditLog.id.desc())
        .limit(max(1, min(int(limit or 100), 500)))
        .all()
    )
    return [serialize_policy_history_entry(row) for row in rows]
