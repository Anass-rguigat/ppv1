"""RBAC métier IMS — ADMIN (tout), CREATOR (ses saisies / politiques), VALIDATOR (créateurs même département)."""

from __future__ import annotations

from flask import jsonify

from app.models import PolitiquePublique, Role, RoleName, User

FORBIDDEN_BODY = {"error": "Accès refusé", "code": "forbidden"}


def forbidden(message: str | None = None):
    body = dict(FORBIDDEN_BODY)
    if message:
        body["error"] = message
    return jsonify(body), 403


def actor_role_name(user: User) -> str | None:
    role = getattr(user, "role", None)
    return role.name if role else None


def is_admin(user: User) -> bool:
    return actor_role_name(user) == RoleName.ADMIN.value


def is_creator(user: User) -> bool:
    return actor_role_name(user) == RoleName.CREATOR.value


def is_validator(user: User) -> bool:
    return actor_role_name(user) == RoleName.VALIDATOR.value


def creator_user_ids_in_department(department_id: int) -> list[int]:
    rows = (
        User.query.join(Role, User.role_id == Role.id)
        .filter(
            User.department_id == department_id,
            Role.name == RoleName.CREATOR.value,
            User.is_active.is_(True),
        )
        .with_entities(User.id)
        .all()
    )
    return [r[0] for r in rows]


def _author_is_dept_creator(author: User | None, department_id: int) -> bool:
    if not author or not getattr(author, "role", None):
        return False
    return (
        author.role.name == RoleName.CREATOR.value
        and author.department_id == department_id
    )


# --- Politiques publiques ---


def apply_politique_list_scope(q, user: User):
    if is_admin(user):
        return q
    if is_creator(user):
        return q.filter(
            PolitiquePublique.department_id == user.department_id,
            PolitiquePublique.created_by_user_id == user.id,
        )
    if is_validator(user):
        creator_ids = creator_user_ids_in_department(user.department_id)
        if not creator_ids:
            return q.filter(False)
        return q.filter(
            PolitiquePublique.department_id == user.department_id,
            PolitiquePublique.created_by_user_id.in_(creator_ids),
        )
    return q.filter(False)


def can_read_politique(user: User, pol: PolitiquePublique) -> bool:
    if is_admin(user):
        return True
    if pol.department_id != user.department_id:
        return False
    if is_creator(user):
        return pol.created_by_user_id == user.id
    if is_validator(user):
        return _author_is_dept_creator(pol.created_by, user.department_id)
    return False


def can_write_politique(user: User, pol: PolitiquePublique) -> bool:
    if is_admin(user):
        return True
    if is_creator(user):
        return (
            pol.department_id == user.department_id
            and pol.created_by_user_id == user.id
        )
    return False


def can_view_archive_list(user: User) -> bool:
    """Corbeille : validateur et admin — le créateur ne consulte pas les archives."""
    return is_admin(user) or is_validator(user)


def can_restore_politique(user: User, pol: PolitiquePublique) -> bool:
    """Restauration : validateur (même dept) et admin — pas le créateur."""
    return can_read_politique(user, pol) and can_view_archive_list(user)


def can_create_politique(user: User) -> bool:
    return is_admin(user) or is_creator(user)


def politique_for_actor(
    user: User, politique_id: int, *, include_deleted: bool = False
) -> PolitiquePublique | None:
    pol = PolitiquePublique.query.filter_by(id=politique_id).first()
    if not pol:
        return None
    if not include_deleted and pol.deleted_at is not None:
        return None
    if can_read_politique(user, pol):
        return pol
    return None


def assert_politique_link_allowed(user: User, politique_id: int | None) -> tuple | None:
    """Vérifie qu'un créateur ne lie une saisie qu'à sa politique."""
    if politique_id is None:
        return None
    if is_admin(user):
        return None
    pol = PolitiquePublique.query.filter_by(id=politique_id).first()
    if not pol:
        return jsonify({"error": "Politique introuvable"}), 404
    if is_creator(user) and not can_write_politique(user, pol):
        return forbidden("Vous ne pouvez lier une saisie qu'à vos politiques publiques.")
    if is_validator(user):
        return forbidden("Les validateurs ne peuvent pas créer ou modifier des saisies.")
    return None


# --- Soumissions Phase 1 / 2 / 3 ---


def apply_submission_list_scope(q, user: User, Model):
    if is_admin(user):
        return q
    if is_creator(user):
        return q.filter(Model.user_id == user.id)
    if is_validator(user):
        return (
            q.join(User, Model.user_id == User.id)
            .join(Role, User.role_id == Role.id)
            .filter(
                Model.department_id == user.department_id,
                Role.name == RoleName.CREATOR.value,
            )
        )
    return q.filter(False)


def can_read_submission(user: User, sub) -> bool:
    if is_admin(user):
        return True
    author = getattr(sub, "user", None)
    if is_creator(user):
        return sub.user_id == user.id
    if is_validator(user):
        return (
            sub.department_id == user.department_id
            and _author_is_dept_creator(author, user.department_id)
        )
    return False


def can_write_submission(user: User, sub) -> bool:
    from app.services.cncpp_submission_workflow import creator_may_write_status

    # Publié sur le portail : lecture seule — dépublier avant toute modification
    if getattr(sub, "status", None) == "published":
        return False
    if is_admin(user):
        return True
    if is_creator(user):
        if sub.user_id != user.id:
            return False
        if not creator_may_write_status(getattr(sub, "status", None) or ""):
            return False
        pid = getattr(sub, "politique_publique_id", None)
        if pid is None:
            return True
        pol = PolitiquePublique.query.filter_by(id=pid).first()
        return pol is not None and can_write_politique(user, pol)
    return False


def can_delete_submission(user: User, sub) -> bool:
    """Suppression logique : admin uniquement (le créateur ne peut pas supprimer)."""
    if is_admin(user):
        return True
    return False


def can_restore_submission(user: User, sub) -> bool:
    """Restauration : validateur (même dept) et admin — pas le créateur."""
    return can_read_submission(user, sub) and can_view_archive_list(user)


def can_create_submission(user: User) -> bool:
    return is_admin(user) or is_creator(user)


def can_decide_submission(user: User, sub) -> bool:
    if not can_read_submission(user, sub):
        return False
    if getattr(sub, "status", None) != "in_review":
        return False
    if is_admin(user) or is_validator(user):
        return True
    return False


def can_publish_cncpp_submission(user: User, sub, activity_type: str) -> bool:
    from app.services.cncpp_submission_workflow import is_publishable_activity

    if not is_admin(user):
        return False
    if not is_publishable_activity(activity_type):
        return False
    if not can_read_submission(user, sub):
        return False
    return getattr(sub, "status", None) in ("validated", "published")


def submission_for_actor(user: User, Model, submission_id: int):
    sub = Model.query.filter_by(id=submission_id).first()
    if not sub:
        return None
    if can_read_submission(user, sub):
        return sub
    return None


# --- Indicateurs politique publique (Observatoire / portail) ---


def apply_obs_indicator_list_scope(q, user: User):
    from app.models.observatoire import ObsPolicy

    if is_admin(user):
        return q
    if is_creator(user):
        return q.filter(ObsPolicy.created_by_user_id == user.id)
    if is_validator(user):
        return (
            q.join(User, ObsPolicy.created_by_user_id == User.id)
            .join(Role, User.role_id == Role.id)
            .filter(
                ObsPolicy.department_id == user.department_id,
                Role.name == RoleName.CREATOR.value,
            )
        )
    return q.filter(False)


def can_read_obs_indicator(user: User, policy) -> bool:
    if is_admin(user):
        return True
    author = getattr(policy, "created_by", None)
    if is_creator(user):
        return policy.created_by_user_id == user.id
    if is_validator(user):
        return (
            policy.department_id == user.department_id
            and _author_is_dept_creator(author, user.department_id)
        )
    return False


def can_write_obs_indicator(user: User, policy) -> bool:
    """Créateur : brouillon (compléter) ou rejeté (corriger) ; admin : tout."""
    from app.models.observatoire import (
        OBS_INDICATOR_STATUS_DRAFT,
        OBS_INDICATOR_STATUS_REJECTED,
    )

    if is_admin(user):
        return True
    if is_creator(user):
        if policy.created_by_user_id != user.id:
            return False
        return policy.workflow_status in (
            OBS_INDICATOR_STATUS_DRAFT,
            OBS_INDICATOR_STATUS_REJECTED,
        )
    return False


def can_delete_obs_indicator(user: User, policy) -> bool:
    """Seul l'admin peut supprimer ; créateur / validateur : non."""
    if is_admin(user):
        return True
    return False


def can_create_obs_indicator(user: User) -> bool:
    return is_admin(user) or is_creator(user)


def can_decide_obs_indicator(user: User, policy) -> bool:
    from app.models.observatoire import OBS_INDICATOR_STATUS_IN_REVIEW

    if not can_read_obs_indicator(user, policy):
        return False
    if policy.workflow_status != OBS_INDICATOR_STATUS_IN_REVIEW:
        return False
    return is_admin(user) or is_validator(user)


def can_publish_obs_indicator(user: User, policy) -> bool:
    from app.models.observatoire import (
        OBS_INDICATOR_STATUS_DRAFT,
        OBS_INDICATOR_STATUS_PUBLISHED,
        OBS_INDICATOR_STATUS_VALIDATED,
    )

    if not (is_admin(user) and can_read_obs_indicator(user, policy)):
        return False
    return policy.workflow_status in (
        OBS_INDICATOR_STATUS_VALIDATED,
        OBS_INDICATOR_STATUS_PUBLISHED,
        OBS_INDICATOR_STATUS_DRAFT,
    )


def obs_indicator_for_actor(user: User, policy_id: int):
    from app.models.observatoire import ObsPolicy

    policy = ObsPolicy.query.filter_by(id=policy_id).first()
    if not policy:
        return None
    if can_read_obs_indicator(user, policy):
        return policy
    return None


# --- Domaines d'action (catalogue portail, scoped par département) ---


def apply_obs_domain_list_scope(q, user: User):
    """Un domaine n'est visible/gérable que dans le département propriétaire."""
    from app.models.observatoire import ObsDomain

    if not user or not user.department_id:
        return q.filter(False)
    return q.filter(ObsDomain.department_id == user.department_id)


def can_create_obs_domain(user: User) -> bool:
    if not user or not user.department_id:
        return False
    return is_admin(user) or is_creator(user) or is_validator(user)


def can_write_obs_domain(user: User, domain) -> bool:
    """Même département uniquement — quel que soit le rôle."""
    if not user or not domain or not user.department_id or not domain.department_id:
        return False
    if not (is_admin(user) or is_creator(user) or is_validator(user)):
        return False
    return domain.department_id == user.department_id


def can_delete_obs_domain(user: User, domain) -> bool:
    return can_write_obs_domain(user, domain)


def resolve_obs_ministry_for_user(user: User):
    """Associe le ministère portail au département IMS du créateur (abbr ou nom)."""
    from app.models import Department
    from app.models.observatoire import ObsMinistry

    if not user or not user.department_id:
        return None
    dept = Department.query.get(user.department_id)
    if not dept:
        return None
    abbr = (dept.abbr or "").strip()
    name = (dept.name or "").strip()
    if abbr:
        m = ObsMinistry.query.filter(ObsMinistry.abbr.ilike(abbr)).first()
        if m:
            return m
    if name:
        m = ObsMinistry.query.filter(ObsMinistry.label.ilike(name)).first()
        if m:
            return m
        # correspondance partielle (ex. département contenu dans le label ministère)
        m = (
            ObsMinistry.query.filter(ObsMinistry.label.ilike(f"%{name}%"))
            .order_by(ObsMinistry.id)
            .first()
        )
        if m:
            return m
    return None
