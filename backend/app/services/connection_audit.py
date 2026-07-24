"""Contexte de connexion pour audit (IP, navigateur, localisation approximative, etc.)."""

from __future__ import annotations

import ipaddress
import json
from typing import Any
from urllib.error import URLError
from urllib.request import urlopen

from flask import Request as FlaskRequest


def get_client_ip(req: FlaskRequest) -> str:
    """Adresse IP du client (premier saut de X-Forwarded-For si présent)."""
    xff = (req.headers.get("X-Forwarded-For") or "").strip()
    if xff:
        return xff.split(",")[0].strip()
    if req.access_route:
        return req.access_route[0] or ""
    return (req.remote_addr or "").strip()


def _is_private_or_local_ip(ip: str) -> bool:
    if not ip:
        return True
    try:
        addr = ipaddress.ip_address(ip.split("%")[0])
        return addr.is_private or addr.is_loopback or addr.is_link_local or addr.is_reserved
    except ValueError:
        return True


def _ua_hint(ua: str) -> dict[str, str]:
    if not ua:
        return {"navigateur_resume": "Non communiqué", "systeme_resume": "Non communiqué"}
    ual = ua.lower()
    browser = "Navigateur inconnu"
    if "edg/" in ual or "edgios" in ual:
        browser = "Microsoft Edge"
    elif "opr/" in ual or "opera" in ual:
        browser = "Opera"
    elif "firefox/" in ual:
        browser = "Mozilla Firefox"
    elif "safari/" in ual and "chrome" not in ual:
        browser = "Safari"
    elif "chrome/" in ual or "crios/" in ual:
        browser = "Google Chrome"
    elif "trident/" in ual or "msie" in ual:
        browser = "Internet Explorer / moteur legacy"

    os_name = "Système inconnu"
    if "windows nt 10" in ual:
        os_name = "Windows 10 ou 11"
    elif "windows nt" in ual:
        os_name = "Windows"
    elif "mac os x" in ual or "macintosh" in ual:
        os_name = "macOS"
    elif "android" in ual:
        os_name = "Android"
    elif "iphone" in ual or "ipad" in ual:
        os_name = "iOS (iPhone / iPad)"
    elif "linux" in ual:
        os_name = "Linux"

    return {"navigateur_resume": browser, "systeme_resume": os_name}


def _geo_from_ip(ip: str) -> dict[str, Any]:
    """Géolocalisation indicative via ip-api.com (HTTP, gratuit, sans clé). Échec silencieux."""
    out: dict[str, Any] = {}
    if _is_private_or_local_ip(ip):
        out["geo_note"] = (
            "Adresse réseau locale ou privée : la position géographique précise "
            "par adresse IP n'est pas disponible pour cette connexion."
        )
        return out
    url = (
        f"http://ip-api.com/json/{ip}"
        "?fields=status,country,countryCode,regionName,city,zip,lat,lon,isp,org,query&lang=fr"
    )
    try:
        with urlopen(url, timeout=2.5) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
        data = json.loads(raw)
    except (URLError, TimeoutError, json.JSONDecodeError, ValueError):
        return {"geo_note": "Localisation approximative par IP momentanément indisponible."}

    if data.get("status") != "success":
        return {"geo_note": "Localisation approximative par IP non déterminée."}

    out["geo_country"] = data.get("country")
    out["geo_country_code"] = data.get("countryCode")
    out["geo_region"] = data.get("regionName")
    out["geo_city"] = data.get("city")
    out["geo_postal_code"] = data.get("zip")
    out["geo_latitude"] = data.get("lat")
    out["geo_longitude"] = data.get("lon")
    out["geo_isp"] = data.get("isp")
    out["geo_org"] = data.get("org")
    out["geo_note"] = (
        "Position indicative dérivée de l'adresse IP (ville / région). "
        "Elle peut différer du lieu réel (VPN, opérateur mobile, etc.)."
    )
    return out


def _scrub_client_context(ctx: dict[str, Any] | None) -> dict[str, Any]:
    if not ctx:
        return {}
    allowed_keys = {
        "timezone",
        "languages",
        "screen_width",
        "screen_height",
        "color_depth",
        "hardware_concurrency",
        "device_memory",
        "platform",
        "referrer",
        "connection_effective_type",
        "viewport_width",
        "viewport_height",
    }
    cleaned: dict[str, Any] = {}
    for k, v in ctx.items():
        if k not in allowed_keys:
            continue
        if isinstance(v, str):
            s = v.strip()
            if len(s) > 2048:
                s = s[:2048] + "…"
            cleaned[k] = s
        elif isinstance(v, (int, float)) and not isinstance(v, bool):
            cleaned[k] = v
        elif v is None:
            continue
    return cleaned


def build_login_audit_meta(
    req: FlaskRequest,
    client_context: dict[str, Any] | None,
    *,
    include_geo: bool = True,
) -> dict[str, Any]:
    """Méta pour write_audit_log lors d'une connexion réussie."""
    ip = get_client_ip(req)
    ua = (req.headers.get("User-Agent") or "").strip()
    xff_full = (req.headers.get("X-Forwarded-For") or "").strip()
    accept_lang = (req.headers.get("Accept-Language") or "").strip()
    referer_server = (req.headers.get("Referer") or "").strip()
    if len(referer_server) > 500:
        referer_server = referer_server[:500] + "…"

    hints = _ua_hint(ua)
    meta: dict[str, Any] = {
        "ip_address": ip or "Inconnue",
        "user_agent": ua[:2000] if len(ua) > 2000 else ua,
        "navigateur_resume": hints["navigateur_resume"],
        "systeme_resume": hints["systeme_resume"],
        "accept_language": accept_lang[:500] if accept_lang else "",
        "referer_header": referer_server,
    }
    if xff_full:
        meta["x_forwarded_for"] = xff_full[:500] if len(xff_full) > 500 else xff_full

    scrubbed = _scrub_client_context(client_context)
    if scrubbed.get("referrer"):
        meta["referrer_client"] = scrubbed["referrer"][:500]
    for k in (
        "timezone",
        "languages",
        "screen_width",
        "screen_height",
        "color_depth",
        "hardware_concurrency",
        "device_memory",
        "platform",
        "connection_effective_type",
        "viewport_width",
        "viewport_height",
    ):
        if k in scrubbed:
            meta[k] = scrubbed[k]

    meta["adresse_mac_note"] = (
        "L'adresse MAC de l'appareil n'est pas accessible depuis un navigateur web "
        "(isolation de sécurité des plateformes). Seule l'adresse IP publique vue par le serveur "
        "et le contexte navigateur ci-dessous sont enregistrés."
    )

    if include_geo:
        meta.update(_geo_from_ip(ip))

    return meta


def build_light_request_meta(req: FlaskRequest) -> dict[str, Any]:
    """Pour token refresh / logout : IP + UA courte, sans appel géo."""
    ip = get_client_ip(req)
    ua = (req.headers.get("User-Agent") or "").strip()
    hints = _ua_hint(ua)
    return {
        "ip_address": ip or "Inconnue",
        "navigateur_resume": hints["navigateur_resume"],
        "systeme_resume": hints["systeme_resume"],
        "user_agent": ua[:500] if len(ua) > 500 else ua,
    }
