"""Indicateurs et KPIs flexibles (portail observatoire)."""

from decimal import Decimal

from app.extensions import db
from app.models.observatoire import (
    ObsPolicyAnalysisTile,
    ObsPolicyDocument,
    ObsPolicyIndicator,
    ObsPolicyIndicatorPoint,
    ObsPolicyKpi,
    ObsPolicyKpiYearValue,
    ObsPolicyRegionLink,
    ObsReferenceYear,
)


def _strip(s):
    if s is None:
        return ""
    return str(s).strip()


def _resolve_year_id(item: dict):
    yr_id = item.get("reference_year_id")
    if yr_id:
        return int(yr_id)
    yr = item.get("year")
    if yr is None or yr == "":
        return None
    row = ObsReferenceYear.query.filter_by(year=int(yr)).first()
    return row.id if row else None


def kpi_admin_dict(k: ObsPolicyKpi):
    return {
        "id": k.id,
        "label": k.label,
        "value_display": k.value_display,
        "subtitle": k.subtitle,
        "gap_label": k.gap_label,
        "trend": k.trend,
        "icon_key": k.icon_key,
        "sort_order": k.sort_order,
        "is_year_variable": bool(getattr(k, "is_year_variable", False)),
        "year_values": [
            {
                "reference_year_id": yv.reference_year_id,
                "year": yv.reference_year.year if yv.reference_year else None,
                "value_display": yv.value_display,
                "subtitle": yv.subtitle,
            }
            for yv in sorted(
                k.year_values or [],
                key=lambda x: (x.reference_year.year if x.reference_year else 0),
            )
        ],
    }


def kpi_record_has_content_for_year(
    k: ObsPolicyKpi, *, reference_year_id: int | None = None, year: int | None = None
) -> bool:
    """KPI régional/national compté pour sélection carte (label + valeur pour l'année)."""
    if not _strip(k.label):
        return False
    if bool(getattr(k, "is_year_variable", False)):
        for row in k.year_values or []:
            if reference_year_id is not None and row.reference_year_id != reference_year_id:
                continue
            if year is not None:
                row_yr = row.reference_year.year if row.reference_year else None
                if row_yr != year:
                    continue
            if _strip(row.value_display):
                return True
        return False
    return bool(_strip(k.value_display))


def kpi_to_dto(k: ObsPolicyKpi, *, year: int | None = None, reference_year_id: int | None = None):
    if not _strip(k.label):
        return None
    is_yv = bool(getattr(k, "is_year_variable", False))
    if is_yv:
        yv = None
        for row in k.year_values or []:
            if reference_year_id and row.reference_year_id == reference_year_id:
                yv = row
                break
            if year and row.reference_year and row.reference_year.year == year:
                yv = row
                break
        if not yv or not _strip(yv.value_display):
            return None
        return {
            "id": k.id,
            "label": k.label or "",
            "value": yv.value_display or "",
            "sub": _strip(yv.subtitle) or k.subtitle or "",
            "icon": k.icon_key or "insights",
            "gap": k.gap_label,
            "isYearVariable": True,
            "year": year or (yv.reference_year.year if yv.reference_year else None),
        }
    if not _strip(k.value_display):
        return None
    return {
        "id": k.id,
        "label": k.label or "",
        "value": k.value_display or "",
        "sub": k.subtitle or "",
        "icon": k.icon_key or "insights",
        "gap": k.gap_label,
        "isYearVariable": False,
    }


def _kpi_has_content(item: dict) -> bool:
    if not _strip(item.get("label")):
        return False
    if bool(item.get("is_year_variable")):
        return any(_strip(y.get("value_display")) for y in (item.get("year_values") or []))
    return bool(_strip(item.get("value_display")))


def _persist_kpi(policy_id: int, scope: str, item: dict, *, region_id=None, sort_order=0):
    if not _kpi_has_content(item):
        return
    is_yv = bool(item.get("is_year_variable"))
    k = ObsPolicyKpi(
        policy_id=policy_id,
        scope=scope,
        region_id=region_id,
        slot=None,
        label=item.get("label"),
        value_display=None if is_yv else item.get("value_display"),
        subtitle=None if is_yv else item.get("subtitle"),
        gap_label=item.get("gap_label"),
        trend=item.get("trend"),
        icon_key=item.get("icon_key") or "insights",
        is_year_variable=is_yv,
        sort_order=int(item.get("sort_order") or sort_order),
    )
    db.session.add(k)
    db.session.flush()
    if is_yv:
        for yv in item.get("year_values") or []:
            yr_id = _resolve_year_id(yv)
            if not yr_id or not _strip(yv.get("value_display")):
                continue
            db.session.add(
                ObsPolicyKpiYearValue(
                    kpi_id=k.id,
                    reference_year_id=yr_id,
                    value_display=yv.get("value_display"),
                    subtitle=yv.get("subtitle"),
                )
            )


def save_national_kpis(policy_id: int, items: list):
    ObsPolicyKpi.query.filter_by(policy_id=policy_id, scope="national").delete()
    for i, item in enumerate(items or []):
        _persist_kpi(policy_id, "national", item, sort_order=i)


def save_regional_kpis(policy_id: int, by_region: dict):
    ObsPolicyKpi.query.filter_by(policy_id=policy_id, scope="regional").delete()
    for rid_str, items in (by_region or {}).items():
        try:
            region_id = int(rid_str)
        except (TypeError, ValueError):
            continue
        for i, item in enumerate(items or []):
            _persist_kpi(policy_id, "regional", item, region_id=region_id, sort_order=i)


def indicator_to_dto(ind: ObsPolicyIndicator):
    pts = [p for p in (ind.points or []) if p.label and p.value_numeric is not None]
    if not pts:
        return None
    return {
        "id": ind.id,
        "chartType": ind.chart_type or "line",
        "title": _strip(ind.title) or None,
        "description": _strip(ind.description) or None,
        "xUnit": _strip(ind.x_unit) or None,
        "yUnit": _strip(ind.y_unit) or None,
        "xAxisLabel": _strip(ind.x_unit) or None,
        "yAxisLabel": _strip(ind.y_unit) or None,
        "color": ind.color_hex or "#006C52",
        "labels": [p.label for p in pts],
        "data": [float(p.value_numeric) for p in pts],
    }


def _persist_indicator(policy_id, scope, item, *, region_id=None, reference_year_id=None, sort_order=0):
    pts = item.get("points") or []
    if not any(_strip(pt.get("label")) for pt in pts):
        return
    ind = ObsPolicyIndicator(
        policy_id=policy_id,
        scope=scope,
        region_id=region_id,
        reference_year_id=reference_year_id,
        chart_type=item.get("chart_type") or "line",
        title=item.get("title"),
        description=item.get("description"),
        x_unit=item.get("x_unit"),
        y_unit=item.get("y_unit"),
        color_hex=item.get("color_hex") or "#006C52",
        sort_order=int(item.get("sort_order") or sort_order),
    )
    db.session.add(ind)
    db.session.flush()
    for i, pt in enumerate(pts):
        if not _strip(pt.get("label")):
            continue
        db.session.add(
            ObsPolicyIndicatorPoint(
                indicator_id=ind.id,
                label=str(pt["label"]),
                value_numeric=Decimal(str(pt.get("value_numeric") or 0)),
                sort_order=int(pt.get("sort_order") or i),
            )
        )


def save_national_indicators(policy_id: int, items: list):
    ObsPolicyIndicator.query.filter_by(policy_id=policy_id, scope="national").delete()
    for i, item in enumerate(items or []):
        _persist_indicator(policy_id, "national", item, sort_order=i)


def save_regional_indicators(policy_id: int, reference_year_id, by_region: dict):
    q = ObsPolicyIndicator.query.filter_by(policy_id=policy_id, scope="regional")
    if reference_year_id:
        q = q.filter_by(reference_year_id=reference_year_id)
    q.delete(synchronize_session=False)
    yr_id = reference_year_id
    for rid_str, items in (by_region or {}).items():
        try:
            region_id = int(rid_str)
        except (TypeError, ValueError):
            continue
        for i, item in enumerate(items or []):
            _persist_indicator(
                policy_id,
                "regional",
                item,
                region_id=region_id,
                reference_year_id=yr_id,
                sort_order=i,
            )


def _normalize_source_type(raw) -> str:
    st = (_strip(raw) or "link").lower()
    return "pdf" if st == "pdf" else "link"


def document_to_dto(doc: ObsPolicyDocument) -> dict:
    from app.services.obs_document_storage import public_file_url

    source_type = _normalize_source_type(doc.source_type)
    is_pdf = source_type == "pdf" and bool(doc.file_path)
    href = public_file_url(doc.id) if is_pdf else (_strip(doc.url) or "")
    icon = doc.icon_key or ("picture_as_pdf" if is_pdf else "description")
    return {
        "id": doc.id,
        "title": doc.title,
        "subtitle": doc.subtitle or "",
        "sourceType": source_type,
        "url": href,
        "href": href,
        "fileName": doc.file_name or "",
        "typeLabel": doc.type_label or "",
        "icon": icon,
        "openLabel": "Télécharger le PDF" if is_pdf else "Ouvrir le lien",
    }


def document_admin_dict(doc: ObsPolicyDocument) -> dict:
    source_type = _normalize_source_type(doc.source_type)
    return {
        "id": doc.id,
        "source_type": source_type,
        "title": doc.title,
        "subtitle": doc.subtitle,
        "url": doc.url,
        "file_path": doc.file_path,
        "file_name": doc.file_name,
        "type_label": doc.type_label,
        "icon_key": doc.icon_key,
    }


def save_policy_documents(policy_id: int, items: list):
    from app.services.obs_document_storage import delete_stored_file

    old_rows = ObsPolicyDocument.query.filter_by(policy_id=policy_id).all()
    old_paths = {r.file_path for r in old_rows if r.file_path}
    new_paths = set()

    ObsPolicyDocument.query.filter_by(policy_id=policy_id).delete(synchronize_session=False)

    for item in items or []:
        title = _strip(item.get("title"))
        if not title:
            continue
        source_type = _normalize_source_type(item.get("source_type"))
        subtitle = _strip(item.get("subtitle")) or None
        type_label = _strip(item.get("type_label")) or None
        icon_key = _strip(item.get("icon_key")) or (
            "picture_as_pdf" if source_type == "pdf" else "description"
        )

        if source_type == "pdf":
            file_path = _strip(item.get("file_path"))
            if not file_path:
                continue
            new_paths.add(file_path)
            db.session.add(
                ObsPolicyDocument(
                    policy_id=policy_id,
                    source_type="pdf",
                    title=title,
                    subtitle=subtitle,
                    url=None,
                    file_path=file_path,
                    file_name=_strip(item.get("file_name")) or None,
                    type_label=type_label,
                    icon_key=icon_key,
                )
            )
        else:
            url = _strip(item.get("url"))
            if not url:
                continue
            db.session.add(
                ObsPolicyDocument(
                    policy_id=policy_id,
                    source_type="link",
                    title=title,
                    subtitle=subtitle,
                    url=url,
                    file_path=None,
                    file_name=None,
                    type_label=type_label,
                    icon_key=icon_key,
                )
            )

    for path in old_paths - new_paths:
        delete_stored_file(path)


def save_strategies(policy_id: int, items: list):
    ObsPolicyAnalysisTile.query.filter_by(policy_id=policy_id).delete()
    for i, item in enumerate(items or []):
        if (
            not _strip(item.get("label"))
            and not _strip(item.get("value_display"))
            and not _strip(item.get("subtitle"))
        ):
            continue
        db.session.add(
            ObsPolicyAnalysisTile(
                policy_id=policy_id,
                label=item.get("label"),
                value_display=item.get("value_display"),
                subtitle=item.get("subtitle"),
                sort_order=int(item.get("sort_order") or i),
            )
        )


def save_region_links(policy_id: int, enabled_region_ids: list):
    ObsPolicyRegionLink.query.filter_by(policy_id=policy_id).delete()
    for i, rid in enumerate(enabled_region_ids or []):
        db.session.add(
            ObsPolicyRegionLink(policy_id=policy_id, region_id=int(rid), sort_order=i)
        )


# Rôles legacy snapshot → type de graphique flexible (par région)
_SNAPSHOT_ROLE_CHART = {
    "line": "line",
    "compare": "bar",
    "breakdown": "doughnut",
}


def legacy_kpi_strip_to_list(kpi_strip: dict | None):
    """Convertit l'ancien format {pib, chomage, …} en liste KPI publique."""
    if not kpi_strip or not isinstance(kpi_strip, dict):
        return []
    icons = {
        "pib": "account_balance",
        "chomage": "work",
        "scol": "school",
        "amo": "health_and_safety",
    }
    out = []
    for key, icon in icons.items():
        cell = kpi_strip.get(key)
        if not cell or not isinstance(cell, dict):
            continue
        val = _strip(cell.get("value"))
        if not val:
            continue
        out.append(
            {
                "label": cell.get("label") or key,
                "value": val,
                "sub": cell.get("subtitle") or "",
                "icon": icon,
            }
        )
    return out


def admin_kpis_from_snapshot(snap: dict, reg) -> list:
    """KPIs admin flexibles à partir d'un snapshot legacy (une région)."""
    if not snap:
        return []
    items = []
    pairs = [
        ("kpi_pib", "kpi_pib_sub", "kpi_pib", "PIB régional", "du PIB national", "account_balance"),
        ("kpi_chomage", "kpi_chomage_sub", "kpi_chomage", "Chômage", "des jeunes 15–24", "work"),
        ("kpi_scol", "kpi_scol_sub", "kpi_scol", "Scolarisation sup.", "enseignement supérieur", "school"),
        ("kpi_amo", "kpi_amo_sub", "kpi_amo", "Couverture AMO", "assurance maladie", "health_and_safety"),
    ]
    for snap_val, snap_sub, reg_attr, lab, sub_ph, icon in pairs:
        val = _strip(snap.get(snap_val))
        if not val and reg is not None:
            val = _strip(getattr(reg, reg_attr, None))
        if not val:
            continue
        items.append(
            {
                "label": lab,
                "value_display": val,
                "subtitle": _strip(snap.get(snap_sub)) or sub_ph,
                "icon_key": icon,
                "sort_order": len(items),
                "is_year_variable": False,
                "year_values": [],
            }
        )
    if _strip(snap.get("value_display")):
        items.insert(
            0,
            {
                "label": _strip(snap.get("indicator_label")) or "Indicateur principal",
                "value_display": snap.get("value_display"),
                "subtitle": _strip(snap.get("delta_label")),
                "icon_key": snap.get("indicator_icon") or "water_drop",
                "sort_order": 0,
                "is_year_variable": False,
                "year_values": [],
            },
        )
    return items


def admin_indicators_from_snapshot(snap: dict) -> list:
    """Indicateurs admin flexibles à partir des graphiques snapshot (une région)."""
    charts = snap.get("charts") or {}
    out = []
    for role, chart_type in _SNAPSHOT_ROLE_CHART.items():
        ch = charts.get(role)
        if not ch or not ch.get("points"):
            continue
        pts = [
            {
                "label": p["label"],
                "value_numeric": p["value_numeric"],
                "sort_order": p.get("sort_order", i),
            }
            for i, p in enumerate(ch["points"])
            if p.get("label")
        ]
        if not pts:
            continue
        out.append(
            {
                "chart_type": chart_type,
                "title": ch.get("title") or "",
                "description": ch.get("subtitle") or "",
                "x_unit": ch.get("x_axis_label") or "",
                "y_unit": ch.get("y_axis_label") or "",
                "color_hex": "#006C52",
                "sort_order": len(out),
                "points": pts,
            }
        )
    return out
