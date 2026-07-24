"""Workflow indicateur politique publique — soumission, décision, publication."""

from __future__ import annotations

from datetime import datetime, timezone

from flask import jsonify

from app.models import PolitiquePublique, User
from app.models.observatoire import (
    OBS_INDICATOR_STATUS_DRAFT,
    OBS_INDICATOR_STATUS_IN_REVIEW,
    OBS_INDICATOR_STATUS_PUBLISHED,
    OBS_INDICATOR_STATUS_REJECTED,
    OBS_INDICATOR_STATUS_VALIDATED,
    ObsPolicy,
)
from app.security.rbac import (
    assert_politique_link_allowed,
    can_create_obs_indicator,
    can_decide_obs_indicator,
    can_delete_obs_indicator,
    can_publish_obs_indicator,
    can_write_obs_indicator,
    forbidden,
    is_admin,
    is_creator,
)
from app.services.notification_service import (
    entity_type_obs_indicateur,
    notify_admins_indicator_ready_to_publish,
    notify_creator_indicator_decision,
    notify_validators_pending_review,
    resolve_pending_notifications,
    resolve_pending_notifications_for_recipient,
)


def _utcnow():
    return datetime.now(timezone.utc)


def workflow_meta(p: ObsPolicy) -> dict:
    pol = p.politique_publique
    creator = p.created_by
    domain_label = None
    dept_name = None
    dept_abbr = None
    if pol:
        if pol.domain:
            domain_label = pol.domain.label
        elif isinstance(pol.policy_meta, dict):
            domain_label = pol.policy_meta.get("domainePolitique")
        if pol.department:
            dept_name = pol.department.name
            dept_abbr = pol.department.abbr
    return {
        "workflow_status": p.workflow_status,
        "rejection_reason": p.rejection_reason,
        "politique_publique_id": p.politique_publique_id,
        "politique_publique_title": (
            (pol.referentiel_title or pol.canonical_key) if pol else None
        ),
        "inherited_domain_id": pol.domain_id if pol else None,
        "inherited_domain_label": domain_label,
        "inherited_department_id": pol.department_id if pol else p.department_id,
        "inherited_department_name": dept_name,
        "inherited_department_abbr": dept_abbr,
        "created_by_user_id": p.created_by_user_id,
        "created_by_name": (
            (creator.full_name or creator.username) if creator else None
        ),
        "department_id": p.department_id,
        "published_at": p.published_at.isoformat() if p.published_at else None,
        "published_by_user_id": p.published_by_user_id,
        "is_published": p.workflow_status == OBS_INDICATOR_STATUS_PUBLISHED,
    }


def politique_display_title(pol: PolitiquePublique) -> str:
    """Intitulé affiché de la politique (source du titre d'indicateur)."""
    pm = pol.policy_meta if isinstance(pol.policy_meta, dict) else {}
    if pm.get("intituleSelection") == "__autre__":
        title = str(pm.get("intituleAutre") or pm.get("intitulePolitique") or "").strip()
    else:
        title = str(pm.get("intituleSelection") or pm.get("intitulePolitique") or "").strip()
    if not title:
        title = str(pol.referentiel_title or "").strip()
    if not title:
        title = f"Politique #{pol.id}"
    return title


def sync_indicateur_from_politique(p: ObsPolicy, actor: User) -> tuple | None:
    """Titre / domaine / département viennent uniquement de la politique publique liée."""
    from app.security.rbac import can_read_politique
    from app.services.observatoire_service import slugify

    if not p.politique_publique_id:
        return jsonify({"error": "La politique publique est obligatoire."}), 400
    pol = PolitiquePublique.query.get(p.politique_publique_id)
    if not pol or pol.deleted_at is not None:
        return jsonify({"error": "Politique publique introuvable."}), 404
    if not can_read_politique(actor, pol) and not is_admin(actor):
        return forbidden("Politique publique hors de votre périmètre.")

    from app.routes.politiques_publiques import ensure_politique_domain_id

    if not ensure_politique_domain_id(pol):
        return jsonify(
            {
                "error": "La politique publique doit avoir un domaine d'action. "
                "Complétez-la avant de créer l'indicateur.",
            }
        ), 400
    p.department_id = pol.department_id
    title = politique_display_title(pol)
    p.title = title
    if not (p.slug or "").strip():
        p.slug = slugify(title)
    return None


def sync_obs_domain_affiliations_from_politique(p: ObsPolicy) -> None:
    """Synchronise les liens portail ObsPolicy ← domaine de la politique publique."""
    from app.services.obs_policy_affiliations import sync_policy_affiliations

    pol = p.politique_publique
    if not pol or not pol.domain_id:
        return
    ministry_ids = []
    if p.ministry_id:
        ministry_ids = [p.ministry_id]
    elif p.ministry_links:
        ministry_ids = [lnk.ministry_id for lnk in p.ministry_links if lnk.ministry_id]
    sync_policy_affiliations(
        p,
        domain_ids=[pol.domain_id],
        ministry_ids=ministry_ids or None,
    )


def apply_ownership_on_create(p: ObsPolicy, actor: User, data: dict):
    """Renseigne ownership + statut initial. Retourne une réponse Flask en erreur, sinon None."""
    if not can_create_obs_indicator(actor):
        return forbidden()

    politique_id = data.get("politique_publique_id")
    if politique_id is None or str(politique_id).strip() in ("", "0"):
        return jsonify(
            {"error": "La politique publique est obligatoire."}
        ), 400
    err = assert_politique_link_allowed(actor, int(politique_id))
    if err:
        return err
    taken = ObsPolicy.query.filter(
        ObsPolicy.politique_publique_id == int(politique_id)
    ).first()
    if taken:
        return jsonify(
            {
                "error": "Cette politique publique a déjà un indicateur. "
                "Choisissez une autre politique.",
            }
        ), 400
    p.politique_publique_id = int(politique_id)
    sync_err = sync_indicateur_from_politique(p, actor)
    if sync_err:
        return sync_err

    p.created_by_user_id = actor.id
    p.rejection_reason = None

    publish_now = bool(data.get("publish_now") or data.get("publish"))
    submit_for_review = bool(data.get("submit_for_review") or data.get("submit_now"))
    if is_admin(actor) and publish_now:
        p.workflow_status = OBS_INDICATOR_STATUS_PUBLISHED
        p.published_at = _utcnow()
        p.published_by_user_id = actor.id
    elif is_admin(actor):
        p.workflow_status = OBS_INDICATOR_STATUS_DRAFT
    elif submit_for_review:
        # Créateur : enregistrement depuis l'assistant → directement en validation
        p.workflow_status = OBS_INDICATOR_STATUS_IN_REVIEW
    else:
        p.workflow_status = OBS_INDICATOR_STATUS_DRAFT
    return None


def resolve_ministry_ids_for_actor(actor: User, ministry_ids: list | None) -> list[int]:
    """Créateur/validateur : force le ministère du département ; admin : conserve la sélection."""
    from app.security.rbac import is_admin, resolve_obs_ministry_for_user

    if is_admin(actor):
        return list(ministry_ids or [])
    ministry = resolve_obs_ministry_for_user(actor)
    if ministry:
        return [ministry.id]
    return list(ministry_ids or [])


def submit_indicator_for_review(p: ObsPolicy, actor: User):
    """Créateur (ou admin) : brouillon → en revue + notifie les validateurs."""
    if is_creator(actor) and p.created_by_user_id != actor.id:
        return forbidden()
    if not (is_creator(actor) or is_admin(actor)):
        return forbidden()
    if p.workflow_status != OBS_INDICATOR_STATUS_DRAFT:
        return jsonify({"error": "Seul un brouillon peut être soumis pour validation."}), 400
    p.workflow_status = OBS_INDICATOR_STATUS_IN_REVIEW
    p.rejection_reason = None
    if p.department_id:
        notify_validators_pending_review(
            creator=actor,
            department_id=p.department_id,
            entity_type=entity_type_obs_indicateur(),
            entity_id=p.id,
        )
    return None


def after_create_notify(p: ObsPolicy, actor: User) -> None:
    if p.workflow_status != OBS_INDICATOR_STATUS_IN_REVIEW:
        return
    if not p.department_id:
        return
    notify_validators_pending_review(
        creator=actor,
        department_id=p.department_id,
        entity_type=entity_type_obs_indicateur(),
        entity_id=p.id,
    )


def on_content_saved(p: ObsPolicy, actor: User, data: dict | None = None):
    """Après sauvegarde contenu : lien politique + sync domaine/département + re-soumission."""
    data = data or {}
    if "politique_publique_id" in data:
        raw = data.get("politique_publique_id")
        if raw in (None, "", 0, "0"):
            return jsonify(
                {"error": "La politique publique est obligatoire."}
            ), 400
        err = assert_politique_link_allowed(actor, int(raw))
        if err:
            return err
        new_id = int(raw)
        taken = (
            ObsPolicy.query.filter(
                ObsPolicy.politique_publique_id == new_id,
                ObsPolicy.id != p.id,
            ).first()
        )
        if taken:
            return jsonify(
                {
                    "error": "Cette politique publique a déjà un indicateur. "
                    "Choisissez une autre politique.",
                }
            ), 400
        p.politique_publique_id = new_id

    sync_err = sync_indicateur_from_politique(p, actor)
    if sync_err:
        return sync_err
    try:
        sync_obs_domain_affiliations_from_politique(p)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    if is_creator(actor) and p.workflow_status == OBS_INDICATOR_STATUS_REJECTED:
        p.workflow_status = OBS_INDICATOR_STATUS_IN_REVIEW
        p.rejection_reason = None
        # Retire la notif de rejet du créateur, puis notifie les validateurs
        resolve_pending_notifications_for_recipient(
            entity_type_obs_indicateur(),
            p.id,
            actor.id,
            actor_user_id=actor.id,
        )
        if p.department_id:
            notify_validators_pending_review(
                creator=actor,
                department_id=p.department_id,
                entity_type=entity_type_obs_indicateur(),
                entity_id=p.id,
            )
    return None


def decide_indicator(
    p: ObsPolicy, actor: User, *, status: str, rejection_reason: str | None = None
):
    """Validateur / admin : validated | rejected (uniquement si en revue)."""
    if not can_decide_obs_indicator(actor, p):
        return forbidden()
    if p.workflow_status != OBS_INDICATOR_STATUS_IN_REVIEW:
        return jsonify({"error": "Cet indicateur n'est pas en attente de décision."}), 400

    if status == "rejected":
        reason = (rejection_reason or "").strip()
        if not reason:
            return jsonify({"error": "Le motif de rejet est obligatoire."}), 400
        p.workflow_status = OBS_INDICATOR_STATUS_REJECTED
        p.rejection_reason = reason
        resolve_pending_notifications(
            entity_type_obs_indicateur(), p.id, actor_user_id=actor.id
        )
        if p.created_by_user_id:
            notify_creator_indicator_decision(
                creator_id=p.created_by_user_id,
                department_id=p.department_id,
                entity_id=p.id,
                approved=False,
                reason=reason,
                actor=actor,
            )
        return None

    if status == "validated":
        p.workflow_status = OBS_INDICATOR_STATUS_VALIDATED
        p.rejection_reason = None
        resolve_pending_notifications(
            entity_type_obs_indicateur(), p.id, actor_user_id=actor.id
        )
        if p.created_by_user_id:
            notify_creator_indicator_decision(
                creator_id=p.created_by_user_id,
                department_id=p.department_id,
                entity_id=p.id,
                approved=True,
                actor=actor,
            )
        notify_admins_indicator_ready_to_publish(
            entity_id=p.id,
            department_id=p.department_id,
            actor=actor,
            title=p.title,
        )
        return None

    return jsonify({"error": "Statut de décision invalide (validated|rejected)."}), 400


def publish_indicator(p: ObsPolicy, actor: User, *, publish: bool):
    """Admin : publier ou retirer du portail (retrait → validated, republier possible)."""
    if not can_publish_obs_indicator(actor, p):
        return forbidden()

    if publish:
        p.workflow_status = OBS_INDICATOR_STATUS_PUBLISHED
        p.published_at = _utcnow()
        p.published_by_user_id = actor.id
        p.rejection_reason = None
        resolve_pending_notifications(
            entity_type_obs_indicateur(), p.id, actor_user_id=actor.id
        )
        return None

    # Retrait du portail : reste validé, prêt à republier
    p.workflow_status = OBS_INDICATOR_STATUS_VALIDATED
    p.published_at = None
    p.published_by_user_id = None
    resolve_pending_notifications(
        entity_type_obs_indicateur(), p.id, actor_user_id=actor.id
    )
    return None


def assert_can_write(p: ObsPolicy, actor: User):
    if can_write_obs_indicator(actor, p):
        return None
    return forbidden()


def assert_can_delete(p: ObsPolicy, actor: User):
    if can_delete_obs_indicator(actor, p):
        return None
    return forbidden()
