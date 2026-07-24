"""Import initial observatoire (domaines, ministères, fiche PNE de démonstration)."""

from decimal import Decimal

from app.extensions import db
from app.models.observatoire import (
    ObsDomain,
    ObsMinistry,
    ObsPolicy,
    ObsPolicyAnalysisTile,
    ObsPolicyChart,
    ObsPolicyChartPoint,
    ObsPolicyIndicatorProfile,
    ObsPolicyKpi,
    ObsPolicyRegionChart,
    ObsPolicyRegionChartPoint,
    ObsPolicyRegionLink,
    ObsPolicyRegionSnapshot,
    ObsPolicyRichText,
    ObsReferenceYear,
    ObsRegion,
)
from app.services.obs_policy_affiliations import sync_policy_affiliations
from app.services.observatoire_flexible import (
    save_national_indicators,
    save_national_kpis,
    save_policy_documents,
    save_region_links,
    save_regional_indicators,
    save_regional_kpis,
    save_strategies,
)
from app.data.platform_seed_data import (
    OBS_DOMAIN_LABEL,
    OBS_DOMAIN_SLUG,
    POLITIQUE_PNE_SLUG,
    POLITIQUE_PNE_TITLE,
    SEED_POLICIES,
)


# slug, map_key, label, chef, pop, rank, ids, pib, chomage, scol, amo
_SLUG_TO_MAP_KEY = {}

REGIONS_CATALOG = [
    ("casablanca-settat", "casablanca", "Casablanca-Settat", "Casablanca", "7,4 M", 1, 88, "32%", "18,1%", "42%", "78%"),
    ("rabat-sale-kenitra", "rabat", "Rabat-Salé-Kénitra", "Rabat", "4,6 M", 2, 82, "14%", "20,4%", "38%", "75%"),
    ("tanger-tetouan-al-hoceima", "tanger", "Tanger-Tétouan-Al Hoceïma", "Tanger", "3,7 M", 3, 78, "8%", "22%", "35%", "70%"),
    ("fes-meknes", "fes", "Fès-Meknès", "Fès", "4,3 M", 4, 71, "9%", "24%", "32%", "68%"),
    ("oriental", "oriental", "Oriental", "Oujda", "2,2 M", 5, 65, "5%", "26%", "28%", "65%"),
    ("marrakech-safi", "marrakech", "Marrakech-Safi", "Marrakech", "4,6 M", 6, 74, "11%", "23%", "34%", "72%"),
    ("souss-massa", "souss", "Souss-Massa", "Agadir", "2,7 M", 7, 70, "6%", "25%", "30%", "67%"),
    ("beni-mellal-khenifra", "beni-mellal", "Béni Mellal-Khénifra", "Béni Mellal", "2,5 M", 8, 58, "4%", "28%", "26%", "62%"),
    ("draa-tafilalet", "draa", "Drâa-Tafilalet", "Errachidia", "1,6 M", 9, 52, "3%", "30%", "22%", "58%"),
    ("guelmim-oued-noun", "guelmim", "Guelmim-Oued Noun", "Guelmim", "0,4 M", 10, 48, "2%", "32%", "18%", "55%"),
    ("laayoune-sakia-el-hamra", "laayoune", "Laâyoune-Sakia El Hamra", "Laâyoune", "0,4 M", 11, 45, "2%", "33%", "16%", "52%"),
    ("dakhla-oued-ed-dahab", "dakhla", "Dakhla-Oued Ed-Dahab", "Dakhla", "0,1 M", 12, 42, "1%", "27%", "11%", "35%"),
]
_SLUG_TO_MAP_KEY.update({slug: mk for slug, mk, *_ in REGIONS_CATALOG})


def _upsert_years():
    for y in [2020, 2021, 2022, 2023, 2024, 2025]:
        row = ObsReferenceYear.query.filter_by(year=y).first()
        if not row:
            row = ObsReferenceYear(year=y, is_default=(y == 2024))
            db.session.add(row)
        else:
            row.is_default = y == 2024
    db.session.flush()


def _upsert_regions():
    for i, (slug, map_key, label, chef, pop, rank, ids, pib, chom, scol, amo) in enumerate(REGIONS_CATALOG):
        row = ObsRegion.query.filter_by(map_key=map_key).first()
        if not row:
            row = ObsRegion.query.filter_by(slug=slug).first()
        if not row:
            row = ObsRegion(slug=slug, map_key=map_key, sort_order=i)
            db.session.add(row)
        row.slug = slug
        row.map_key = map_key
        row.label = label
        row.chef_lieu = chef
        row.population_label = pop
        row.rank_national = rank
        row.ids_score = ids
        row.kpi_pib = pib
        row.kpi_chomage = chom
        row.kpi_scol = scol
        row.kpi_amo = amo
        row.sort_order = i
    db.session.flush()
    # Supprimer doublons anciens (slugs incorrects sans map_key)
    for orphan in ObsRegion.query.filter(ObsRegion.map_key.is_(None)).all():
        if ObsPolicyRegionLink.query.filter_by(region_id=orphan.id).first():
            orphan.map_key = _SLUG_TO_MAP_KEY.get(orphan.slug or "", orphan.slug)
            continue
        if ObsPolicyRegionSnapshot.query.filter_by(region_id=orphan.id).first():
            continue
        db.session.delete(orphan)
    db.session.flush()


# Données démo PNE — 6 régions (alignées graphique national Casa/Rabat/Tanger…)
PNE_REGION_SAMPLES = {
    "casablanca": {
        "label": "Disponibilité en eau par habitant",
        "icon": "water_drop",
        "domain": "Environnement · PNE",
        "val": "412 m³/an",
        "delta": "▼ −28% vs 2019",
        "desc": "Disponibilité en eau dans le bassin hydraulique Casablanca-Settat (série 2019–2024).",
        "ctx": "<p>Le bassin Casa-Settat concentre <strong>32% de la demande industrielle</strong> nationale. Le PNE 2020-2050 prévoit transferts inter-bassins, dessalement et réduction des pertes réseau.</p>",
        "line": [570, 545, 510, 480, 445, 412],
        "compare": [412, 565],
        "pie": (["Industrie", "AEP", "Agriculture", "Autres"], [48, 28, 18, 6]),
    },
    "rabat": {
        "label": "Disponibilité en eau — Bouregreg",
        "icon": "water",
        "domain": "Environnement · PNE",
        "val": "485 m³/an",
        "delta": "▲ +2% vs 2023",
        "desc": "Disponibilité en eau par habitant — Rabat-Salé-Kénitra.",
        "ctx": "<p>Barrages <strong>Mohamed V et Hassan II</strong> : le PNE vise −10 pts de pertes AEP d'ici 2030.</p>",
        "line": [520, 510, 502, 495, 490, 485],
        "compare": [485, 565],
        "pie": (["AEP", "Agriculture", "Industrie", "Autres"], [42, 35, 15, 8]),
    },
    "tanger": {
        "label": "Stress hydrique — Nord",
        "icon": "waves",
        "domain": "Environnement · PNE",
        "val": "438 m³/an",
        "delta": "→ stable",
        "desc": "Indicateur hydrique régional Tanger-Tétouan-Al Hoceïma.",
        "ctx": "<p>La région combine ressources surface limitées et forte demande liée à <strong>Tanger Med</strong> et l'industrie.</p>",
        "line": [460, 455, 450, 445, 440, 438],
        "compare": [438, 565],
        "pie": (["Industrie", "AEP", "Agriculture", "Autres"], [40, 30, 22, 8]),
    },
    "fes": {
        "label": "Pression nappes — Saïss",
        "icon": "opacity",
        "domain": "Environnement · PNE",
        "val": "318 m³/an",
        "delta": "▼ stress élevé",
        "desc": "Disponibilité en eau — bassin Sebou / plateau du Saïss.",
        "ctx": "<p>Le Saïss figure parmi les <strong>bassins les plus stressés</strong> : objectif PNE −50% surexploitation nappes à l'horizon 2030.</p>",
        "line": [400, 385, 365, 350, 335, 318],
        "compare": [318, 565],
        "pie": (["Agriculture", "AEP", "Industrie", "Autres"], [62, 22, 10, 6]),
    },
    "souss": {
        "label": "Eau agricole — Souss-Massa",
        "icon": "agriculture",
        "domain": "Environnement · PNE",
        "val": "352 m³/an",
        "delta": "▼ sécheresse récurrente",
        "desc": "Disponibilité en eau par habitant — Souss-Massa.",
        "ctx": "<p>L'irrigation du Souss dépend fortement des nappes ; le PNE encourage l'efficience et les cultures moins gourmandes.</p>",
        "line": [410, 395, 380, 370, 360, 352],
        "compare": [352, 565],
        "pie": (["Agriculture", "AEP", "Industrie", "Autres"], [58, 24, 12, 6]),
    },
    "marrakech": {
        "label": "Eau — bassin Tensift / Haouz",
        "icon": "water_drop",
        "domain": "Environnement · PNE",
        "val": "365 m³/an",
        "delta": "→ stabilisation",
        "desc": "Disponibilité en eau — Marrakech-Safi.",
        "ctx": "<p>Le <strong>Haouz irrigué</strong> et le tourisme structurent la demande ; transferts et modernisation irriguée au menu du PNE.</p>",
        "line": [420, 408, 395, 385, 375, 365],
        "compare": [365, 565],
        "pie": (["Agriculture", "AEP", "Tourisme", "Autres"], [55, 25, 12, 8]),
    },
    "oriental": {
        "label": "Disponibilité en eau — Oriental",
        "icon": "water",
        "domain": "Environnement · PNE",
        "val": "398 m³/an",
        "delta": "▼ −5% vs 2023",
        "desc": "Indicateur hydrique — bassin Moulouya / Oriental.",
        "ctx": "<p>Le <strong>bassin de la Moulouya</strong> : le PNE prévoit mobilisation des eaux de surface et maîtrise de la demande agricole.</p>",
        "line": [430, 420, 415, 408, 402, 398],
        "compare": [398, 565],
        "pie": (["Agriculture", "AEP", "Industrie", "Autres"], [52, 28, 12, 8]),
    },
    "beni-mellal": {
        "label": "Stress hydrique — Tadla",
        "icon": "opacity",
        "domain": "Environnement · PNE",
        "val": "335 m³/an",
        "delta": "▼ stress modéré",
        "desc": "Disponibilité en eau — Béni Mellal-Khénifra.",
        "ctx": "<p>Le <strong>perimeter irrigué du Tadla</strong> : modernisation et économie d'eau au cœur du PNE régional.</p>",
        "line": [380, 370, 360, 352, 345, 335],
        "compare": [335, 565],
        "pie": (["Agriculture", "AEP", "Industrie", "Autres"], [60, 22, 10, 8]),
    },
    "draa": {
        "label": "Eau surface — Drâa-Tafilalet",
        "icon": "waves",
        "domain": "Environnement · PNE",
        "val": "290 m³/an",
        "delta": "▼ sécheresse",
        "desc": "Disponibilité en eau par habitant — Drâa-Tafilalet.",
        "ctx": "<p>Oasis et <strong>barrages de la vallée du Drâa</strong> : sécurisation des ressources au programme PNE.</p>",
        "line": [340, 330, 318, 308, 298, 290],
        "compare": [290, 565],
        "pie": (["Agriculture", "AEP", "Industrie", "Autres"], [58, 24, 10, 8]),
    },
    "guelmim": {
        "label": "Disponibilité en eau — Sud",
        "icon": "water_drop",
        "domain": "Environnement · PNE",
        "val": "310 m³/an",
        "delta": "→ stable",
        "desc": "Indicateur hydrique — Guelmim-Oued Noun.",
        "ctx": "<p>Transition climatique et <strong>pression pastorale</strong> : le PNE accompagne la gestion intégrée.</p>",
        "line": [350, 342, 335, 325, 318, 310],
        "compare": [310, 565],
        "pie": (["Agriculture", "AEP", "Industrie", "Autres"], [50, 30, 12, 8]),
    },
    "laayoune": {
        "label": "Eau — Laâyoune-Sakia",
        "icon": "water",
        "domain": "Environnement · PNE",
        "val": "275 m³/an",
        "delta": "▼ ressource limitée",
        "desc": "Disponibilité en eau — provinces sud.",
        "ctx": "<p><strong>Dessalement et transferts</strong> : options stratégiques du PNE pour le Sud atlantique.</p>",
        "line": [320, 310, 300, 292, 284, 275],
        "compare": [275, 565],
        "pie": (["AEP", "Agriculture", "Industrie", "Autres"], [45, 35, 12, 8]),
    },
    "dakhla": {
        "label": "Disponibilité en eau — Dakhla",
        "icon": "waves",
        "domain": "Environnement · PNE",
        "val": "248 m³/an",
        "delta": "▼ stress élevé",
        "desc": "Indicateur hydrique — Dakhla-Oued Ed-Dahab.",
        "ctx": "<p>Projets <strong>dessalement Dakhla</strong> et efficacité AEP intégrés au PNE 2030.</p>",
        "line": [300, 288, 278, 268, 258, 248],
        "compare": [248, 565],
        "pie": (["AEP", "Industrie", "Agriculture", "Autres"], [42, 28, 22, 8]),
    },
}

# 12 régions — démo complète portail public PNE
PNE_REGION_MAP_KEYS = tuple(mk for _slug, mk, *_rest in REGIONS_CATALOG)

# Profils démo carte publique : both | kpis | indicators | none (liée, grisée)
PNE_REGION_CONTENT_PROFILE = {
    "casablanca": "both",  # 10 KPI + 3 graphiques (carousel)
    "rabat": "both",
    "oriental": "both",
    "tanger": "kpis",
    "marrakech": "kpis",
    "draa": "kpis",
    "fes": "indicators",
    "souss": "indicators",
    "beni-mellal": "kpis",
    "guelmim": "kpis",
    "laayoune": "kpis",
    "dakhla": "kpis",
}

PNE_REGIONS_LINK_ONLY = frozenset(
    mk for mk, profile in PNE_REGION_CONTENT_PROFILE.items() if profile == "none"
)


def _pne_sample_for_map_key(map_key: str, region_label: str, ids_score: int):
    """Données régionales démo ; catalogue enrichi ou gabarit auto."""
    if map_key in PNE_REGION_SAMPLES:
        return PNE_REGION_SAMPLES[map_key]
    end = max(220, 560 - ids_score * 4)
    line = [end + 40, end + 28, end + 18, end + 10, end + 4, end]
    return {
        "label": f"Disponibilité en eau — {region_label}",
        "icon": "water_drop",
        "domain": "Environnement · PNE",
        "val": f"{end} m³/an",
        "delta": "→ démo",
        "desc": f"Indicateur hydrique régional — {region_label} (données de test PNE).",
        "ctx": f"<p>Contexte hydrique <strong>{region_label}</strong> — saisie modifiable dans l&apos;admin IMS (étape Régions).</p>",
        "line": line,
        "compare": [end, 565],
        "pie": (["AEP", "Agriculture", "Industrie", "Autres"], [38, 36, 16, 10]),
    }


def _clear_pne_regional(pne_id: int):
    snaps = ObsPolicyRegionSnapshot.query.filter_by(policy_id=pne_id).all()
    for s in snaps:
        db.session.delete(s)
    ObsPolicyRegionLink.query.filter_by(policy_id=pne_id).delete()
    db.session.flush()


def _pne_chart_meta_bundle(indicator_label: str):
    """Titres, légendes et axes explicites — PNE / disponibilité en eau."""
    m = indicator_label or "Disponibilité en eau par habitant"
    return {
        "line": {
            "title": f"Évolution de la disponibilité en eau",
            "subtitle": f"Indicateur : {m} — série 2019 à 2024",
            "legend_label": m,
            "x_axis_label": "Année",
            "y_axis_label": "m³/an par habitant",
        },
        "compare": {
            "title": "Région vs moyenne des régions",
            "subtitle": f"Comparaison de « {m} » : région sélectionnée face à la moyenne des régions activées (année de référence)",
            "legend_label": m,
            "x_axis_label": None,
            "y_axis_label": "m³/an par habitant",
        },
        "breakdown": {
            "title": "Répartition de la demande en eau",
            "subtitle": f"Structure sectorielle associée à « {m} » (parts en %)",
            "legend_label": "Secteurs de la demande en eau",
            "x_axis_label": None,
            "y_axis_label": None,
        },
    }


def _add_region_chart(snap_id, role, meta, points):
    ch = ObsPolicyRegionChart(
        snapshot_id=snap_id,
        chart_role=role,
        title=meta.get("title"),
        subtitle=meta.get("subtitle"),
        legend_label=meta.get("legend_label"),
        x_axis_label=meta.get("x_axis_label"),
        y_axis_label=meta.get("y_axis_label"),
    )
    db.session.add(ch)
    db.session.flush()
    for i, pt in enumerate(points):
        db.session.add(
            ObsPolicyRegionChartPoint(
                chart_id=ch.id,
                label=str(pt["label"]),
                value_numeric=Decimal(str(pt["value"])),
                sort_order=i,
            )
        )


def _add_region_snapshot(pne, reg, yr_row, data):
    snap = ObsPolicyRegionSnapshot(
        policy_id=pne.id,
        region_id=reg.id,
        reference_year_id=yr_row.id,
        indicator_label=data["label"],
        indicator_icon=data["icon"],
        indicator_description=data["desc"],
        domain_label=data["domain"],
        value_display=data["val"],
        delta_label=data["delta"],
        context_html=data["ctx"],
        kpi_pib=reg.kpi_pib,
        kpi_chomage=reg.kpi_chomage,
        kpi_scol=reg.kpi_scol,
        kpi_amo=reg.kpi_amo,
    )
    db.session.add(snap)
    db.session.flush()
    chart_meta = _pne_chart_meta_bundle(data["label"])
    line_pts = [
        {"label": str(2019 + i), "value": v} for i, v in enumerate(data["line"])
    ]
    _add_region_chart(snap.id, "line", chart_meta["line"], line_pts)
    _add_region_chart(
        snap.id,
        "compare",
        chart_meta["compare"],
        [{"label": reg.label[:64] if reg.label else "Région", "value": data["compare"][0]}],
    )
    labels, vals = data["pie"]
    pie_pts = [{"label": lab, "value": v} for lab, v in zip(labels, vals)]
    _add_region_chart(snap.id, "breakdown", chart_meta["breakdown"], pie_pts)


def _canonical_regions_by_map_key():
    """12 régions catalogue — map_key garanti pour la carte Maroc."""
    out = {}
    for slug, map_key, *_rest in REGIONS_CATALOG:
        row = ObsRegion.query.filter_by(map_key=map_key).first()
        if not row:
            row = ObsRegion.query.filter_by(slug=slug).first()
        if not row:
            continue
        row.slug = slug
        row.map_key = map_key
        out[map_key] = row
    db.session.flush()
    return out


def _seed_pne_regional(pne, *, refresh: bool = True):
    if not pne:
        return {"links": 0, "snapshots": 0}
    years = ObsReferenceYear.query.filter(
        ObsReferenceYear.year.in_([2023, 2024, 2025]),
    ).all()
    if not years:
        return {"links": 0, "snapshots": 0}
    if not refresh and ObsPolicyRegionSnapshot.query.filter_by(policy_id=pne.id).first():
        links = ObsPolicyRegionLink.query.filter_by(policy_id=pne.id).count()
        snaps = ObsPolicyRegionSnapshot.query.filter_by(policy_id=pne.id).count()
        return {"links": links, "snapshots": snaps, "skipped": True}
    _clear_pne_regional(pne.id)
    by_key = _canonical_regions_by_map_key()
    order = 0
    snap_count = 0
    for mk in PNE_REGION_MAP_KEYS:
        reg = by_key.get(mk)
        if not reg:
            continue
        db.session.add(ObsPolicyRegionLink(policy_id=pne.id, region_id=reg.id, sort_order=order))
        order += 1
        data = _pne_sample_for_map_key(mk, reg.label, reg.ids_score or 50)
        for yr_row in years:
            _add_region_snapshot(pne, reg, yr_row, data)
            snap_count += 1
    db.session.flush()
    return {"links": order, "snapshots": snap_count}


def _pne_flex_regional_kpis(reg, data, yr_row, yr2023_row):
    """Jeu KPI régional standard (3 cartes, dont eau variable par année)."""
    return [
        {
            "label": data.get("label") or f"Disponibilité — {reg.label}",
            "icon_key": data.get("icon") or "water_drop",
            "sort_order": 0,
            "is_year_variable": True,
            "year_values": [
                {
                    "year": 2023,
                    "reference_year_id": yr2023_row.id if yr2023_row else None,
                    "value_display": (
                        f"{data['line'][-2]} m³/an"
                        if len(data.get("line", [])) > 1
                        else data["val"]
                    ),
                    "subtitle": data.get("delta") or "",
                },
                {
                    "year": yr_row.year,
                    "reference_year_id": yr_row.id,
                    "value_display": data["val"],
                    "subtitle": data.get("delta") or "",
                },
            ],
        },
        {
            "label": f"PIB — {reg.label}",
            "value_display": reg.kpi_pib or "—",
            "subtitle": "part du PIB national",
            "icon_key": "account_balance",
            "sort_order": 1,
        },
        {
            "label": f"Chômage — {reg.label}",
            "value_display": reg.kpi_chomage or "—",
            "subtitle": "taux régional",
            "icon_key": "work",
            "sort_order": 2,
        },
    ]


def _pne_flex_regional_indicators(reg, data, *, extra_bar=False):
    line_pts = [
        {"label": str(2019 + i), "value_numeric": v, "sort_order": i}
        for i, v in enumerate(data["line"])
    ]
    pie_labels, pie_vals = data["pie"]
    inds = [
        {
            "chart_type": "line",
            "title": f"Évolution eau — {reg.label}",
            "description": (data.get("desc") or "")[:240],
            "x_unit": "Année",
            "y_unit": "m³/an par habitant",
            "color_hex": "#006C52",
            "sort_order": 0,
            "points": line_pts,
        },
        {
            "chart_type": "doughnut",
            "title": f"Demande en eau — {reg.label}",
            "description": f"Structure sectorielle {reg.label} (%)",
            "color_hex": "#0d9488",
            "sort_order": 1,
            "points": [
                {"label": lab, "value_numeric": val, "sort_order": i}
                for i, (lab, val) in enumerate(zip(pie_labels, pie_vals))
            ],
        },
    ]
    if extra_bar:
        inds.append(
            {
                "chart_type": "bar",
                "title": "Comparaison Casa vs moyenne",
                "description": "Indicateur hydrique régional",
                "y_unit": "m³/an par habitant",
                "color_hex": "#008264",
                "sort_order": 2,
                "points": [
                    {"label": reg.label[:32], "value_numeric": data["compare"][0], "sort_order": 0},
                    {"label": "Moyenne nationale", "value_numeric": data["compare"][1], "sort_order": 1},
                ],
            }
        )
    return inds


def _pne_casablanca_extra_kpis():
    return [
        {
            "label": "Stations de traitement actives",
            "value_display": "14",
            "subtitle": "réseau Casa-Settat",
            "icon_key": "water",
            "sort_order": 3,
        },
        {
            "label": "Taux de raccordement eau potable",
            "value_display": "96 %",
            "subtitle": "agglomération",
            "icon_key": "plumbing",
            "sort_order": 4,
        },
        {
            "label": "Volume stocké barrages",
            "value_display": "412 Mm³",
            "subtitle": "bassin Casa",
            "icon_key": "waves",
            "sort_order": 5,
        },
        {
            "label": "Projets PNE en cours",
            "value_display": "8",
            "subtitle": "investissements 2024",
            "icon_key": "construction",
            "sort_order": 6,
        },
        {
            "label": "Indice stress hydrique",
            "value_display": "0,72",
            "subtitle": "échelle 0–1",
            "icon_key": "thermostat",
            "sort_order": 7,
        },
        {
            "label": "Eau non comptabilisée",
            "value_display": "22 %",
            "subtitle": "réseau urbain",
            "icon_key": "leak_add",
            "sort_order": 8,
        },
        {
            "label": "Capacité dessalement",
            "value_display": "45 Mm³/an",
            "subtitle": "horizon 2026",
            "icon_key": "opacity",
            "sort_order": 9,
        },
    ]


def _seed_pne_flexible_regional(pne, yr_row):
    """KPIs et/ou indicateurs régionaux selon profil démo (both / kpis / indicators / none)."""
    if not pne or not yr_row:
        return {"regions": 0, "selectable": 0}
    by_key = _canonical_regions_by_map_key()
    region_ids = []
    regional_kpis = {}
    regional_indicators = {}
    yr2023_row = ObsReferenceYear.query.filter_by(year=2023).first()
    counts = {"both": 0, "kpis": 0, "indicators": 0, "none": 0}
    for mk in PNE_REGION_MAP_KEYS:
        reg = by_key.get(mk)
        if not reg:
            continue
        region_ids.append(reg.id)
        profile = PNE_REGION_CONTENT_PROFILE.get(mk, "none")
        counts[profile] = counts.get(profile, 0) + 1
        if profile == "none":
            continue
        data = _pne_sample_for_map_key(mk, reg.label, reg.ids_score or 50)
        rid = str(reg.id)
        if profile in ("both", "kpis"):
            kpis = _pne_flex_regional_kpis(reg, data, yr_row, yr2023_row)
            if mk == "casablanca":
                kpis.extend(_pne_casablanca_extra_kpis())
            regional_kpis[rid] = kpis
        if profile in ("both", "indicators"):
            regional_indicators[rid] = _pne_flex_regional_indicators(
                reg, data, extra_bar=(mk == "casablanca")
            )
    save_region_links(pne.id, region_ids)
    save_regional_kpis(pne.id, regional_kpis)
    save_regional_indicators(pne.id, yr_row.id, regional_indicators)
    db.session.flush()
    selectable = counts["both"] + counts["kpis"] + counts["indicators"]
    return {
        "regions": len(region_ids),
        "selectable": selectable,
        "link_only": counts["none"],
        "both": counts["both"],
        "kpis_only": counts["kpis"],
        "indicators_only": counts["indicators"],
        "profiles": dict(PNE_REGION_CONTENT_PROFILE),
    }


def _pne_documents_seed():
    """Cartes « Documents politique publique » — fiche PNE (carousel 3 par slide)."""
    return [
        {
            "source_type": "link",
            "title": "Plan National de l'Eau 2020-2050",
            "subtitle": "Document de référence — vision, objectifs et axes stratégiques",
            "url": "https://www.environnement.gov.ma/",
            "type_label": "Plan",
            "icon_key": "water_drop",
        },
        {
            "source_type": "link",
            "title": "Loi 36-15 relative à l'eau",
            "subtitle": "Cadre juridique de la gestion intégrée des ressources en eau",
            "url": "https://www.justice.gov.ma/",
            "type_label": "Loi",
            "icon_key": "gavel",
        },
        {
            "source_type": "link",
            "title": "Décret d'application — agences de bassin",
            "subtitle": "Organisation et missions des agences hydrauliques",
            "url": "https://www.equipement.gov.ma/",
            "type_label": "Décret",
            "icon_key": "account_balance",
        },
        {
            "source_type": "link",
            "title": "Rapport annuel — ressources en eau",
            "subtitle": "Synthèse statistique nationale (HCP / ministères)",
            "url": "https://www.hcp.ma/",
            "type_label": "Rapport",
            "icon_key": "analytics",
        },
        {
            "source_type": "link",
            "title": "Programme national d'économie d'eau (PNAEPI)",
            "subtitle": "Mesures, financement et indicateurs de suivi 2020-2027",
            "url": "https://www.environnement.gov.ma/",
            "type_label": "Programme",
            "icon_key": "eco",
        },
        {
            "source_type": "link",
            "title": "Stratégie nationale d'adaptation au changement climatique",
            "subtitle": "Volet hydrique et résilience des bassins",
            "url": "https://www.environnement.gov.ma/",
            "type_label": "Stratégie",
            "icon_key": "thermostat",
        },
        {
            "source_type": "link",
            "title": "Guide des agences de bassin hydraulique",
            "subtitle": "Gouvernance territoriale et concertation",
            "url": "https://www.equipement.gov.ma/",
            "type_label": "Guide",
            "icon_key": "menu_book",
        },
        {
            "source_type": "link",
            "title": "Note — stress hydrique et sécheresse",
            "subtitle": "Scénarios 2030-2050 et mesures d'urgence",
            "url": "https://www.environnement.gov.ma/",
            "type_label": "Note",
            "icon_key": "description",
        },
        {
            "source_type": "link",
            "title": "Étude — dessalement et transferts interbassins",
            "subtitle": "Projets structurants et calendrier de mise en œuvre",
            "url": "https://www.equipement.gov.ma/",
            "type_label": "Étude",
            "icon_key": "waves",
        },
    ]


def _upsert_pne_national_content(pne, domain, yr2024):
    """Contenu national complet (hero, KPIs, contexte, graphiques) — démo portail public."""
    pne.title = "Plan National de l'Eau"
    pne.sort_order_domain = 0
    sync_policy_affiliations(pne, domain_ids=[domain.id], ministry_ids=[])
    pne.policy_context_plain = (
        "Le Plan National de l'Eau 2020-2050 structure la sécurité hydrique du Maroc."
    )

    prof = ObsPolicyIndicatorProfile.query.filter_by(policy_id=pne.id).first()
    if not prof:
        prof = ObsPolicyIndicatorProfile(policy_id=pne.id)
        db.session.add(prof)
    prof.label = "Plan National de l'Eau"
    prof.icon_key = "water_drop"
    prof.description = (
        "Sécurité hydrique nationale — indicateurs de référence PNE 2020-2050 (données de démonstration)."
    )
    prof.domain_label_override = None
    prof.badge_status = None
    prof.badge_source = None
    prof.default_reference_year_id = yr2024.id if yr2024 else None

    for section, html in (
        (
            "context",
            "Le Maroc fait face à un stress hydrique structurel. "
            "Le PNE 2020-2050 structure l'offre, la demande et la gouvernance de l'eau.",
        ),
        (
            "objectives",
            "Objectif : garantir la sécurité hydrique à l'horizon 2050 — accès équitable, "
            "développement durable, préservation des écosystèmes.",
        ),
    ):
        row = ObsPolicyRichText.query.filter_by(policy_id=pne.id, section=section).first()
        if not row:
            row = ObsPolicyRichText(policy_id=pne.id, section=section)
            db.session.add(row)
        row.body_html = html

    yr2023 = ObsReferenceYear.query.filter_by(year=2023).first()
    save_national_kpis(
        pne.id,
        [
            {"label": "Stockage cible barrages", "value_display": "34 Md m³", "subtitle": "horizon 2050", "icon_key": "water", "sort_order": 0, "is_year_variable": False},
            {"label": "Surexploitation nappes", "value_display": "−50%", "subtitle": "objectif 2030", "gap_label": "vs 2020", "icon_key": "trending_down", "sort_order": 1, "is_year_variable": False},
            {"label": "Dessalement", "value_display": "1,7 Md m³/an", "subtitle": "objectif 2030", "icon_key": "waves", "sort_order": 2, "is_year_variable": False},
            {
                "label": "Disponibilité eau/habitant",
                "icon_key": "person",
                "sort_order": 3,
                "is_year_variable": True,
                "year_values": [
                    {
                        "year": 2023,
                        "reference_year_id": yr2023.id if yr2023 else None,
                        "value_display": "580 m³/an",
                        "subtitle": "série nationale",
                    },
                    {
                        "year": 2024,
                        "reference_year_id": yr2024.id if yr2024 else None,
                        "value_display": "565 m³/an",
                        "subtitle": "vs 2 560 m³/an (1960)",
                    },
                ],
            },
            {"label": "Budget PNAEPI", "value_display": "143 Md DH", "subtitle": "2020-2027", "icon_key": "payments", "sort_order": 4, "is_year_variable": False},
            {"label": "Pertes réseau AEP", "value_display": "−10 pts", "subtitle": "cible 2030", "icon_key": "plumbing", "sort_order": 5, "is_year_variable": False},
        ],
    )
    save_strategies(
        pne.id,
        [
            {"label": "Stratégie 1 — Offre", "value_display": "Stockage, transferts, dessalement", "subtitle": "Sécurisation de l'offre", "sort_order": 0},
            {"label": "Stratégie 2 — Demande", "value_display": "Efficience agricole et industrielle", "subtitle": "Maîtrise de la demande", "sort_order": 1},
            {"label": "Stratégie 3 — Gouvernance", "value_display": "Agences de bassin, tarification", "subtitle": "Pilotage intégré", "sort_order": 2},
            {"label": "Stratégie 4 — Climat", "value_display": "Adaptation et résilience", "subtitle": "Horizon 2050", "sort_order": 3},
        ],
    )
    save_national_indicators(
        pne.id,
        [
            {
                "chart_type": "line",
                "title": "Évolution de la disponibilité en eau",
                "description": "m³/an par habitant — série nationale",
                "x_unit": "Année",
                "y_unit": "m³/an par habitant",
                "color_hex": "#006C52",
                "sort_order": 0,
                "points": [
                    {"label": "2015", "value_numeric": 720, "sort_order": 0},
                    {"label": "2018", "value_numeric": 650, "sort_order": 1},
                    {"label": "2020", "value_numeric": 600, "sort_order": 2},
                    {"label": "2022", "value_numeric": 580, "sort_order": 3},
                    {"label": "2024", "value_numeric": 565, "sort_order": 4},
                ],
            },
            {
                "chart_type": "bar",
                "title": "Comparaison régionale",
                "description": "Indice hydrique par grande région",
                "x_unit": "Région",
                "y_unit": "Indice relatif",
                "color_hex": "#008264",
                "sort_order": 1,
                "points": [
                    {"label": "Casa", "value_numeric": 72, "sort_order": 0},
                    {"label": "Rabat", "value_numeric": 68, "sort_order": 1},
                    {"label": "Tanger", "value_numeric": 55, "sort_order": 2},
                    {"label": "Fès", "value_numeric": 50, "sort_order": 3},
                    {"label": "Marrakech", "value_numeric": 45, "sort_order": 4},
                    {"label": "Souss", "value_numeric": 48, "sort_order": 5},
                ],
            },
            {
                "chart_type": "doughnut",
                "title": "Structure de la demande en eau",
                "description": "Parts sectorielles nationales (%)",
                "color_hex": "#0d9488",
                "sort_order": 2,
                "points": [
                    {"label": "Agriculture", "value_numeric": 88, "sort_order": 0},
                    {"label": "AEP", "value_numeric": 7, "sort_order": 1},
                    {"label": "Industrie", "value_numeric": 4, "sort_order": 2},
                    {"label": "Autres", "value_numeric": 1, "sort_order": 3},
                ],
            },
        ],
    )
    save_policy_documents(pne.id, _pne_documents_seed())
    db.session.flush()


def seed_obs_policy_light(spec: dict) -> dict:
    """Fiche politique publique légère (hero, KPIs, contexte) — sans carte régionale complète."""
    _upsert_years()
    domain = ObsDomain.query.filter_by(slug=spec["domain_slug"]).first()
    if not domain:
        return {"skipped": True, "reason": f"domaine {spec['domain_slug']} introuvable"}

    ministry = ObsMinistry.query.filter_by(label=spec["ministry"]).first()
    ministry_ids = [ministry.id] if ministry else []

    policy = ObsPolicy.query.filter_by(slug=spec["slug"]).first()
    if not policy:
        policy = ObsPolicy(
            slug=spec["slug"],
            title=spec["title"],
            domain_id=domain.id,
            sort_order_domain=spec.get("sort_order", 99),
            display_profile="observatoire",
            strategic_horizon=spec.get("horizon"),
        )
        db.session.add(policy)
        db.session.flush()

    policy.title = spec["title"]
    policy.strategic_horizon = spec.get("horizon") or policy.strategic_horizon
    policy.sort_order_domain = spec.get("sort_order", policy.sort_order_domain or 99)
    policy.policy_context_plain = spec.get("description") or policy.policy_context_plain or ""
    sync_policy_affiliations(policy, domain_ids=[domain.id], ministry_ids=ministry_ids)

    prof = ObsPolicyIndicatorProfile.query.filter_by(policy_id=policy.id).first()
    if not prof:
        prof = ObsPolicyIndicatorProfile(policy_id=policy.id)
        db.session.add(prof)
    prof.label = spec["title"]
    prof.icon_key = domain.icon_key or "policy"
    prof.description = spec.get("description") or prof.description
    yr2024 = ObsReferenceYear.query.filter_by(year=2024).first()
    prof.default_reference_year_id = yr2024.id if yr2024 else prof.default_reference_year_id

    for section, html in (
        ("context", spec.get("description") or f"Contexte de la politique {spec['title']}."),
        (
            "objectives",
            f"Objectifs stratégiques de {spec['title']} — horizon {spec.get('horizon', '2030')}.",
        ),
    ):
        row = ObsPolicyRichText.query.filter_by(policy_id=policy.id, section=section).first()
        if not row:
            row = ObsPolicyRichText(policy_id=policy.id, section=section)
            db.session.add(row)
        row.body_html = html

    save_national_kpis(
        policy.id,
        [
            {
                "label": "Indicateur clé 1",
                "value_display": f"{70 + (policy.id % 20)} %",
                "subtitle": "objectif horizon",
                "icon_key": "flag",
                "sort_order": 0,
                "is_year_variable": False,
            },
            {
                "label": "Indicateur clé 2",
                "value_display": f"{(policy.id % 9) + 1},{policy.id % 10} Md DH",
                "subtitle": "budget programme",
                "icon_key": "payments",
                "sort_order": 1,
                "is_year_variable": False,
            },
            {
                "label": "Indicateur clé 3",
                "value_display": str(2020 + (policy.id % 6)),
                "subtitle": "année de référence",
                "icon_key": "calendar_today",
                "sort_order": 2,
                "is_year_variable": False,
            },
            {
                "label": "Couverture territoriale",
                "value_display": f"{12 - (policy.id % 4)}/12",
                "subtitle": "régions pilotes",
                "icon_key": "map",
                "sort_order": 3,
                "is_year_variable": False,
            },
        ],
    )
    save_strategies(
        policy.id,
        [
            {
                "label": "Axe 1 — Pilotage",
                "value_display": "Gouvernance et coordination",
                "subtitle": "Mise en œuvre",
                "sort_order": 0,
            },
            {
                "label": "Axe 2 — Déploiement",
                "value_display": "Actions opérationnelles",
                "subtitle": "Territoires",
                "sort_order": 1,
            },
        ],
    )
    db.session.flush()
    return {"policy_slug": spec["slug"], "policy_id": policy.id}


def seed_obs_policies_catalog() -> dict:
    """Crée les fiches politiques publiques du catalogue seed (hors PNE complète)."""
    created = []
    skipped = []
    for spec in SEED_POLICIES:
        if spec.get("full_demo"):
            continue
        result = seed_obs_policy_light(spec)
        if result.get("skipped"):
            skipped.append(spec["slug"])
        else:
            created.append(spec["slug"])
    db.session.commit()
    return {"created": created, "skipped": skipped, "total": len(SEED_POLICIES)}


def seed_pne_public_demo():
    """
    Seed démo complète de la fiche PNE (portail public) : national + carte régionale.
    Idempotent — peut être relancé sans force sur tout l'observatoire.
    """
    _upsert_years()
    _upsert_regions()

    domain = ObsDomain.query.filter_by(slug=OBS_DOMAIN_SLUG).first()
    if not domain:
        domain = ObsDomain(
            slug=OBS_DOMAIN_SLUG,
            label=OBS_DOMAIN_LABEL,
            icon_key="water_drop",
        )
        db.session.add(domain)
        db.session.flush()
    else:
        domain.label = OBS_DOMAIN_LABEL
        domain.icon_key = domain.icon_key or "water_drop"

    yr2024 = ObsReferenceYear.query.filter_by(year=2024).first()

    pne = ObsPolicy.query.filter_by(slug=POLITIQUE_PNE_SLUG).first()
    if not pne:
        pne = ObsPolicy(
            slug=POLITIQUE_PNE_SLUG,
            title=POLITIQUE_PNE_TITLE,
            domain_id=domain.id,
            sort_order_domain=0,
            display_profile="observatoire",
        )
        db.session.add(pne)
        db.session.flush()

    _upsert_pne_national_content(pne, domain, yr2024)
    regional_stats = _seed_pne_regional(pne, refresh=True)
    flexible_stats = _seed_pne_flexible_regional(pne, yr2024)
    db.session.commit()

    from app.models.observatoire import ObsPolicyDocument

    links = ObsPolicyRegionLink.query.filter_by(policy_id=pne.id).count()
    snaps = ObsPolicyRegionSnapshot.query.filter_by(policy_id=pne.id).count()
    docs = ObsPolicyDocument.query.filter_by(policy_id=pne.id).count()
    return {
        "policy_slug": POLITIQUE_PNE_SLUG,
        "policy_id": pne.id,
        "regional": regional_stats,
        "flexible_regional": flexible_stats,
        "links_in_db": links,
        "snapshots_in_db": snaps,
        "documents_in_db": docs,
        "message": "Fiche PNE (national + régional + documents) enregistrée en base.",
    }
