"""CMS contenu éditorial du portail public (pages statiques)."""

from __future__ import annotations

import copy
from typing import Any

from app.extensions import db
from app.models.observatoire import ObsPortalPageContent, _utcnow
from app.services.obs_cartography_constants import CARTOGRAPHY_STATIC_CONFIG
from app.services.obs_interdependence_constants import INTERDEPENDENCE_STATIC_CONFIG
from app.services.obs_risk_constants import RISK_STATIC_CONFIG
from app.services.obs_stakeholder_constants import STAKEHOLDER_STATIC_CONFIG

PAGE_LABELS = {
    "navbar": "Barre de navigation",
    "home": "Page d'accueil",
    "domaines": "Page domaines",
    "ministeres": "Page ministères",
    "cartographie": "Outil cartographie",
    "interdependances": "Outil interdépendances",
    "parties-prenantes": "Outil parties prenantes",
    "risques": "Outil matrice risques",
    "risques": "Outil matrice risques",
}

PAGE_KEYS = frozenset(PAGE_LABELS.keys())

# asset_key -> (chemin image dans le JSON, chemin nom de fichier optionnel)
PAGE_CONTENT_ASSETS: dict[str, dict[str, tuple[tuple[str, ...], tuple[str, ...] | None]]] = {
    "navbar": {
        "logo": (("logo_path",), ("logo_file_name",)),
    },
    "home": {
        "hero_background": (("hero", "background_image"), ("hero", "background_file_name")),
        "elearning_background": (("elearning", "background_image"), ("elearning", "background_file_name")),
    },
}


def _get_nested(data: dict, keys: tuple[str, ...]):
    cur = data
    for key in keys:
        if not isinstance(cur, dict):
            return None
        cur = cur.get(key)
    return cur


def _set_nested(data: dict, keys: tuple[str, ...], value) -> None:
    cur = data
    for key in keys[:-1]:
        nxt = cur.get(key)
        if not isinstance(nxt, dict):
            nxt = {}
            cur[key] = nxt
        cur = nxt
    cur[keys[-1]] = value


def list_page_asset_keys(page_key: str) -> list[str]:
    return list(PAGE_CONTENT_ASSETS.get(page_key, {}).keys())


def upload_page_content_asset(page_key: str, asset_key: str, file_storage) -> dict:
    if page_key not in PAGE_KEYS:
        raise KeyError(page_key)
    spec = PAGE_CONTENT_ASSETS.get(page_key, {}).get(asset_key)
    if not spec:
        raise ValueError("Type de fichier non autorisé pour cette page")
    from app.services.obs_portal_content_storage import delete_portal_asset_if_managed, save_portal_content_image

    path_keys, name_keys = spec
    current = get_page_content(page_key)
    old_path = _get_nested(current, path_keys)
    saved = save_portal_content_image(page_key, asset_key, file_storage)
    delete_portal_asset_if_managed(old_path)
    _set_nested(current, path_keys, saved["path"])
    if name_keys:
        _set_nested(current, name_keys, saved["file_name"])
    return save_page_content(page_key, current)


def _home_defaults() -> dict:
    return {
        "hero": {
            "title_lines": [
                "L'Observatoire",
                "des Politiques Publiques",
                "du Royaume du Maroc",
            ],
            "description": (
                "Une plateforme intelligente pour explorer, analyser et piloter les politiques "
                "publiques grâce à des données fiables, des outils avancés et une collaboration "
                "efficace."
            ),
            "buttons": [
                {"label": "Découvrir les politiques", "href": "#vision-wheel"},
                {"label": "Explorer les outils", "href": "#"},
            ],
            "background_image": "",
        },
        "domains": {
            "title": "Explorer par",
            "title_accent": "domaine d'action",
            "description": (
                "Accédez aux politiques publiques structurées autour des {count} grands "
                "domaines prioritaires du Royaume."
            ),
        },
        "vision": {
            "subtitle": "Politiques Publiques",
            "title": "Aperçu des principales",
            "title_accent": "politiques publiques",
            "description": (
                "Les politiques publiques fondées sur les données sont plus efficaces, "
                "plus inclusives et plus durables. Elles permettent au gouvernement "
                "d'être plus agile et mieux préparé aux différentes crises."
            ),
        },
        "how_it_works": {
            "subtitle": "Comment ça fonctionne ?",
            "title": "3 étapes pour des politiques publiques plus impactantes",
            "cards": [
                {
                    "id": "explorer",
                    "number": "1",
                    "title": "Explorer",
                    "description": (
                        "Accédez à l'ensemble des politiques publiques par ministère, "
                        "domaine et thématique."
                    ),
                    "icon_key": "travel_explore",
                },
                {
                    "id": "analyser",
                    "number": "2",
                    "title": "Analyser",
                    "description": (
                        "Utilisez nos outils avancés pour comprendre les impacts, "
                        "les liens et les risques."
                    ),
                    "icon_key": "analytics",
                },
                {
                    "id": "decider",
                    "number": "3",
                    "title": "Décider",
                    "description": (
                        "Prenez des décisions éclairées et pilotez des politiques "
                        "plus efficaces et durables."
                    ),
                    "icon_key": "task_alt",
                },
            ],
        },
        "strategic_tools": {
            "subtitle": "Outils stratégiques",
            "title": "Des outils avancés pour aller plus loin",
            "description": (
                "Exploitez la puissance des données et des outils intelligents pour analyser, "
                "simuler et piloter l'impact de vos politiques publiques."
            ),
            "cards": [
                {
                    "id": "cartographie",
                    "title": "Cartographie des politiques publiques",
                    "description": "Visualisez les politiques sur des cartes interactives et dynamiques.",
                    "href": "/outils/cartographie",
                    "visual": "cartographie",
                },
                {
                    "id": "interdependances",
                    "title": "Analyse des interdépendances",
                    "description": "Comprenez les liens entre les politiques et leurs effets croisés.",
                    "href": "/outils/interdependences",
                    "visual": "interdependances",
                },
                {
                    "id": "parties-prenantes",
                    "title": "Matrice des parties prenantes",
                    "description": "Identifiez les acteurs clés et analysez leur influence et interactions.",
                    "href": "/outils/matrice",
                    "visual": "parties-prenantes",
                },
                {
                    "id": "matrice-risques",
                    "title": "Matrice d'analyse des risques",
                    "description": "Évaluez les risques, priorisez les actions et anticipez les impacts.",
                    "href": "/outils/matrice-risques",
                    "visual": "matrice-risques",
                },
            ],
        },
        "elearning": {
            "title": "E-learning",
            "description": "Développez vos compétences en politiques publiques",
            "button_label": "Découvrir plus",
            "button_href": "/e-learning",
            "background_image": "",
        },
        "news": {
            "title": "Actualités & ressources",
            "description": "Restez informé des dernières nouveautés et publications.",
        },
    }


def _cartographie_defaults() -> dict:
    return {
        "hero_title": CARTOGRAPHY_STATIC_CONFIG["hero_title"],
        "hero_description": CARTOGRAPHY_STATIC_CONFIG["hero_description"],
        "map_title": CARTOGRAPHY_STATIC_CONFIG["map_title"],
        "map_description": CARTOGRAPHY_STATIC_CONFIG["map_description"],
        "guide": {
            "title": "Guide d'Utilisation",
            "items": [
                {
                    "number": "01",
                    "title": "Zoom & Navigation",
                    "description": (
                        "Utilisez la molette de la souris pour zoomer, cliquez-glissez pour "
                        "déplacer la vue. Les boutons +/- et Reset sont disponibles."
                    ),
                },
                {
                    "number": "02",
                    "title": "Explorer les nœuds",
                    "description": "Survolez un nœud pour afficher son libellé et son niveau dans l'arbre.",
                },
                {
                    "number": "03",
                    "title": "Filtrer par domaine",
                    "description": (
                        "Seuls les domaines d'action possédant une cartographie apparaissent dans "
                        "la liste. Le contenu de l'arbre est indépendant des fiches politiques du portail."
                    ),
                },
            ],
        },
    }


def _parties_prenantes_defaults() -> dict:
    return {
        "hero_title": STAKEHOLDER_STATIC_CONFIG["hero_title"],
        "hero_description": STAKEHOLDER_STATIC_CONFIG["hero_description"],
        "chart_title": STAKEHOLDER_STATIC_CONFIG["chart_title"],
        "chart_description": STAKEHOLDER_STATIC_CONFIG["chart_description"],
        "intervention_levels": {
            "title": "Niveaux d'intervention",
            "levels": [
                {"id": "center", "label": "Politique publique", "sublabel": "Objet d'analyse"},
                {"id": "1", "label": "Cocréer", "sublabel": "Partenariat direct"},
                {"id": "2", "label": "Concerter", "sublabel": "Consultation active"},
                {"id": "3", "label": "Consulter", "sublabel": "Collecte d'informations"},
                {"id": "4", "label": "Informer", "sublabel": "Information unilatérale"},
            ],
        },
        "interpretation": {
            "title": "Comment interpréter cette visualisation",
            "intro": (
                "Cette visualisation en anneaux concentriques représente l'écosystème institutionnel "
                "autour d'une politique publique. Chaque niveau indique un degré d'implication différent."
            ),
            "tip": "Survolez les anneaux pour mettre en évidence un niveau d'intervention spécifique",
            "steps": [
                {
                    "label": "Centre",
                    "description": "La politique publique sélectionnée — cœur stratégique de l'analyse",
                },
                {
                    "label": "Cocréer",
                    "description": "Développer et mettre en œuvre conjointement avec la partie prenante.",
                },
                {
                    "label": "Concerter",
                    "description": (
                        "Obtenir l'appui, la validation ou la participation ou l'engagement de la "
                        "partie à faire quelque chose pour réaliser les objectifs de la politique."
                    ),
                },
                {
                    "label": "Consulter",
                    "description": "Demander ou confirmer des informations, collecter les perspectives de la partie.",
                },
                {
                    "label": "Informer",
                    "description": "Partager des informations sur les choix effectués ou les activités, etc.",
                },
            ],
        },
    }


DEFAULT_CONTENT: dict[str, dict] = {
    "navbar": {
        "brand_title": "Data for Public Policy",
        "brand_subtitle": "Strategic Public Policy Intelligence Platform",
        "logo_path": "/ministreinvestissement.jpg",
    },
    "home": _home_defaults(),
    "domaines": {
        "scope_title": "Domaines",
        "scope_title_accent": "d'action",
        "scope_lead": (
            "Explorez les politiques publiques par grand domaine thématique. "
            "Sélectionnez un domaine pour accéder aux fiches associées."
        ),
    },
    "ministeres": {
        "scope_title": "Ministères",
        "scope_title_accent": "partenaires",
        "scope_lead": (
            "Parcourez les politiques publiques par ministère porteur. "
            "Sélectionnez un ministère pour consulter les fiches rattachées."
        ),
    },
    "cartographie": _cartographie_defaults(),
    "interdependances": {
        "hero_title": INTERDEPENDENCE_STATIC_CONFIG["hero_title"],
        "hero_description": INTERDEPENDENCE_STATIC_CONFIG["hero_description"],
        "matrix_title": INTERDEPENDENCE_STATIC_CONFIG["matrix_title"],
        "matrix_description": INTERDEPENDENCE_STATIC_CONFIG["matrix_description"],
    },
    "parties-prenantes": _parties_prenantes_defaults(),
    "risques": {
        "hero_title": RISK_STATIC_CONFIG["hero_title"],
        "hero_description": RISK_STATIC_CONFIG["hero_description"],
    },
}


def _deep_merge(base: dict, override: dict | None) -> dict:
    if not override:
        return copy.deepcopy(base)
    out = copy.deepcopy(base)
    for key, value in override.items():
        if isinstance(value, dict) and isinstance(out.get(key), dict):
            out[key] = _deep_merge(out[key], value)
        else:
            out[key] = value
    return out


def default_content(page_key: str) -> dict:
    if page_key not in PAGE_KEYS:
        raise KeyError(page_key)
    return copy.deepcopy(DEFAULT_CONTENT[page_key])


def _row_for(page_key: str) -> ObsPortalPageContent | None:
    return ObsPortalPageContent.query.filter_by(page_key=page_key).first()


def get_page_content(page_key: str) -> dict:
    if page_key not in PAGE_KEYS:
        raise KeyError(page_key)
    row = _row_for(page_key)
    stored = row.content_json if row and isinstance(row.content_json, dict) else {}
    return _deep_merge(default_content(page_key), stored)


def get_all_page_content() -> dict[str, dict]:
    rows = {r.page_key: r.content_json for r in ObsPortalPageContent.query.all()}
    return {key: _deep_merge(default_content(key), rows.get(key)) for key in sorted(PAGE_KEYS)}


def _trim_cards(cards: list | None, max_items: int) -> list:
    if not isinstance(cards, list):
        return []
    cleaned = []
    for item in cards[:max_items]:
        if isinstance(item, dict):
            cleaned.append(item)
    return cleaned


HOW_IT_WORKS_LEGACY_ICONS = {
    "explorer": "travel_explore",
    "analyser": "analytics",
    "decider": "task_alt",
}


def _sanitize_how_it_works_cards(cards: list | None, base_cards: list) -> list:
    source = cards if isinstance(cards, list) and cards else base_cards
    out = []
    for i, item in enumerate(source[:3]):
        if not isinstance(item, dict):
            item = {}
        base_item = base_cards[i] if i < len(base_cards) else base_cards[0]
        icon_key = str(item.get("icon_key") or "").strip()[:120]
        if not icon_key:
            legacy = str(item.get("icon") or "").strip()
            icon_key = HOW_IT_WORKS_LEGACY_ICONS.get(legacy) or str(base_item.get("icon_key") or "insights").strip()
        out.append(
            {
                "id": str(item.get("id") or base_item.get("id") or f"step-{i + 1}").strip()[:64],
                "number": str(item.get("number") or base_item.get("number") or str(i + 1)).strip()[:8],
                "title": str(item.get("title") or base_item.get("title") or "").strip()[:200],
                "description": str(item.get("description") or base_item.get("description") or "").strip()[:2000],
                "icon_key": icon_key[:120],
            }
        )
    while len(out) < min(3, len(base_cards)):
        out.append(copy.deepcopy(base_cards[len(out)]))
    return out[:3]


def _sanitize_content(page_key: str, payload: dict | None) -> dict:
    if not isinstance(payload, dict):
        raise ValueError("Contenu invalide")
    base = default_content(page_key)
    if page_key == "navbar":
        logo_path = str(payload.get("logo_path") or base["logo_path"]).strip()[:512]
        return {
            "brand_title": str(payload.get("brand_title") or base["brand_title"]).strip()[:255],
            "brand_subtitle": str(payload.get("brand_subtitle") or base["brand_subtitle"]).strip()[:512],
            "logo_path": logo_path,
            "logo_file_name": str(payload.get("logo_file_name") or "").strip()[:255] or None,
        }
    if page_key == "home":
        hero = payload.get("hero") if isinstance(payload.get("hero"), dict) else {}
        buttons = hero.get("buttons") if isinstance(hero.get("buttons"), list) else base["hero"]["buttons"]
        btn_out = []
        for btn in buttons[:2]:
            if not isinstance(btn, dict):
                continue
            btn_out.append(
                {
                    "label": str(btn.get("label") or "").strip()[:120],
                    "href": str(btn.get("href") or "#").strip()[:512],
                }
            )
        while len(btn_out) < 2:
            btn_out.append(copy.deepcopy(base["hero"]["buttons"][len(btn_out)]))
        elearning = _deep_merge(base["elearning"], payload.get("elearning"))
        if isinstance(elearning, dict):
            elearning["background_file_name"] = (
                str(elearning.get("background_file_name") or "").strip()[:255] or None
            )
        return {
            "hero": {
                "title_lines": [
                    str(x).strip()[:200]
                    for x in (hero.get("title_lines") or base["hero"]["title_lines"])[:5]
                    if str(x).strip()
                ] or base["hero"]["title_lines"],
                "description": str(hero.get("description") or base["hero"]["description"]).strip()[:2000],
                "buttons": btn_out,
                "background_image": str(hero.get("background_image") or "").strip()[:512],
                "background_file_name": str(hero.get("background_file_name") or "").strip()[:255] or None,
            },
            "domains": _deep_merge(base["domains"], payload.get("domains")),
            "vision": _deep_merge(base["vision"], payload.get("vision")),
            "how_it_works": {
                "subtitle": str(
                    (payload.get("how_it_works") or {}).get("subtitle") or base["how_it_works"]["subtitle"]
                ).strip()[:255],
                "title": str(
                    (payload.get("how_it_works") or {}).get("title") or base["how_it_works"]["title"]
                ).strip()[:512],
                "cards": _sanitize_how_it_works_cards(
                    (payload.get("how_it_works") or {}).get("cards"),
                    base["how_it_works"]["cards"],
                ),
            },
            "strategic_tools": {
                **_deep_merge(base["strategic_tools"], payload.get("strategic_tools")),
                "cards": _trim_cards(
                    (payload.get("strategic_tools") or {}).get("cards"),
                    4,
                )
                or base["strategic_tools"]["cards"],
            },
            "elearning": elearning,
            "news": _deep_merge(base["news"], payload.get("news")),
        }
    if page_key in ("domaines", "ministeres"):
        return {
            "scope_title": str(payload.get("scope_title") or base["scope_title"]).strip()[:200],
            "scope_title_accent": str(payload.get("scope_title_accent") or base["scope_title_accent"]).strip()[:200],
            "scope_lead": str(payload.get("scope_lead") or base["scope_lead"]).strip()[:2000],
        }
    if page_key == "cartographie":
        guide = payload.get("guide") if isinstance(payload.get("guide"), dict) else {}
        items = guide.get("items") if isinstance(guide.get("items"), list) else base["guide"]["items"]
        guide_items = []
        for item in items[:6]:
            if not isinstance(item, dict):
                continue
            guide_items.append(
                {
                    "number": str(item.get("number") or "").strip()[:8],
                    "title": str(item.get("title") or "").strip()[:200],
                    "description": str(item.get("description") or "").strip()[:2000],
                }
            )
        return {
            "hero_title": str(payload.get("hero_title") or base["hero_title"]).strip()[:512],
            "hero_description": str(payload.get("hero_description") or base["hero_description"]).strip()[:2000],
            "map_title": str(payload.get("map_title") or base["map_title"]).strip()[:255],
            "map_description": str(payload.get("map_description") or base["map_description"]).strip()[:2000],
            "guide": {
                "title": str(guide.get("title") or base["guide"]["title"]).strip()[:255],
                "items": guide_items or base["guide"]["items"],
            },
        }
    if page_key == "interdependances":
        return {
            "hero_title": str(payload.get("hero_title") or base["hero_title"]).strip()[:512],
            "hero_description": str(payload.get("hero_description") or base["hero_description"]).strip()[:2000],
            "matrix_title": str(payload.get("matrix_title") or base["matrix_title"]).strip()[:255],
            "matrix_description": str(payload.get("matrix_description") or base["matrix_description"]).strip()[:2000],
        }
    if page_key == "parties-prenantes":
        levels_block = payload.get("intervention_levels")
        levels_block = levels_block if isinstance(levels_block, dict) else {}
        levels = levels_block.get("levels") if isinstance(levels_block.get("levels"), list) else base["intervention_levels"]["levels"]
        level_out = []
        for item in levels[:6]:
            if not isinstance(item, dict):
                continue
            level_out.append(
                {
                    "id": str(item.get("id") or "").strip()[:32],
                    "label": str(item.get("label") or "").strip()[:120],
                    "sublabel": str(item.get("sublabel") or "").strip()[:255],
                }
            )
        interp = payload.get("interpretation")
        interp = interp if isinstance(interp, dict) else {}
        steps = interp.get("steps") if isinstance(interp.get("steps"), list) else base["interpretation"]["steps"]
        step_out = []
        for item in steps[:8]:
            if not isinstance(item, dict):
                continue
            step_out.append(
                {
                    "label": str(item.get("label") or "").strip()[:120],
                    "description": str(item.get("description") or "").strip()[:2000],
                }
            )
        return {
            "hero_title": str(payload.get("hero_title") or base["hero_title"]).strip()[:512],
            "hero_description": str(payload.get("hero_description") or base["hero_description"]).strip()[:2000],
            "chart_title": str(payload.get("chart_title") or base["chart_title"]).strip()[:255],
            "chart_description": str(payload.get("chart_description") or base["chart_description"]).strip()[:2000],
            "intervention_levels": {
                "title": str(levels_block.get("title") or base["intervention_levels"]["title"]).strip()[:255],
                "levels": level_out or base["intervention_levels"]["levels"],
            },
            "interpretation": {
                "title": str(interp.get("title") or base["interpretation"]["title"]).strip()[:255],
                "intro": str(interp.get("intro") or base["interpretation"]["intro"]).strip()[:2000],
                "tip": str(interp.get("tip") or base["interpretation"]["tip"]).strip()[:512],
                "steps": step_out or base["interpretation"]["steps"],
            },
        }
    if page_key == "risques":
        return {
            "hero_title": str(payload.get("hero_title") or base["hero_title"]).strip()[:512],
            "hero_description": str(payload.get("hero_description") or base["hero_description"]).strip()[:2000],
        }
    raise KeyError(page_key)


def save_page_content(page_key: str, payload: dict | None) -> dict:
    if page_key not in PAGE_KEYS:
        raise KeyError(page_key)
    content = _sanitize_content(page_key, payload)
    row = _row_for(page_key)
    if not row:
        row = ObsPortalPageContent(page_key=page_key, content_json=content)
        db.session.add(row)
    else:
        row.content_json = content
        row.updated_at = _utcnow()
    db.session.commit()
    return content


def portal_config_for_tool(page_key: str) -> dict[str, Any]:
    """Convertit le contenu CMS en objet config consommé par le front public."""
    data = get_page_content(page_key)
    if page_key == "cartographie":
        return {
            "rootLabel": CARTOGRAPHY_STATIC_CONFIG["root_label"],
            "rootColor": CARTOGRAPHY_STATIC_CONFIG["root_color_hex"],
            "heroTitle": data["hero_title"],
            "heroDescription": data["hero_description"],
            "mapTitle": data["map_title"],
            "mapDescription": data["map_description"],
            "guide": data.get("guide") or {},
        }
    if page_key == "interdependances":
        return {
            "heroTitle": data["hero_title"],
            "heroDescription": data["hero_description"],
            "matrixTitle": data["matrix_title"],
            "matrixDescription": data["matrix_description"],
        }
    if page_key == "parties-prenantes":
        return {
            "heroTitle": data["hero_title"],
            "heroDescription": data["hero_description"],
            "chartTitle": data["chart_title"],
            "chartDescription": data["chart_description"],
            "interventionLevels": data.get("intervention_levels") or {},
            "interpretation": data.get("interpretation") or {},
        }
    if page_key == "risques":
        return {
            "heroTitle": data["hero_title"],
            "heroDescription": data["hero_description"],
        }
    return data


def serialize_admin_catalog() -> list[dict]:
    rows = {r.page_key: r for r in ObsPortalPageContent.query.all()}
    return [
        {
            "page_key": key,
            "label": PAGE_LABELS[key],
            "updated_at": rows[key].updated_at.isoformat() if key in rows else None,
        }
        for key in sorted(PAGE_KEYS)
    ]
