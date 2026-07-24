from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from sqlalchemy.orm import joinedload

from app.extensions import db
from app.models import RoleName
from app.models.observatoire import (
    ObsDomain,
    ObsMinistry,
    ObsPolicy,
    ObsPolicyAnalysisTile,
    ObsPolicyChart,
    ObsPolicyChartPoint,
    ObsPolicyDomainLink,
    ObsPolicyIndicatorProfile,
    ObsPolicyKpi,
    ObsPolicyMinistryLink,
    ObsPolicyRichText,
    ObsReferenceYear,
)
from app.security.decorators import current_user, reject_if_actor_blocked, role_required
from app.security.rbac import (
    apply_obs_domain_list_scope,
    apply_obs_indicator_list_scope,
    can_create_obs_domain,
    can_create_obs_indicator,
    can_decide_obs_indicator,
    can_delete_obs_domain,
    can_delete_obs_indicator,
    can_publish_obs_indicator,
    can_write_obs_domain,
    can_write_obs_indicator,
    forbidden,
    is_admin,
    obs_indicator_for_actor,
    resolve_obs_ministry_for_user,
)
from app.services.audit_service import write_audit_log, obs_audit_meta
from app.services.notification_service import (
    entity_type_obs_indicateur,
    resolve_pending_notifications_for_recipient,
)
from app.services.obs_indicateur_workflow import (
    after_create_notify,
    apply_ownership_on_create,
    assert_can_delete,
    assert_can_write,
    decide_indicator,
    on_content_saved,
    publish_indicator,
    resolve_ministry_ids_for_actor,
    submit_indicator_for_review,
    workflow_meta,
)


def _policy_meta(policy_id):
    p = ObsPolicy.query.get(policy_id) if policy_id is not None else None
    if not p:
        return {}
    return obs_audit_meta(slug=p.slug, title=p.title)


def _domain_meta(domain):
    if not domain:
        return {}
    return obs_audit_meta(slug=domain.slug, label=domain.label)


def _ministry_meta(ministry):
    if not ministry:
        return {}
    return obs_audit_meta(slug=ministry.slug, label=ministry.label)

from app.services.platform_seed import seed_platform
from app.services.obs_cartography_service import (
    cartography_admin_detail,
    create_cartography_entry,
    delete_cartography_entry,
    list_available_obs_domains_for_cartography,
    serialize_cartography_entry,
    update_cartography_entry,
)
from app.services.obs_interdependence_service import (
    _policies_with_interdependence,
    create_interdependence_entry,
    delete_interdependence_entry,
    interdependence_admin_detail,
    list_available_policies_for_interdependence,
    serialize_interdependence_list_row,
    update_interdependence_entry,
)
from app.services.obs_stakeholder_service import (
    _policies_with_stakeholder,
    create_stakeholder_entry,
    delete_stakeholder_entry,
    list_available_policies_for_stakeholder,
    serialize_stakeholder_list_row,
    stakeholder_admin_detail,
    update_stakeholder_entry,
)
from app.services.obs_risk_service import (
    _policies_with_risk,
    create_risk_entry,
    delete_risk_entry,
    list_available_policies_for_risk,
    risk_admin_detail,
    serialize_risk_list_row,
    update_risk_entry,
)
from app.services.obs_policy_affiliations import affiliations_payload, sync_policy_affiliations
from app.services.observatoire_service import (
    get_admin_policy_preview_bundle,
    policy_admin_detail,
    save_regional_workspace,
    sanitize_rich_html,
    slugify,
)
obs_admin_bp = Blueprint("obs_admin", __name__, url_prefix="/api/obs/admin")


def _actor_ok():
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    return actor, blocked


def _domain_row(d: ObsDomain):
    dept = d.department
    if dept is None and d.department_id:
        from app.models import Department

        dept = Department.query.get(d.department_id)
    return {
        "id": d.id,
        "slug": d.slug,
        "label": d.label,
        "icon_key": d.icon_key,
        "intro_short": d.intro_short,
        "department_id": d.department_id,
        "department": dept.name if dept else None,
        "department_abbr": (dept.abbr or None) if dept else None,
        "created_at": d.created_at.isoformat() if d.created_at else None,
    }


def _ministry_row(m: ObsMinistry):
    return {
        "id": m.id,
        "slug": m.slug,
        "abbr": m.abbr,
        "label": m.label,
        "icon_key": m.icon_key,
    }


def _policy_list_row(p: ObsPolicy, actor=None):
    aff = affiliations_payload(p)
    domain_labels = [d["label"] for d in aff.get("domains") or []]
    ministry_labels = [m["label"] for m in aff.get("ministries") or []]
    row = {
        "id": p.id,
        "slug": p.slug,
        "title": p.title,
        "domain_id": aff["domain_id"],
        "ministry_id": aff["ministry_id"],
        "domain_ids": aff["domain_ids"],
        "ministry_ids": aff["ministry_ids"],
        "display_profile": p.display_profile,
        "domain_label": domain_labels[0] if domain_labels else None,
        "ministry_label": ministry_labels[0] if ministry_labels else None,
        "domain_labels": domain_labels,
        "ministry_labels": ministry_labels,
        **workflow_meta(p),
    }
    if actor is not None:
        row["permissions"] = {
            "can_write": can_write_obs_indicator(actor, p),
            "can_decide": can_decide_obs_indicator(actor, p),
            "can_publish": can_publish_obs_indicator(actor, p),
            "can_delete": can_delete_obs_indicator(actor, p),
        }
    return row


@obs_admin_bp.post("/seed/pne-demo")
@jwt_required()
@role_required(RoleName.ADMIN)
def seed_pne_demo():
    """Recharge le seed plateforme (PNE + référentiels)."""
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    result = seed_platform(force=True)
    write_audit_log(actor.id, "create", "obs_seed_pne", "pne", {"scope": "platform"}, commit=True)
    return jsonify(result)


# --- Cartography (domain trees only) ---


@obs_admin_bp.get("/cartography/domains")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_cartography_domains():
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.obs_cartography_service import _domains_with_cartography

    rows = _domains_with_cartography()
    return jsonify([serialize_cartography_entry(d) for d in rows])


@obs_admin_bp.get("/cartography/domains/available")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_cartography_available_domains():
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    return jsonify(list_available_obs_domains_for_cartography())


@obs_admin_bp.post("/cartography/domains")
@jwt_required()
@role_required(RoleName.ADMIN)
def create_cartography_domain_route():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    data = request.get_json(force=True) or {}
    try:
        domain = create_cartography_entry(data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    write_audit_log(actor.id, "create", "obs_cartography", str(domain.id), {"slug": domain.slug})
    db.session.commit()
    return jsonify(cartography_admin_detail(domain.id)), 201


@obs_admin_bp.route("/cartography/domains/<int:domain_id>", methods=["GET", "PATCH", "DELETE"])
@jwt_required()
@role_required(RoleName.ADMIN)
def cartography_domain_detail(domain_id):
    if request.method == "GET":
        _, blocked = _actor_ok()
        if blocked:
            return blocked
        detail = cartography_admin_detail(domain_id)
        if not detail:
            return jsonify({"error": "Introuvable"}), 404
        return jsonify(detail)

    actor, blocked = _actor_ok()
    if blocked:
        return blocked

    if request.method == "DELETE":
        domain = ObsDomain.query.get(domain_id)
        if not domain:
            return jsonify({"error": "Introuvable"}), 404
        delete_cartography_entry(domain_id)
        write_audit_log(actor.id, "delete", "obs_cartography", str(domain_id), _domain_meta(domain))
        db.session.commit()
        return jsonify({"ok": True})

    data = request.get_json(force=True) or {}
    try:
        update_cartography_entry(domain_id, data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    write_audit_log(actor.id, "update", "obs_cartography", str(domain_id), _domain_meta(ObsDomain.query.get(domain_id)))
    db.session.commit()
    return jsonify(cartography_admin_detail(domain_id))


# --- Interdependence matrix (per policy) ---


@obs_admin_bp.get("/interdependences/policies")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_interdependence_policies():
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    rows = _policies_with_interdependence()
    return jsonify([serialize_interdependence_list_row(p) for p in rows])


@obs_admin_bp.get("/interdependences/domains/<int:domain_id>/policies/available")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_interdependence_available_policies(domain_id):
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    domain = ObsDomain.query.get(domain_id)
    if not domain:
        return jsonify({"error": "Domaine introuvable"}), 404
    return jsonify(list_available_policies_for_interdependence(domain_id))


@obs_admin_bp.post("/interdependences/policies")
@jwt_required()
@role_required(RoleName.ADMIN)
def create_interdependence_policy_route():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    data = request.get_json(force=True) or {}
    try:
        policy = create_interdependence_entry(data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    write_audit_log(actor.id, "create", "obs_interdependence", str(policy.id), {"slug": policy.slug})
    db.session.commit()
    return jsonify(interdependence_admin_detail(policy.id)), 201


@obs_admin_bp.route("/interdependences/policies/<int:policy_id>", methods=["GET", "PATCH", "DELETE"])
@jwt_required()
@role_required(RoleName.ADMIN)
def interdependence_policy_detail(policy_id):
    if request.method == "GET":
        _, blocked = _actor_ok()
        if blocked:
            return blocked
        detail = interdependence_admin_detail(policy_id)
        if not detail:
            return jsonify({"error": "Introuvable"}), 404
        return jsonify(detail)

    actor, blocked = _actor_ok()
    if blocked:
        return blocked

    if request.method == "DELETE":
        policy = ObsPolicy.query.get(policy_id)
        if not policy:
            return jsonify({"error": "Introuvable"}), 404
        delete_interdependence_entry(policy_id)
        write_audit_log(actor.id, "delete", "obs_interdependence", str(policy_id), _policy_meta(policy_id))
        db.session.commit()
        return jsonify({"ok": True})

    data = request.get_json(force=True) or {}
    try:
        update_interdependence_entry(policy_id, data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    write_audit_log(actor.id, "update", "obs_interdependence", str(policy_id), _policy_meta(policy_id))
    db.session.commit()
    return jsonify(interdependence_admin_detail(policy_id))


# --- Stakeholder matrix (per policy) ---


@obs_admin_bp.get("/stakeholders/policies")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_stakeholder_policies():
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    rows = _policies_with_stakeholder()
    return jsonify([serialize_stakeholder_list_row(p) for p in rows])


@obs_admin_bp.get("/stakeholders/domains/<int:domain_id>/policies/available")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_stakeholder_available_policies(domain_id):
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    domain = ObsDomain.query.get(domain_id)
    if not domain:
        return jsonify({"error": "Domaine introuvable"}), 404
    return jsonify(list_available_policies_for_stakeholder(domain_id))


@obs_admin_bp.post("/stakeholders/policies")
@jwt_required()
@role_required(RoleName.ADMIN)
def create_stakeholder_policy_route():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    data = request.get_json(force=True) or {}
    try:
        policy = create_stakeholder_entry(data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    write_audit_log(actor.id, "create", "obs_stakeholder", str(policy.id), {"slug": policy.slug})
    db.session.commit()
    return jsonify(stakeholder_admin_detail(policy.id)), 201


@obs_admin_bp.route("/stakeholders/policies/<int:policy_id>", methods=["GET", "PATCH", "DELETE"])
@jwt_required()
@role_required(RoleName.ADMIN)
def stakeholder_policy_detail(policy_id):
    if request.method == "GET":
        _, blocked = _actor_ok()
        if blocked:
            return blocked
        detail = stakeholder_admin_detail(policy_id)
        if not detail:
            return jsonify({"error": "Introuvable"}), 404
        return jsonify(detail)

    actor, blocked = _actor_ok()
    if blocked:
        return blocked

    if request.method == "DELETE":
        policy = ObsPolicy.query.get(policy_id)
        if not policy:
            return jsonify({"error": "Introuvable"}), 404
        delete_stakeholder_entry(policy_id)
        write_audit_log(actor.id, "delete", "obs_stakeholder", str(policy_id), _policy_meta(policy_id))
        db.session.commit()
        return jsonify({"ok": True})

    data = request.get_json(force=True) or {}
    try:
        update_stakeholder_entry(policy_id, data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    write_audit_log(actor.id, "update", "obs_stakeholder", str(policy_id), _policy_meta(policy_id))
    db.session.commit()
    return jsonify(stakeholder_admin_detail(policy_id))


# --- Risk matrix (per policy) ---


@obs_admin_bp.get("/risks/policies")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_risk_policies():
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    rows = _policies_with_risk()
    return jsonify([serialize_risk_list_row(p) for p in rows])


@obs_admin_bp.get("/risks/domains/<int:domain_id>/policies/available")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_risk_available_policies(domain_id):
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    domain = ObsDomain.query.get(domain_id)
    if not domain:
        return jsonify({"error": "Domaine introuvable"}), 404
    return jsonify(list_available_policies_for_risk(domain_id))


@obs_admin_bp.post("/risks/policies")
@jwt_required()
@role_required(RoleName.ADMIN)
def create_risk_policy_route():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    data = request.get_json(force=True) or {}
    try:
        policy = create_risk_entry(data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    write_audit_log(actor.id, "create", "obs_risk", str(policy.id), {"slug": policy.slug})
    db.session.commit()
    return jsonify(risk_admin_detail(policy.id)), 201


@obs_admin_bp.route("/risks/policies/<int:policy_id>", methods=["GET", "PATCH", "DELETE"])
@jwt_required()
@role_required(RoleName.ADMIN)
def risk_policy_detail(policy_id):
    if request.method == "GET":
        _, blocked = _actor_ok()
        if blocked:
            return blocked
        detail = risk_admin_detail(policy_id)
        if not detail:
            return jsonify({"error": "Introuvable"}), 404
        return jsonify(detail)

    actor, blocked = _actor_ok()
    if blocked:
        return blocked

    if request.method == "DELETE":
        policy = ObsPolicy.query.get(policy_id)
        if not policy:
            return jsonify({"error": "Introuvable"}), 404
        delete_risk_entry(policy_id)
        write_audit_log(actor.id, "delete", "obs_risk", str(policy_id), _policy_meta(policy_id))
        db.session.commit()
        return jsonify({"ok": True})

    data = request.get_json(force=True) or {}
    try:
        update_risk_entry(policy_id, data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    write_audit_log(actor.id, "update", "obs_risk", str(policy_id), _policy_meta(policy_id))
    db.session.commit()
    return jsonify(risk_admin_detail(policy_id))


# --- Domains ---


@obs_admin_bp.get("/domains")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR, RoleName.VALIDATOR)
def list_domains():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.observatoire_service import domain_usage

    q = apply_obs_domain_list_scope(
        ObsDomain.query.options(joinedload(ObsDomain.department)),
        actor,
    )
    rows = q.order_by(ObsDomain.label).all()
    return jsonify([{**_domain_row(d), "usage": domain_usage(d.id)} for d in rows])


@obs_admin_bp.post("/domains")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR, RoleName.VALIDATOR)
def create_domain():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    if not can_create_obs_domain(actor):
        return forbidden()
    data = request.get_json(force=True) or {}
    label = (data.get("label") or "").strip()
    if not label:
        return jsonify({"error": "Libellé requis"}), 400
    slug = (data.get("slug") or slugify(label)).strip()
    # Toujours le département de l'acteur — pas d'autre département.
    dept_id = actor.department_id
    if not dept_id:
        return jsonify(
            {"error": "Un département est obligatoire pour créer un domaine d'action."}
        ), 400
    if data.get("department_id") is not None:
        try:
            requested = int(data["department_id"])
        except (TypeError, ValueError):
            return jsonify({"error": "Département invalide."}), 400
        if requested != dept_id:
            return forbidden(
                "Vous ne pouvez créer un domaine que pour votre département."
            )
    d = ObsDomain(
        slug=slug,
        label=label,
        icon_key=(data.get("icon_key") or "folder").strip(),
        intro_short=data.get("intro_short"),
        department_id=dept_id,
    )
    db.session.add(d)
    db.session.flush()
    write_audit_log(
        actor.id,
        "create",
        "obs_domain",
        str(d.id),
        {"slug": slug, "department_id": dept_id},
    )
    db.session.commit()
    return jsonify(_domain_row(d)), 201


@obs_admin_bp.route("/domains/<int:domain_id>", methods=["GET", "PATCH", "DELETE"])
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR, RoleName.VALIDATOR)
def domain_detail(domain_id):
    from app.services.observatoire_service import delete_domain, domain_usage

    actor, blocked = _actor_ok()
    if blocked:
        return blocked

    d = ObsDomain.query.get(domain_id)
    if not d:
        return jsonify({"error": "Introuvable"}), 404

    # Lecture / gestion : uniquement le département propriétaire
    if not can_write_obs_domain(actor, d) and request.method != "GET":
        return forbidden("Vous ne pouvez modifier que les domaines de votre département.")
    if request.method == "GET":
        # Même règle pour la lecture : hors département → 403
        if not actor.department_id or d.department_id != actor.department_id:
            return forbidden()
        row = _domain_row(d)
        row["usage"] = domain_usage(domain_id)
        row["permissions"] = {
            "can_write": can_write_obs_domain(actor, d),
            "can_delete": can_delete_obs_domain(actor, d),
        }
        return jsonify(row)

    if request.method == "DELETE":
        if not can_delete_obs_domain(actor, d):
            return forbidden()
        try:
            ok = delete_domain(domain_id)
        except ValueError as e:
            return jsonify({"error": str(e)}), 409
        if not ok:
            return jsonify({"error": "Introuvable"}), 404
        write_audit_log(actor.id, "delete", "obs_domain", str(domain_id), _domain_meta(d))
        db.session.commit()
        return jsonify({"ok": True})

    data = request.get_json(force=True) or {}
    if "department_id" in data:
        try:
            requested = int(data["department_id"]) if data["department_id"] is not None else None
        except (TypeError, ValueError):
            return jsonify({"error": "Département invalide."}), 400
        if requested != d.department_id:
            return forbidden("Le département d'un domaine ne peut pas être modifié.")
    if "label" in data:
        d.label = data["label"].strip()
    if "icon_key" in data:
        d.icon_key = data["icon_key"].strip()
    if "intro_short" in data:
        d.intro_short = data["intro_short"]
    write_audit_log(actor.id, "update", "obs_domain", str(d.id), _domain_meta(d))
    db.session.commit()
    return jsonify(_domain_row(d))


# --- Ministries ---


@obs_admin_bp.get("/ministries")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR, RoleName.VALIDATOR)
def list_ministries():
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.observatoire_service import ministry_usage

    rows = ObsMinistry.query.order_by(ObsMinistry.label).all()
    return jsonify([{**_ministry_row(m), "usage": ministry_usage(m.id)} for m in rows])


@obs_admin_bp.get("/ministries/mine")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR, RoleName.VALIDATOR)
def ministry_for_actor():
    """Ministère portail correspondant au département de l'acteur (auto-affectation)."""
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    m = resolve_obs_ministry_for_user(actor)
    if not m:
        return jsonify({"ministry": None, "department_id": actor.department_id})
    return jsonify({"ministry": _ministry_row(m), "department_id": actor.department_id})


@obs_admin_bp.post("/ministries")
@jwt_required()
@role_required(RoleName.ADMIN)
def create_ministry():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    data = request.get_json(force=True) or {}
    label = (data.get("label") or "").strip()
    abbr = (data.get("abbr") or "").strip()
    if not label or not abbr:
        return jsonify({"error": "Libellé et abréviation requis"}), 400
    slug = (data.get("slug") or slugify(abbr)).strip()
    m = ObsMinistry(
        slug=slug,
        abbr=abbr,
        label=label,
        icon_key=(data.get("icon_key") or "account_balance").strip(),
    )
    db.session.add(m)
    db.session.flush()
    write_audit_log(actor.id, "create", "obs_ministry", str(m.id), {"slug": slug})
    db.session.commit()
    return jsonify(_ministry_row(m)), 201


@obs_admin_bp.route("/ministries/<int:ministry_id>", methods=["GET", "PATCH", "DELETE"])
@jwt_required()
@role_required(RoleName.ADMIN)
def ministry_detail(ministry_id):
    from app.services.observatoire_service import delete_ministry, ministry_usage

    if request.method == "GET":
        _, blocked = _actor_ok()
        if blocked:
            return blocked
        m = ObsMinistry.query.get_or_404(ministry_id)
        row = _ministry_row(m)
        row["usage"] = ministry_usage(ministry_id)
        return jsonify(row)

    actor, blocked = _actor_ok()
    if blocked:
        return blocked

    if request.method == "DELETE":
        m = ObsMinistry.query.get(ministry_id)
        try:
            ok = delete_ministry(ministry_id)
        except ValueError as e:
            return jsonify({"error": str(e)}), 409
        if not ok:
            return jsonify({"error": "Introuvable"}), 404
        write_audit_log(actor.id, "delete", "obs_ministry", str(ministry_id), _ministry_meta(m))
        db.session.commit()
        return jsonify({"ok": True})

    m = ObsMinistry.query.get_or_404(ministry_id)
    data = request.get_json(force=True) or {}
    for field in ("label", "abbr", "icon_key"):
        if field in data and data[field] is not None:
            setattr(m, field, str(data[field]).strip())
    write_audit_log(actor.id, "update", "obs_ministry", str(m.id), _ministry_meta(m))
    db.session.commit()
    return jsonify(_ministry_row(m))


# --- Policies (indicateurs politique publique) ---


@obs_admin_bp.get("/policies/available-politiques")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR)
def list_available_politiques_for_indicateur():
    """Politiques publiques du périmètre sans indicateur déjà rattaché."""
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.models import PolitiquePublique
    from app.routes.politiques_publiques import _serialize_politique_row
    from app.security.rbac import apply_politique_list_scope

    linked_ids = {
        row[0]
        for row in db.session.query(ObsPolicy.politique_publique_id)
        .filter(ObsPolicy.politique_publique_id.isnot(None))
        .all()
    }
    exclude_id = request.args.get("exclude_policy_id", type=int)
    if exclude_id:
        current = ObsPolicy.query.get(exclude_id)
        if current and current.politique_publique_id in linked_ids:
            linked_ids.discard(current.politique_publique_id)

    q = apply_politique_list_scope(PolitiquePublique.query, actor).filter(
        PolitiquePublique.deleted_at.is_(None)
    )
    if linked_ids:
        q = q.filter(~PolitiquePublique.id.in_(linked_ids))
    rows = q.order_by(PolitiquePublique.updated_at.desc()).all()
    return jsonify({"items": [_serialize_politique_row(p) for p in rows]})


@obs_admin_bp.get("/policies")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR, RoleName.VALIDATOR)
def list_policies():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.observatoire_service import policy_usage

    q = ObsPolicy.query.options(
        joinedload(ObsPolicy.domain),
        joinedload(ObsPolicy.ministry),
        joinedload(ObsPolicy.domain_links).joinedload(ObsPolicyDomainLink.domain),
        joinedload(ObsPolicy.ministry_links).joinedload(ObsPolicyMinistryLink.ministry),
        joinedload(ObsPolicy.created_by),
        joinedload(ObsPolicy.politique_publique),
    )
    q = apply_obs_indicator_list_scope(q, actor)
    domain_id = request.args.get("domain_id", type=int)
    ministry_id = request.args.get("ministry_id", type=int)
    if domain_id:
        q = q.join(ObsPolicyDomainLink).filter(ObsPolicyDomainLink.domain_id == domain_id)
    if ministry_id:
        q = q.join(ObsPolicyMinistryLink).filter(ObsPolicyMinistryLink.ministry_id == ministry_id)
    if domain_id or ministry_id:
        q = q.distinct()
    rows = q.order_by(ObsPolicy.title).all()
    return jsonify([{**_policy_list_row(p, actor), "usage": policy_usage(p.id)} for p in rows])


@obs_admin_bp.get("/policies/<int:policy_id>")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR, RoleName.VALIDATOR)
def get_policy(policy_id):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    p = obs_indicator_for_actor(actor, policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    regional_year_id = request.args.get("regional_year_id", type=int)
    detail = policy_admin_detail(policy_id, regional_year_id=regional_year_id)
    if not detail:
        return jsonify({"error": "Introuvable"}), 404
    from app.services.observatoire_service import policy_usage

    detail["usage"] = policy_usage(policy_id)
    detail["permissions"] = {
        "can_write": can_write_obs_indicator(actor, p),
        "can_decide": can_decide_obs_indicator(actor, p),
        "can_publish": can_publish_obs_indicator(actor, p),
        "can_delete": can_delete_obs_indicator(actor, p),
    }
    return jsonify(detail)


@obs_admin_bp.get("/policies/<int:policy_id>/preview")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR, RoleName.VALIDATOR)
def preview_policy(policy_id):
    """Aperçu rendu portail public (tous statuts)."""
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    p = obs_indicator_for_actor(actor, policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    year = request.args.get("year", type=int)
    bundle = get_admin_policy_preview_bundle(policy_id, year)
    if not bundle:
        return jsonify({"error": "Introuvable"}), 404
    bundle["permissions"] = {
        "can_write": can_write_obs_indicator(actor, p),
        "can_decide": can_decide_obs_indicator(actor, p),
        "can_publish": can_publish_obs_indicator(actor, p),
        "can_delete": can_delete_obs_indicator(actor, p),
    }
    return jsonify(bundle)


@obs_admin_bp.get("/policies/<int:policy_id>/history")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR, RoleName.VALIDATOR)
def policy_history(policy_id):
    """Historique des actions (création, modification, décision, publication)."""
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    p = obs_indicator_for_actor(actor, policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    from app.services.obs_policy_history_service import list_policy_history

    return jsonify({"items": list_policy_history(policy_id)})


@obs_admin_bp.post("/policies")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR)
def create_policy():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    if not can_create_obs_indicator(actor):
        return forbidden()
    data = request.get_json(force=True) or {}
    from app.models import PolitiquePublique
    from app.services.obs_indicateur_workflow import politique_display_title
    from app.services.obs_policy_affiliations import (
        normalize_id_list,
        primary_affiliation_fields,
        validate_affiliation_ids,
    )
    from app.services.observatoire_service import slugify

    # Titre = intitulé de la politique publique (pas de saisie séparée)
    politique_id = data.get("politique_publique_id")
    if politique_id in (None, "", 0, "0"):
        return jsonify({"error": "La politique publique est obligatoire."}), 400
    try:
        politique_id = int(politique_id)
    except (TypeError, ValueError):
        return jsonify({"error": "Politique publique invalide."}), 400
    pol_preview = PolitiquePublique.query.get(politique_id)
    if not pol_preview or pol_preview.deleted_at is not None:
        return jsonify({"error": "Politique publique introuvable."}), 404
    title = politique_display_title(pol_preview)
    slug = (data.get("slug") or slugify(title)).strip()

    # Domaine / département / titre viennent de la politique publique liée
    p = ObsPolicy(
        slug=slug,
        title=title,
        policy_context_plain=data.get("policy_context_plain"),
        strategic_horizon=(data.get("strategic_horizon") or "").strip() or None,
        sort_order_domain=int(data.get("sort_order_domain") or 0),
        sort_order_ministry=int(data.get("sort_order_ministry") or 0),
    )
    own_err = apply_ownership_on_create(p, actor, data)
    if own_err:
        return own_err

    pol = PolitiquePublique.query.get(p.politique_publique_id)
    d_ids = [pol.domain_id] if pol and pol.domain_id else []
    ministry_ids = data.get("ministry_ids")
    if ministry_ids is None and data.get("ministry_id"):
        ministry_ids = [data.get("ministry_id")]
    m_ids = resolve_ministry_ids_for_actor(actor, normalize_id_list(ministry_ids or []))
    try:
        validate_affiliation_ids(d_ids, m_ids)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    aff = primary_affiliation_fields(d_ids, m_ids)
    p.domain_id = aff["domain_id"]
    p.ministry_id = aff["ministry_id"]
    p.display_profile = data.get("display_profile") or aff["display_profile"]
    db.session.add(p)
    db.session.flush()
    try:
        sync_policy_affiliations(p, domain_ids=d_ids, ministry_ids=m_ids)
    except ValueError as exc:
        db.session.rollback()
        return jsonify({"error": str(exc)}), 400
    db.session.add(ObsPolicyIndicatorProfile(policy_id=p.id))
    write_audit_log(
        actor.id,
        "create",
        "obs_policy",
        str(p.id),
        obs_audit_meta(
            slug=slug,
            title=p.title,
            workflow_status=p.workflow_status,
            changed_fields=[
                "politique_publique_id",
                "title",
                "domain",
                "department",
            ],
            changed_field_labels=[
                "Politique publique",
                "Titre",
                "Domaine",
                "Département",
            ],
        ),
    )
    db.session.commit()
    after_create_notify(p, actor)
    return jsonify(policy_admin_detail(p.id)), 201


@obs_admin_bp.put("/policies/<int:policy_id>/content")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR)
def put_policy_content(policy_id):
    """Sauvegarde structurée — formulaire admin / créateur."""
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    p = obs_indicator_for_actor(actor, policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    write_err = assert_can_write(p, actor)
    if write_err:
        return write_err
    data = request.get_json(force=True) or {}

    # Titre : synchronisé depuis la politique publique (pas de saisie client)
    if "policy_context_plain" in data:
        p.policy_context_plain = data["policy_context_plain"]
    if "strategic_horizon" in data:
        raw = (data.get("strategic_horizon") or "").strip()
        p.strategic_horizon = raw or None
    if "display_profile" in data:
        p.display_profile = data["display_profile"]
    # Domaine portail : toujours synchronisé depuis la politique (pas de saisie directe)
    # Ministère : auto créateur / sélection admin
    if "ministry_ids" in data or "ministry_id" in data or True:
        from app.services.obs_policy_affiliations import normalize_id_list

        if "ministry_ids" in data:
            m_ids = resolve_ministry_ids_for_actor(
                actor, normalize_id_list(data.get("ministry_ids") or [])
            )
        elif "ministry_id" in data:
            m_ids = resolve_ministry_ids_for_actor(
                actor, [data["ministry_id"]] if data.get("ministry_id") else []
            )
        else:
            m_ids = resolve_ministry_ids_for_actor(actor, None)
        try:
            sync_policy_affiliations(p, ministry_ids=m_ids)
        except ValueError as exc:
            return jsonify({"error": str(exc)}), 400
    if "sort_order_domain" in data:
        p.sort_order_domain = int(data["sort_order_domain"])
    if "sort_order_ministry" in data:
        p.sort_order_ministry = int(data["sort_order_ministry"])

    prof_data = data.get("indicator_profile")
    if prof_data is not None:
        prof = p.indicator_profile
        if not prof:
            prof = ObsPolicyIndicatorProfile(policy_id=p.id)
            db.session.add(prof)
        for k in (
            "label",
            "icon_key",
            "description",
            "domain_label_override",
            "badge_status",
            "badge_source",
            "default_reference_year_id",
        ):
            if k in prof_data:
                setattr(prof, k, prof_data[k])

    if "national_kpis" in data or "regional_kpis" in data:
        from app.services.observatoire_flexible import save_national_kpis, save_regional_kpis

        if "national_kpis" in data:
            save_national_kpis(p.id, data.get("national_kpis") or [])
        if "regional_kpis" in data:
            save_regional_kpis(p.id, data.get("regional_kpis") or {})
    elif "kpis" in data:
        ObsPolicyKpi.query.filter_by(policy_id=p.id).delete()
        for item in data["kpis"] or []:
            slot = int(item.get("slot") or 0)
            if slot < 1:
                continue
            db.session.add(
                ObsPolicyKpi(
                    policy_id=p.id,
                    scope="national",
                    slot=slot,
                    label=item.get("label"),
                    value_display=item.get("value_display"),
                    subtitle=item.get("subtitle"),
                    gap_label=item.get("gap_label"),
                    trend=item.get("trend"),
                    icon_key=item.get("icon_key"),
                    sort_order=int(item.get("sort_order") or slot),
                )
            )

    if "strategies" in data:
        from app.services.observatoire_flexible import save_strategies

        save_strategies(p.id, data.get("strategies") or [])
    elif "analysis_tiles" in data:
        from app.services.observatoire_flexible import save_strategies

        save_strategies(p.id, data.get("analysis_tiles") or [])

    texts = data.get("rich_texts") or {}
    for section, body in texts.items():
        row = ObsPolicyRichText.query.filter_by(policy_id=p.id, section=section).first()
        if not row:
            row = ObsPolicyRichText(policy_id=p.id, section=section)
            db.session.add(row)
        from app.services.observatoire_service import store_plain_text

        if section in ("context", "objectives"):
            row.body_html = store_plain_text(body)
        else:
            row.body_html = sanitize_rich_html(body) if body else None

    if "national_indicators" in data:
        from app.services.observatoire_flexible import save_national_indicators

        save_national_indicators(p.id, data.get("national_indicators") or [])
    charts_in = data.get("charts") or {}
    if charts_in and "national_indicators" not in data:
        for role, chart_data in charts_in.items():
            chart = ObsPolicyChart.query.filter_by(policy_id=p.id, chart_role=role).first()
            if not chart_data:
                if chart:
                    db.session.delete(chart)
                continue
            if not chart:
                chart = ObsPolicyChart(policy_id=p.id, chart_role=role)
                db.session.add(chart)
                db.session.flush()
            for k in (
                "title",
                "subtitle",
                "badge_label",
                "x_axis_label",
                "y_axis_label",
                "color_hex",
                "chart_type",
            ):
                if k in chart_data:
                    setattr(chart, k, chart_data[k])
            if "points" in chart_data:
                ObsPolicyChartPoint.query.filter_by(chart_id=chart.id).delete()
                for i, pt in enumerate(chart_data["points"] or []):
                    if not pt.get("label"):
                        continue
                    db.session.add(
                        ObsPolicyChartPoint(
                            chart_id=chart.id,
                            label=str(pt["label"]),
                            value_numeric=pt.get("value_numeric", 0),
                            sort_order=int(pt.get("sort_order") or i),
                        )
                    )

    if "regional" in data:
        save_regional_workspace(p.id, data["regional"] or {})

    if "documents" in data:
        from app.services.observatoire_flexible import save_policy_documents

        save_policy_documents(p.id, data.get("documents") or [])

    from app.models.observatoire import (
        OBS_INDICATOR_STATUS_IN_REVIEW,
        OBS_INDICATOR_STATUS_REJECTED,
    )

    was_rejected = p.workflow_status == OBS_INDICATOR_STATUS_REJECTED
    content_err = on_content_saved(p, actor, data)
    if content_err:
        return content_err

    from app.services.obs_policy_history_service import (
        content_changed_fields,
        content_field_labels,
    )

    changed = content_changed_fields(data)
    write_audit_log(
        actor.id,
        "update",
        "obs_policy",
        str(p.id),
        obs_audit_meta(
            action="content",
            slug=p.slug,
            title=p.title,
            documents_updated="documents" in data,
            workflow_status=p.workflow_status,
            changed_fields=changed,
            changed_field_labels=content_field_labels(changed),
        ),
    )
    if was_rejected and p.workflow_status == OBS_INDICATOR_STATUS_IN_REVIEW:
        write_audit_log(
            actor.id,
            "submitted",
            "obs_policy",
            str(p.id),
            obs_audit_meta(
                action="submit",
                workflow_status=p.workflow_status,
                slug=p.slug,
                title=p.title,
                after_rejection=True,
            ),
        )
    db.session.commit()
    return jsonify(policy_admin_detail(p.id))


@obs_admin_bp.post("/policies/<int:policy_id>/documents/upload")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR)
def upload_policy_document_file(policy_id):
    """Téléversement PDF (avant enregistrement de l'indicateur)."""
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    p = obs_indicator_for_actor(actor, policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    write_err = assert_can_write(p, actor)
    if write_err:
        return write_err
    upload = request.files.get("file")
    try:
        from app.services.obs_document_storage import save_pdf_upload

        meta = save_pdf_upload(policy_id, upload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    write_audit_log(actor.id, "create", "obs_policy_document_file", str(policy_id), meta, commit=True)
    return jsonify(meta), 201


@obs_admin_bp.post("/policies/<int:policy_id>/acknowledge-rejection")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR)
def acknowledge_rejection(policy_id):
    """Créateur ouvre la correction → retire sa notification de rejet."""
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    p = obs_indicator_for_actor(actor, policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    from app.models.observatoire import OBS_INDICATOR_STATUS_REJECTED
    from app.security.rbac import is_admin, is_creator

    if p.workflow_status != OBS_INDICATOR_STATUS_REJECTED:
        return jsonify({"ok": True, "resolved": False})
    if is_creator(actor) and p.created_by_user_id != actor.id and not is_admin(actor):
        return forbidden()
    resolve_pending_notifications_for_recipient(
        entity_type_obs_indicateur(),
        p.id,
        actor.id,
        actor_user_id=actor.id,
    )
    write_audit_log(
        actor.id,
        "update",
        "obs_policy",
        str(p.id),
        obs_audit_meta(action="acknowledge_rejection", slug=p.slug, title=p.title),
        commit=True,
    )
    return jsonify({"ok": True, "resolved": True})


@obs_admin_bp.post("/policies/<int:policy_id>/submit")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR)
def submit_policy(policy_id):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    p = obs_indicator_for_actor(actor, policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    err = submit_indicator_for_review(p, actor)
    if err:
        return err
    write_audit_log(
        actor.id,
        "submitted",
        "obs_policy",
        str(p.id),
        obs_audit_meta(
            action="submit",
            workflow_status=p.workflow_status,
            slug=p.slug,
            title=p.title,
        ),
    )
    db.session.commit()
    return jsonify(policy_admin_detail(p.id))


@obs_admin_bp.post("/policies/<int:policy_id>/decision")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.VALIDATOR)
def decide_policy(policy_id):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    p = obs_indicator_for_actor(actor, policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    data = request.get_json(force=True) or {}
    status = (data.get("status") or "").strip()
    rejection_reason = data.get("rejection_reason") or data.get("reason")
    err = decide_indicator(
        p,
        actor,
        status=status,
        rejection_reason=rejection_reason,
    )
    if err:
        return err
    audit_action = "accepted" if status in ("validated", "accepted") else "rejected"
    reason_clean = (rejection_reason or "").strip() or None
    write_audit_log(
        actor.id,
        audit_action,
        "obs_policy",
        str(p.id),
        obs_audit_meta(
            action="decision",
            status=status,
            slug=p.slug,
            title=p.title,
            workflow_status=p.workflow_status,
            rejection_reason=reason_clean if audit_action == "rejected" else None,
        ),
    )
    db.session.commit()
    return jsonify(policy_admin_detail(p.id))


@obs_admin_bp.post("/policies/<int:policy_id>/publish")
@jwt_required()
@role_required(RoleName.ADMIN)
def publish_policy(policy_id):
    """Admin : publier / dépublier sur le portail public (après prévisualisation côté UI)."""
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    p = ObsPolicy.query.get(policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    data = request.get_json(force=True) or {}
    publish = data.get("publish")
    if publish is None:
        publish = True
    err = publish_indicator(p, actor, publish=bool(publish))
    if err:
        return err
    write_audit_log(
        actor.id,
        "published" if publish else "unpublished",
        "obs_policy",
        str(p.id),
        obs_audit_meta(
            action="publish" if publish else "unpublish",
            slug=p.slug,
            title=p.title,
            workflow_status=p.workflow_status,
        ),
    )
    db.session.commit()
    return jsonify(policy_admin_detail(p.id))


@obs_admin_bp.patch("/policies/<int:policy_id>")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR)
def patch_policy(policy_id):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    p = obs_indicator_for_actor(actor, policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    write_err = assert_can_write(p, actor)
    if write_err:
        return write_err
    data = request.get_json(force=True) or {}
    if data.get("archive") or data.get("restore"):
        return jsonify({"error": "L'archivage n'est plus disponible pour les indicateurs."}), 400
    write_audit_log(actor.id, "update", "obs_policy", str(p.id), _policy_meta(p))
    db.session.commit()
    return jsonify(_policy_list_row(p))


@obs_admin_bp.delete("/policies/<int:policy_id>")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR)
def delete_policy_route(policy_id):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.observatoire_service import delete_policy

    p = obs_indicator_for_actor(actor, policy_id)
    if not p:
        return jsonify({"error": "Introuvable"}), 404
    del_err = assert_can_delete(p, actor)
    if del_err:
        return del_err
    try:
        ok = delete_policy(policy_id)
    except ValueError as e:
        return jsonify({"error": str(e)}), 409
    if not ok:
        return jsonify({"error": "Introuvable"}), 404
    write_audit_log(actor.id, "delete", "obs_policy", str(policy_id), _policy_meta(p))
    db.session.commit()
    return jsonify({"ok": True})


def _year_row(r: ObsReferenceYear, *, usage=None):
    from app.services.observatoire_service import _reference_year_row

    return _reference_year_row(r, usage=usage)


# --- Reference years ---


@obs_admin_bp.get("/reference-years")
@jwt_required()
@role_required(RoleName.ADMIN, RoleName.CREATOR, RoleName.VALIDATOR)
def admin_years():
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.observatoire_service import list_reference_years

    rows = list_reference_years()
    db.session.commit()
    return jsonify(rows)


@obs_admin_bp.get("/reference-years/<int:year_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def get_reference_year(year_id):
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.observatoire_service import reference_year_usage

    r = ObsReferenceYear.query.get_or_404(year_id)
    return jsonify(_year_row(r, usage=reference_year_usage(year_id)))


@obs_admin_bp.post("/reference-years")
@jwt_required()
@role_required(RoleName.ADMIN)
def create_reference_year():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.observatoire_service import create_reference_year as svc_create

    data = request.get_json(force=True) or {}
    try:
        year = int(data.get("year"))
    except (TypeError, ValueError):
        return jsonify({"error": "Année requise (nombre entier)"}), 400
    try:
        row = svc_create(
            year=year,
            is_default=bool(data.get("is_default")),
        )
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    write_audit_log(actor.id, "create", "obs_reference_year", str(row["id"]), {"year": year})
    db.session.commit()
    return jsonify(row), 201


@obs_admin_bp.patch("/reference-years/<int:year_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def patch_reference_year(year_id):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.observatoire_service import update_reference_year

    data = request.get_json(force=True) or {}
    try:
        row = update_reference_year(year_id, data)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    if not row:
        return jsonify({"error": "Introuvable"}), 404
    write_audit_log(actor.id, "update", "obs_reference_year", str(year_id), obs_audit_meta(year=row.get("year")))
    db.session.commit()
    return jsonify(row)


@obs_admin_bp.delete("/reference-years/<int:year_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def delete_reference_year_route(year_id):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.observatoire_service import delete_reference_year

    r = ObsReferenceYear.query.get(year_id)
    try:
        ok = delete_reference_year(year_id)
    except ValueError as e:
        return jsonify({"error": str(e)}), 409
    if not ok:
        return jsonify({"error": "Introuvable"}), 404
    write_audit_log(
        actor.id,
        "delete",
        "obs_reference_year",
        str(year_id),
        obs_audit_meta(year=r.year if r else None),
    )
    db.session.commit()
    return jsonify({"ok": True})


# --- Actualités & ressources (landing page) ---


def _optional_multipart_file(key: str):
    upload = request.files.get(key)
    if upload is None or not (upload.filename or "").strip():
        return None
    return upload


@obs_admin_bp.get("/portal-news")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_portal_news_route():
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.obs_portal_news_service import list_admin_news

    return jsonify(list_admin_news())


@obs_admin_bp.get("/portal-news/<int:item_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def get_portal_news_route(item_id):
    _, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.obs_portal_news_service import get_admin_news

    row = get_admin_news(item_id)
    if not row:
        return jsonify({"error": "Introuvable"}), 404
    return jsonify(row)


@obs_admin_bp.post("/portal-news")
@jwt_required()
@role_required(RoleName.ADMIN)
def create_portal_news_route():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.obs_portal_news_service import create_news_item

    try:
        row = create_news_item(
            title=request.form.get("title"),
            published_on=request.form.get("published_on"),
            resource_type=request.form.get("resource_type"),
            external_url=request.form.get("external_url"),
            image_file=_optional_multipart_file("image"),
            document_file=_optional_multipart_file("document"),
        )
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    write_audit_log(actor.id, "create", "obs_portal_news", str(row["id"]), {"title": row["title"]}, commit=True)
    return jsonify(row), 201


@obs_admin_bp.patch("/portal-news/<int:item_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def update_portal_news_route(item_id):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.obs_portal_news_service import update_news_item

    try:
        row = update_news_item(
            item_id,
            title=request.form.get("title"),
            published_on=request.form.get("published_on"),
            resource_type=request.form.get("resource_type"),
            external_url=request.form.get("external_url"),
            image_file=_optional_multipart_file("image"),
            document_file=_optional_multipart_file("document"),
            clear_document=request.form.get("clear_document") == "1",
        )
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    write_audit_log(
        actor.id,
        "update",
        "obs_portal_news",
        str(item_id),
        obs_audit_meta(title=row.get("title")),
        commit=True,
    )
    return jsonify(row)


@obs_admin_bp.delete("/portal-news/<int:item_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def delete_portal_news_route(item_id):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.obs_portal_news_service import delete_news_item
    from app.models.observatoire import ObsPortalNewsItem

    item = ObsPortalNewsItem.query.get(item_id)
    if not delete_news_item(item_id):
        return jsonify({"error": "Introuvable"}), 404
    write_audit_log(
        actor.id,
        "delete",
        "obs_portal_news",
        str(item_id),
        obs_audit_meta(title=item.title if item else None),
        commit=True,
    )
    return jsonify({"ok": True})


@obs_admin_bp.get("/page-content")
@jwt_required()
@role_required(RoleName.ADMIN)
def admin_page_content_catalog():
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.obs_portal_content_service import serialize_admin_catalog

    return jsonify(serialize_admin_catalog())


@obs_admin_bp.get("/page-content/<page_key>")
@jwt_required()
@role_required(RoleName.ADMIN)
def admin_page_content_get(page_key):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.models.observatoire import ObsPortalPageContent
    from app.services.obs_portal_content_service import PAGE_KEYS, PAGE_LABELS, get_page_content

    if page_key not in PAGE_KEYS:
        return jsonify({"error": "Page introuvable"}), 404
    row = ObsPortalPageContent.query.filter_by(page_key=page_key).first()
    return jsonify(
        {
            "page_key": page_key,
            "label": PAGE_LABELS[page_key],
            "content": get_page_content(page_key),
            "updated_at": row.updated_at.isoformat() if row else None,
        }
    )


@obs_admin_bp.put("/page-content/<page_key>")
@jwt_required()
@role_required(RoleName.ADMIN)
def admin_page_content_put(page_key):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.obs_portal_content_service import PAGE_KEYS, PAGE_LABELS, save_page_content

    if page_key not in PAGE_KEYS:
        return jsonify({"error": "Page introuvable"}), 404
    payload = request.get_json(silent=True) or {}
    content_payload = payload.get("content") if isinstance(payload.get("content"), dict) else payload
    try:
        saved = save_page_content(page_key, content_payload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    write_audit_log(
        actor.id,
        "update",
        "obs_portal_page_content",
        page_key,
        obs_audit_meta(page_key=page_key, label=PAGE_LABELS[page_key]),
        commit=True,
    )
    return jsonify({"page_key": page_key, "content": saved})


@obs_admin_bp.post("/page-content/<page_key>/assets/<asset_key>")
@jwt_required()
@role_required(RoleName.ADMIN)
def admin_page_content_upload_asset(page_key, asset_key):
    actor, blocked = _actor_ok()
    if blocked:
        return blocked
    from app.services.obs_portal_content_service import (
        PAGE_KEYS,
        PAGE_LABELS,
        upload_page_content_asset,
    )

    if page_key not in PAGE_KEYS:
        return jsonify({"error": "Page introuvable"}), 404
    upload = request.files.get("file")
    if upload is None or not (upload.filename or "").strip():
        return jsonify({"error": "Fichier image requis"}), 400
    try:
        saved = upload_page_content_asset(page_key, asset_key, upload)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    write_audit_log(
        actor.id,
        "update",
        "obs_portal_page_content_asset",
        f"{page_key}:{asset_key}",
        obs_audit_meta(page_key=page_key, label=PAGE_LABELS[page_key], asset_key=asset_key),
        commit=True,
    )
    return jsonify({"page_key": page_key, "asset_key": asset_key, "content": saved})
