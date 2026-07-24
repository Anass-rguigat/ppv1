from flask import Blueprint, jsonify, request, send_file

from app.models.observatoire import ObsPolicy, ObsPolicyDocument
from app.services.observatoire_service import (
    build_navigation,
    build_portal_domains,
    build_portal_policies_preview,
    build_portal_stats,
    get_public_policy_bundle,
    list_reference_years,
    list_regions,
)
from app.services.obs_cartography_service import build_cartography_payload
from app.services.obs_interdependence_service import (
    build_interdependence_matrix_payload,
    build_interdependence_navigation_payload,
)
from app.services.obs_stakeholder_service import (
    build_stakeholder_matrix_payload,
    build_stakeholder_navigation_payload,
)
from app.services.obs_risk_service import (
    build_risk_matrix_payload,
    build_risk_navigation_payload,
)
from app.services.obs_portal_news_service import get_active_news_item, list_public_news
from app.services.obs_portal_content_service import (
    PAGE_KEYS,
    get_all_page_content,
    get_page_content,
    save_page_content,
    serialize_admin_catalog,
)

obs_public_bp = Blueprint("obs_public", __name__, url_prefix="/api/obs/public")


@obs_public_bp.get("/navigation")
def public_navigation():
    resp = jsonify(build_navigation())
    resp.headers["Cache-Control"] = "public, max-age=120"
    return resp


@obs_public_bp.get("/stats")
def public_stats():
    resp = jsonify(build_portal_stats())
    resp.headers["Cache-Control"] = "public, max-age=120"
    return resp


@obs_public_bp.get("/domains")
def public_domains():
    resp = jsonify(build_portal_domains())
    resp.headers["Cache-Control"] = "public, max-age=120"
    return resp


@obs_public_bp.get("/policies/preview")
def public_policies_preview():
    resp = jsonify(build_portal_policies_preview())
    resp.headers["Cache-Control"] = "public, max-age=120"
    return resp


@obs_public_bp.get("/news")
def public_news():
    resp = jsonify(list_public_news())
    resp.headers["Cache-Control"] = "public, max-age=120"
    return resp


@obs_public_bp.get("/news/<int:item_id>/image")
def public_news_image(item_id):
    item = get_active_news_item(item_id)
    if not item or not item.image_path:
        return jsonify({"error": "Image introuvable"}), 404
    try:
        from app.services.obs_portal_news_storage import resolve_file_path

        path = resolve_file_path(item.image_path)
    except ValueError:
        return jsonify({"error": "Fichier invalide"}), 404
    if not path.is_file():
        return jsonify({"error": "Image introuvable"}), 404
    ext = (item.image_file_name or path.suffix or "").lower()
    mime = "image/jpeg"
    if ext.endswith(".png"):
        mime = "image/png"
    elif ext.endswith(".webp"):
        mime = "image/webp"
    elif ext.endswith(".gif"):
        mime = "image/gif"
    return send_file(
        path,
        mimetype=mime,
        as_attachment=False,
        download_name=item.image_file_name or "image.jpg",
        max_age=3600,
    )


@obs_public_bp.get("/news/<int:item_id>/document")
def public_news_document(item_id):
    item = get_active_news_item(item_id)
    if not item or item.resource_type != "document" or not item.document_path:
        return jsonify({"error": "Document introuvable"}), 404
    try:
        from app.services.obs_portal_news_storage import resolve_file_path

        path = resolve_file_path(item.document_path)
    except ValueError:
        return jsonify({"error": "Fichier invalide"}), 404
    if not path.is_file():
        return jsonify({"error": "Document introuvable"}), 404
    return send_file(
        path,
        mimetype="application/pdf",
        as_attachment=False,
        download_name=item.document_file_name or "document.pdf",
        max_age=3600,
    )


@obs_public_bp.get("/reference-years")
def public_years():
    return jsonify(list_reference_years())


@obs_public_bp.get("/regions")
def public_regions():
    return jsonify(list_regions())


@obs_public_bp.get("/cartography")
def public_cartography():
    resp = jsonify(build_cartography_payload())
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    resp.headers["Pragma"] = "no-cache"
    return resp


@obs_public_bp.get("/interdependences")
def public_interdependences_navigation():
    resp = jsonify(build_interdependence_navigation_payload())
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    resp.headers["Pragma"] = "no-cache"
    return resp


@obs_public_bp.get("/interdependences/policies/<policy_key>")
def public_interdependences_matrix(policy_key):
    payload = build_interdependence_matrix_payload(policy_key)
    if not payload:
        return jsonify({"error": "Matrice introuvable"}), 404
    resp = jsonify(payload)
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    resp.headers["Pragma"] = "no-cache"
    return resp


@obs_public_bp.get("/stakeholders")
def public_stakeholders_navigation():
    resp = jsonify(build_stakeholder_navigation_payload())
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    resp.headers["Pragma"] = "no-cache"
    return resp


@obs_public_bp.get("/stakeholders/policies/<policy_key>")
def public_stakeholders_matrix(policy_key):
    payload = build_stakeholder_matrix_payload(policy_key)
    if not payload:
        return jsonify({"error": "Matrice introuvable"}), 404
    resp = jsonify(payload)
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    resp.headers["Pragma"] = "no-cache"
    return resp


@obs_public_bp.get("/risks")
def public_risks_navigation():
    resp = jsonify(build_risk_navigation_payload())
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    resp.headers["Pragma"] = "no-cache"
    return resp


@obs_public_bp.get("/risks/policies/<policy_key>")
def public_risks_matrix(policy_key):
    payload = build_risk_matrix_payload(policy_key)
    if not payload:
        return jsonify({"error": "Matrice introuvable"}), 404
    resp = jsonify(payload)
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    resp.headers["Pragma"] = "no-cache"
    return resp


@obs_public_bp.get("/policies/<slug>")
def public_policy(slug):
    year = request.args.get("year", type=int)
    bundle = get_public_policy_bundle(slug, year)
    if not bundle:
        return jsonify({"error": "Fiche introuvable"}), 404
    return jsonify(bundle)


@obs_public_bp.get("/page-content")
def public_page_content_all():
    resp = jsonify(get_all_page_content())
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    return resp


@obs_public_bp.get("/page-content/<page_key>")
def public_page_content_one(page_key):
    if page_key not in PAGE_KEYS:
        return jsonify({"error": "Page introuvable"}), 404
    resp = jsonify(get_page_content(page_key))
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    return resp


@obs_public_bp.get("/page-content/asset")
def public_page_content_asset():
    path = (request.args.get("path") or "").strip()
    if not path:
        return jsonify({"error": "Chemin requis"}), 400
    try:
        from app.services.obs_portal_content_storage import mime_for_path, resolve_portal_asset_file

        file_path = resolve_portal_asset_file(path)
    except ValueError:
        return jsonify({"error": "Fichier invalide"}), 404
    except FileNotFoundError:
        return jsonify({"error": "Fichier introuvable"}), 404
    response = send_file(
        file_path,
        mimetype=mime_for_path(path),
        as_attachment=False,
        max_age=0,
    )
    response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate"
    return response


@obs_public_bp.get("/documents/<int:document_id>/file")
def public_policy_document_file(document_id):
    doc = ObsPolicyDocument.query.get_or_404(document_id)
    if doc.source_type != "pdf" or not doc.file_path:
        return jsonify({"error": "Document introuvable"}), 404
    policy = ObsPolicy.query.filter_by(id=doc.policy_id).first()
    if not policy:
        return jsonify({"error": "Document introuvable"}), 404
    try:
        from app.services.obs_document_storage import absolute_path

        path = absolute_path(doc.file_path)
    except ValueError:
        return jsonify({"error": "Fichier invalide"}), 404
    if not path.is_file():
        return jsonify({"error": "Fichier introuvable"}), 404
    return send_file(
        path,
        mimetype="application/pdf",
        as_attachment=False,
        download_name=doc.file_name or "document.pdf",
        max_age=3600,
    )
