"""Helpers partagés — publication CNCPP → outils publics (INT / PP / RSK)."""

from __future__ import annotations

import re
import unicodedata

from app.models.entities import PolitiquePublique
from app.models.observatoire import ObsDomain, ObsPolicy
from app.services.observatoire_service import _active

CNCPP_POLICY_PREFIX = "cncpp-"
INTITULE_AUTRE = "__autre__"


def fold_text(s: str) -> str:
    return (
        unicodedata.normalize("NFD", str(s or ""))
        .encode("ascii", "ignore")
        .decode("ascii")
        .casefold()
        .strip()
    )


def politique_display_title(pol: PolitiquePublique | None) -> str:
    if not pol:
        return "Politique publique"
    pm = pol.policy_meta if isinstance(pol.policy_meta, dict) else {}
    if pm.get("intituleSelection") == INTITULE_AUTRE:
        title = str(pm.get("intituleAutre") or pm.get("intitulePolitique") or "").strip()
    else:
        title = str(pm.get("intituleSelection") or pm.get("intitulePolitique") or "").strip()
    if not title:
        title = str(pol.referentiel_title or "").strip()
    return title or f"Politique #{pol.id}"


def politique_domain(pol: PolitiquePublique | None) -> ObsDomain | None:
    if not pol:
        return None
    if pol.domain_id:
        return ObsDomain.query.get(pol.domain_id)
    pm = pol.policy_meta if isinstance(pol.policy_meta, dict) else {}
    raw = pm.get("domainId") or pm.get("domain_id")
    if raw is None:
        return None
    try:
        return ObsDomain.query.get(int(raw))
    except (TypeError, ValueError):
        return None


def obs_policy_for_politique(politique_id: int | None) -> ObsPolicy | None:
    if not politique_id:
        return None
    return (
        _active(ObsPolicy.query)
        .filter(ObsPolicy.politique_publique_id == politique_id)
        .order_by(ObsPolicy.id.asc())
        .first()
    )


def cncpp_policy_key(submission_id: int) -> str:
    return f"{CNCPP_POLICY_PREFIX}{int(submission_id)}"


def parse_cncpp_policy_key(policy_key) -> int | None:
    s = str(policy_key or "").strip()
    if not s.startswith(CNCPP_POLICY_PREFIX):
        return None
    tail = s[len(CNCPP_POLICY_PREFIX) :]
    if not re.fullmatch(r"\d+", tail):
        return None
    return int(tail)


def load_politique(politique_id: int | None) -> PolitiquePublique | None:
    if not politique_id:
        return None
    return PolitiquePublique.query.filter_by(id=politique_id, deleted_at=None).first()


def serialize_cms_policy_option(p: ObsPolicy) -> dict:
    return {"id": p.id, "slug": p.slug, "title": p.title, "source": "cms"}


def serialize_cncpp_policy_option(sub_id: int, title: str) -> dict:
    key = cncpp_policy_key(sub_id)
    return {"id": key, "slug": key, "title": title, "source": "cncpp"}


def merge_policy_into_nav(domains_by_id: dict[int, dict], domain: ObsDomain, policy_opt: dict) -> None:
    bucket = domains_by_id.get(domain.id)
    if not bucket:
        bucket = {
            "id": domain.slug,
            "slug": domain.slug,
            "obsDomainId": domain.id,
            "label": domain.label,
            "policies": [],
            "_policy_keys": set(),
        }
        domains_by_id[domain.id] = bucket
    key = str(policy_opt["id"])
    if key in bucket["_policy_keys"]:
        return
    bucket["_policy_keys"].add(key)
    bucket["policies"].append(policy_opt)


def finalize_nav_domains(domains_by_id: dict[int, dict]) -> list[dict]:
    domains_out = []
    for bucket in sorted(domains_by_id.values(), key=lambda x: (x.get("label") or "").casefold()):
        policies = bucket["policies"]
        if not policies:
            continue
        domains_out.append(
            {
                "id": bucket["id"],
                "slug": bucket["slug"],
                "obsDomainId": bucket["obsDomainId"],
                "label": bucket["label"],
                "policies": policies,
            }
        )
    return domains_out


def implication_to_ring_level(raw) -> int | None:
    """Cocréer→1 … Informer→4 (anneaux portail)."""
    s = fold_text(raw)
    if not s:
        return None
    if s.isdigit():
        n = int(s)
        return n if n in (1, 2, 3, 4) else None
    # Libellés CMS / CNCPP
    if "cocreer" in s or s in ("1", "ring1", "primaire", "primarie"):
        return 1
    if "concerter" in s or s in ("2", "ring2", "secondaire"):
        return 2
    if "consulter" in s or s in ("3", "ring3", "tertiaire"):
        return 3
    if "informer" in s or s in ("4", "ring4", "outer", "externe"):
        return 4
    return None


def risk_level_to_int(raw) -> int | None:
    """Faible / Modéré / Substantiel / Élevé → 1–4 (impact ou probabilité)."""
    s = fold_text(raw)
    if not s:
        return None
    if s.isdigit():
        n = int(s)
        return n if n in (1, 2, 3, 4) else None
    # Probabilité en langage courant (données seed / legacy)
    if "tres probable" in s or "quasi certain" in s:
        return 4
    if "peu probable" in s:
        return 2
    if "improbable" in s or "rare" in s:
        return 1
    if s == "probable" or (s.endswith("probable") and "tres" not in s and "peu" not in s):
        return 3
    # Échelle CNCPP / CMS
    if "faible" in s or s in ("f", "low"):
        return 1
    if "modere" in s or s in ("m", "medium"):
        return 2
    if "substantiel" in s or s in ("s",):
        return 3
    if "eleve" in s or s in ("e", "high"):
        return 4
    return None


def prefer_cncpp_nav_defaults(domains_out: list[dict]) -> tuple:
    """Si des politiques CNCPP publiées existent, les sélectionner par défaut."""
    default_domain_id = domains_out[0]["id"] if domains_out else None
    default_policy_id = (
        domains_out[0]["policies"][0]["id"] if domains_out and domains_out[0]["policies"] else None
    )
    for d in domains_out:
        for p in d.get("policies") or []:
            pid = p.get("id")
            if p.get("source") == "cncpp" or str(pid).startswith(CNCPP_POLICY_PREFIX):
                return d["id"], pid
    return default_domain_id, default_policy_id
