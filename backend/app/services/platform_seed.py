"""Seed unique plateforme — utilisateurs, départements, CMS (PNE), CNCPP."""

from __future__ import annotations

from datetime import date, datetime, timezone

from app.data.platform_seed_data import (
    DEMO_MINISTRY_USER_TRIO,
    MINISTERE_EAU,
    MINISTERE_FINANCES,
    MINISTERE_SANTE,
    MOROCCAN_MINISTRIES,
    ministry_abbr,
    MINISTRY_ICONS,
    OBS_DOMAINS,
    OBS_DOMAIN_LABEL,
    OBS_DOMAIN_SLUG,
    POLITIQUE_PNE_SLUG,
    POLITIQUE_PNE_TITLE,
    PORTAL_NEWS,
    PNE_CARTOGRAPHY,
    PNE_INTERDEPENDENCE,
    PNE_RISKS,
    PNE_STAKEHOLDER_RINGS,
    REFERENCE_YEARS,
    SEED_POLICIES,
    STAKEHOLDER_DESCRIPTIONS,
    cartography_for_domain,
    cncpp_submission_payloads,
    interdependence_entries_for_policy,
    risk_entries_for_policy,
    stakeholder_entries_for_policy,
)
from app.extensions import bcrypt, db
from app.models import (
    ChecklistAdoptionSubmission,
    Department,
    EvaluationNoteSubmission,
    FormalisationSubmission,
    InterdependanceSubmission,
    PartiePrenanteSubmission,
    PolitiquePublique,
    ProblematiqueSubmission,
    RisqueSubmission,
    Role,
    RoleName,
    User,
    ValidationCadrageSubmission,
)
from app.models.observatoire import (
    ObsCartographyNode,
    ObsDomain,
    ObsMinistry,
    ObsPolicy,
    ObsPolicyInterdependenceEntry,
    ObsPolicyRiskEntry,
    ObsPolicyStakeholderEntry,
    ObsPortalNewsItem,
    ObsReferenceYear,
)
from app.services.obs_interdependence_service import save_interdependence_entries
from app.services.obs_risk_service import save_risk_data
from app.services.obs_seed import seed_obs_policies_catalog, seed_pne_public_demo
from app.services.obs_stakeholder_service import save_stakeholder_data
from app.services.observatoire_service import slugify

DEFAULT_DEMO_PASSWORD = "Password123!"


def seed_roles() -> None:
    for role_name in [r.value for r in RoleName]:
        role = Role.query.filter_by(name=role_name).first()
        if not role:
            role = Role(name=role_name, description=f"Rôle {role_name}")
            db.session.add(role)
        else:
            role.description = role.description or f"Rôle {role_name}"
    db.session.flush()


def seed_departments() -> int:
    """Départements = ministères marocains (nom complet + abréviation)."""
    count = 0
    for name in MOROCCAN_MINISTRIES:
        abbr = ministry_abbr(name)[:16]
        row = Department.query.filter_by(name=name).first()
        if not row:
            db.session.add(Department(name=name, abbr=abbr))
            count += 1
        else:
            row.abbr = abbr
    db.session.flush()
    db.session.commit()
    return count


def seed_reference_data() -> None:
    seed_roles()
    seed_departments()


def _upsert_user(
    *,
    username: str,
    email: str,
    role_name: str,
    dept_id: int,
    password_hash: str,
    reset: bool,
) -> str:
    roles = {r.name: r.id for r in Role.query.all()}
    existing = User.query.filter_by(username=username).first()
    if existing:
        if reset:
            existing.password_hash = password_hash
            existing.email = email
            existing.role_id = roles[role_name]
            existing.department_id = dept_id
            existing.is_active = True
            return "updated"
        return "skipped"
    db.session.add(
        User(
            username=username,
            email=email,
            password_hash=password_hash,
            role_id=roles[role_name],
            department_id=dept_id,
            is_active=True,
        )
    )
    return "created"


def seed_demo_users(*, password: str = DEFAULT_DEMO_PASSWORD, reset: bool = False) -> dict:
    """
    Utilisateurs démo :
    - superadmin (ADMIN, Finances)
    - pour 4 ministères : admin_*, creator_*, validator_*
    - alias legacy creator_finance / validator_finance → Eau
    """
    seed_reference_data()
    ph = bcrypt.generate_password_hash(password).decode("utf-8")
    created, updated, skipped = [], [], []

    finances = Department.query.filter_by(name=MINISTERE_FINANCES).first()
    if not finances:
        raise RuntimeError("Ministères de référence introuvables — exécutez seed_reference_data.")

    for username, email, role_name, dept_id in (
        ("superadmin", "superadmin@test.local", RoleName.ADMIN.value, finances.id),
        ("admin", "admin@test.local", RoleName.ADMIN.value, finances.id),
    ):
        status = _upsert_user(
            username=username,
            email=email,
            role_name=role_name,
            dept_id=dept_id,
            password_hash=ph,
            reset=reset,
        )
        (created if status == "created" else updated if status == "updated" else skipped).append(username)

    for trio in DEMO_MINISTRY_USER_TRIO:
        dept = Department.query.filter_by(name=trio["ministry"]).first()
        if not dept:
            continue
        key = trio["key"]
        for suffix, role_name in (
            ("admin", RoleName.ADMIN.value),
            ("creator", RoleName.CREATOR.value),
            ("validator", RoleName.VALIDATOR.value),
        ):
            username = f"{suffix}_{key}"
            email = f"{username}@test.local"
            status = _upsert_user(
                username=username,
                email=email,
                role_name=role_name,
                dept_id=dept.id,
                password_hash=ph,
                reset=reset,
            )
            (created if status == "created" else updated if status == "updated" else skipped).append(username)

    eau = Department.query.filter_by(name=MINISTERE_EAU).first()
    if eau:
        for legacy, role_name in (
            ("creator_finance", RoleName.CREATOR.value),
            ("validator_finance", RoleName.VALIDATOR.value),
        ):
            status = _upsert_user(
                username=legacy,
                email=f"{legacy}@test.local",
                role_name=role_name,
                dept_id=eau.id,
                password_hash=ph,
                reset=reset,
            )
            (created if status == "created" else updated if status == "updated" else skipped).append(legacy)

    sante = Department.query.filter_by(name=MINISTERE_SANTE).first()
    if sante:
        status = _upsert_user(
            username="validator_health",
            email="validator_health@test.local",
            role_name=RoleName.VALIDATOR.value,
            dept_id=sante.id,
            password_hash=ph,
            reset=reset,
        )
        username = "validator_health"
        (created if status == "created" else updated if status == "updated" else skipped).append(username)

    db.session.commit()
    return {"created": created, "updated": updated, "skipped": skipped}


def _upsert_obs_domains(*, force: bool = False) -> list[ObsDomain]:
    from app.models import Department

    default_dept = Department.query.filter_by(is_archived=False).order_by(Department.id).first()
    if not default_dept:
        return []
    rows = []
    for spec in OBS_DOMAINS:
        row = ObsDomain.query.filter_by(slug=spec["slug"]).first()
        if not row:
            row = ObsDomain(
                slug=spec["slug"],
                label=spec["label"],
                icon_key=spec["icon_key"],
                intro_short=spec["intro_short"],
                department_id=default_dept.id,
            )
            db.session.add(row)
        else:
            row.label = spec["label"]
            row.icon_key = spec["icon_key"]
            row.intro_short = spec["intro_short"] or row.intro_short
            if row.department_id is None:
                row.department_id = default_dept.id
        rows.append(row)
    db.session.flush()
    return rows


def _upsert_obs_ministries(*, force: bool = False) -> int:
    count = 0
    for i, label in enumerate(MOROCCAN_MINISTRIES):
        slug = slugify(label)[:64]
        abbr = ministry_abbr(label)[:16]
        icon = MINISTRY_ICONS[i % len(MINISTRY_ICONS)]
        row = ObsMinistry.query.filter_by(slug=slug).first()
        if not row:
            row = ObsMinistry(slug=slug, abbr=abbr, label=label, icon_key=icon)
            db.session.add(row)
            count += 1
        else:
            row.label = label
            row.abbr = abbr
            row.icon_key = icon
    db.session.flush()
    return count


def _upsert_reference_years() -> None:
    for y in REFERENCE_YEARS:
        row = ObsReferenceYear.query.filter_by(year=y).first()
        if not row:
            row = ObsReferenceYear(year=y, is_default=(y == 2024))
            db.session.add(row)
        else:
            row.is_default = y == 2024
    db.session.flush()


def _save_cartography_nodes(obs_domain_id: int, nodes: list[dict], parent_id: int | None) -> None:
    for spec in nodes:
        row = ObsCartographyNode(
            obs_domain_id=obs_domain_id,
            parent_id=parent_id,
            label=spec["label"],
        )
        db.session.add(row)
        db.session.flush()
        children = spec.get("children") or []
        if children and isinstance(children[0], str):
            children = [{"label": c} for c in children]
        _save_cartography_nodes(obs_domain_id, children, row.id)


def _flagship_policy_title_for_domain(domain_slug: str) -> str:
    for spec in SEED_POLICIES:
        if spec["domain_slug"] == domain_slug:
            return spec["title"]
    return f"Politique phare — {domain_slug}"


def _seed_cartography_for_domain(domain: ObsDomain, *, force: bool = False) -> dict:
    existing = ObsCartographyNode.query.filter_by(obs_domain_id=domain.id, parent_id=None).count()
    if existing > 0 and not force:
        return {"domain_slug": domain.slug, "skipped": True}

    if force and existing > 0:
        ObsCartographyNode.query.filter_by(obs_domain_id=domain.id).delete()
        db.session.flush()

    if domain.slug == OBS_DOMAIN_SLUG:
        nodes = PNE_CARTOGRAPHY
    else:
        nodes = cartography_for_domain(domain.label, _flagship_policy_title_for_domain(domain.slug))

    _save_cartography_nodes(domain.id, nodes, None)
    db.session.flush()
    return {"domain_slug": domain.slug, "roots": len(nodes)}


def _seed_all_cartography(*, force: bool = False) -> list[dict]:
    results = []
    for domain in ObsDomain.query.order_by(ObsDomain.label).all():
        results.append(_seed_cartography_for_domain(domain, force=force))
    return results


def _seed_portal_news(*, force: bool = False) -> dict:
    title = PORTAL_NEWS["title"]
    existing = ObsPortalNewsItem.query.filter_by(title=title).first()
    if existing and not force:
        return {"skipped": True, "id": existing.id}

    if existing and force:
        db.session.delete(existing)
        db.session.flush()

    item = ObsPortalNewsItem(
        title=title,
        published_on=date(2024, 3, 15),
        image_path="portal-news/seed/pne-cover.jpg",
        image_file_name="pne-cover.jpg",
        resource_type=PORTAL_NEWS["resource_type"],
        external_url=PORTAL_NEWS["external_url"],
    )
    db.session.add(item)
    db.session.flush()
    return {"id": item.id, "title": title}


def _pne_stakeholder_entries() -> list[dict]:
    stakeholder_entries = []
    sort = 0
    for ring_level in (1, 2, 3, 4):
        for code in PNE_STAKEHOLDER_RINGS.get(ring_level, []):
            stakeholder_entries.append(
                {
                    "ringLevel": ring_level,
                    "actorCode": code,
                    "description": STAKEHOLDER_DESCRIPTIONS.get(code),
                    "sortOrder": sort,
                }
            )
            sort += 1
    return stakeholder_entries


def _seed_policy_matrices(policy: ObsPolicy, *, force: bool = False, index: int = 0) -> dict:
    peer_titles = [p["title"] for p in SEED_POLICIES if p["slug"] != policy.slug]

    if policy.slug == POLITIQUE_PNE_SLUG:
        interdependence = PNE_INTERDEPENDENCE
        stakeholders = _pne_stakeholder_entries()
        risks = PNE_RISKS
    else:
        interdependence = interdependence_entries_for_policy(
            policy.title, index=index, peer_titles=peer_titles
        )
        stakeholders = stakeholder_entries_for_policy()
        risks = risk_entries_for_policy(index=index)

    if force or not ObsPolicyInterdependenceEntry.query.filter_by(obs_policy_id=policy.id).first():
        save_interdependence_entries(policy.id, interdependence)

    if force or not ObsPolicyStakeholderEntry.query.filter_by(obs_policy_id=policy.id).first():
        save_stakeholder_data(policy.id, stakeholders)

    if force or not ObsPolicyRiskEntry.query.filter_by(obs_policy_id=policy.id).first():
        save_risk_data(policy.id, risks)

    return {
        "policy_slug": policy.slug,
        "interdependence": len(interdependence),
        "stakeholders": len(stakeholders),
        "risks": len(risks),
    }


def _seed_all_policy_matrices(*, force: bool = False) -> list[dict]:
    results = []
    policies = ObsPolicy.query.order_by(ObsPolicy.id).all()
    for i, policy in enumerate(policies):
        results.append(_seed_policy_matrices(policy, force=force, index=i))
    db.session.commit()
    return results


def seed_observatoire(*, force: bool = False) -> dict:
    _upsert_reference_years()
    domains = _upsert_obs_domains(force=force)
    ministries = _upsert_obs_ministries(force=force)
    db.session.commit()

    pne_result = seed_pne_public_demo()
    catalog = seed_obs_policies_catalog()
    carto = _seed_all_cartography(force=force)
    news = _seed_portal_news(force=force)
    matrices = _seed_all_policy_matrices(force=force)

    return {
        "domains": [d.slug for d in domains],
        "ministries_upserted": ministries,
        "pne": pne_result,
        "policies_catalog": catalog,
        "cartography": carto,
        "news": news,
        "matrices": matrices,
    }


def _creator_for_ministry(ministry_name: str) -> User | None:
    for trio in DEMO_MINISTRY_USER_TRIO:
        if trio["ministry"] == ministry_name:
            user = User.query.filter_by(username=f"creator_{trio['key']}").first()
            if user:
                return user
    dept = Department.query.filter_by(name=ministry_name).first()
    creator_role = Role.query.filter_by(name=RoleName.CREATOR.value).first()
    if not dept or not creator_role:
        return None
    return User.query.filter_by(
        department_id=dept.id, role_id=creator_role.id, is_active=True
    ).first()


def _get_or_create_creator_for_ministry(ministry_name: str, *, password_hash: str) -> User | None:
    """Créateur du ministère — crée un compte CREATOR dédié si le trio démo n'existe pas."""
    user = _creator_for_ministry(ministry_name)
    if user:
        return user
    dept = Department.query.filter_by(name=ministry_name).first()
    creator_role = Role.query.filter_by(name=RoleName.CREATOR.value).first()
    if not dept or not creator_role:
        return None
    username = f"creator_{slugify(ministry_name)[:28]}"
    existing = User.query.filter_by(username=username).first()
    if existing:
        return existing
    user = User(
        username=username,
        email=f"{username}@test.local",
        password_hash=password_hash,
        role_id=creator_role.id,
        department_id=dept.id,
        is_active=True,
    )
    db.session.add(user)
    db.session.flush()
    return user


def _domain_label_for_slug(domain_slug: str) -> str:
    for spec in OBS_DOMAINS:
        if spec["slug"] == domain_slug:
            return spec["label"]
    return OBS_DOMAIN_LABEL


def seed_cncpp(*, force: bool = False, password: str = DEFAULT_DEMO_PASSWORD) -> dict:
    """Politiques CNCPP + soumissions avec payloads complets (une par fiche seed)."""
    ph = bcrypt.generate_password_hash(password).decode("utf-8")
    policies_created = 0
    submissions_created = 0
    results = []

    specs: list[tuple[type, str, str]] = [
        (ProblematiqueSubmission, "problematiques", "validated"),
        (InterdependanceSubmission, "interdependances", "validated"),
        (PartiePrenanteSubmission, "parties_prenantes", "in_review"),
        (RisqueSubmission, "risques", "in_review"),
        (ValidationCadrageSubmission, "validation_cadrage", "validated"),
        (EvaluationNoteSubmission, "evaluation_note", "in_review"),
        (FormalisationSubmission, "formalisation", "rejected"),
        (ChecklistAdoptionSubmission, "checklist_adoption", "validated"),
    ]

    for policy_spec in SEED_POLICIES:
        creator = _get_or_create_creator_for_ministry(policy_spec["ministry"], password_hash=ph)
        if not creator:
            results.append({"title": policy_spec["title"], "skipped": True, "reason": "creator"})
            continue

        dept = creator.department
        title = policy_spec["title"]
        key = slugify(title)
        domain_label = _domain_label_for_slug(policy_spec["domain_slug"])

        pol = PolitiquePublique.query.filter_by(
            department_id=dept.id, canonical_key=key, deleted_at=None
        ).first()
        if not pol:
            pol = PolitiquePublique(
                department_id=dept.id,
                created_by_user_id=creator.id,
                source="autre",
                canonical_key=key,
                referentiel_title=None,
                policy_meta={
                    "intituleSelection": title,
                    "intituleAutre": title,
                    "ministerePorteur": policy_spec["ministry"],
                    "domainePolitique": domain_label,
                    "horizonTemporelDebut": "2020",
                    "horizonTemporelFin": policy_spec.get("horizon", "2030"),
                },
            )
            db.session.add(pol)
            db.session.flush()
            policies_created += 1
        elif force:
            pol.policy_meta = {
                **(pol.policy_meta or {}),
                "intituleSelection": title,
                "ministerePorteur": policy_spec["ministry"],
                "domainePolitique": domain_label,
                "horizonTemporelFin": policy_spec.get("horizon", "2030"),
            }

        payloads = cncpp_submission_payloads(
            title,
            policy_spec["ministry"],
            domain_label,
            domain_slug=policy_spec["domain_slug"],
        )
        pol_subs = 0
        for model, module, status in specs:
            existing = model.query.filter_by(politique_publique_id=pol.id, deleted_at=None).first()
            if existing and not force:
                continue
            if existing and force:
                existing.deleted_at = datetime.now(timezone.utc)
                db.session.flush()
            db.session.add(
                model(
                    politique_publique_id=pol.id,
                    user_id=creator.id,
                    department_id=dept.id,
                    status=status,
                    payload=payloads.get(module, {"history": []}),
                )
            )
            pol_subs += 1
            submissions_created += 1

        results.append(
            {
                "politique_id": pol.id,
                "politique_title": title,
                "submissions_created": pol_subs,
            }
        )

    db.session.commit()
    return {
        "politiques_created": policies_created,
        "submissions_created": submissions_created,
        "policies": results,
    }


def seed_platform(*, force: bool = False, password: str = DEFAULT_DEMO_PASSWORD) -> dict:
    """Point d'entrée unique — référentiels, utilisateurs, CMS, CNCPP."""
    ref_depts = seed_departments()
    users = seed_demo_users(password=password, reset=force)
    obs = seed_observatoire(force=force)
    cncpp = seed_cncpp(force=force, password=password)
    return {
        "ok": True,
        "departments_added": ref_depts,
        "users": users,
        "observatoire": obs,
        "cncpp": cncpp,
        "message": "Seed plateforme Maroc terminé (domaines, fiches, matrices, utilisateurs, CNCPP).",
    }


def seed_default_superadmin(username, email, password, department_name=None):
    seed_reference_data()
    dept_name = department_name or MINISTERE_FINANCES
    department = Department.query.filter_by(name=dept_name).first()
    role = Role.query.filter_by(name=RoleName.ADMIN.value).first()
    existing = User.query.filter_by(username=username).first()
    if existing:
        return existing
    user = User(
        username=username,
        email=email,
        password_hash=bcrypt.generate_password_hash(password).decode("utf-8"),
        role_id=role.id,
        department_id=department.id,
        is_active=True,
    )
    db.session.add(user)
    db.session.commit()
    return user
