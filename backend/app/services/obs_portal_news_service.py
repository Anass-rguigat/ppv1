"""Actualités & ressources — page d'accueil portail public."""

from datetime import date

from app.extensions import db
from app.models.observatoire import ObsPortalNewsItem, _utcnow
from app.services.obs_document_storage import delete_stored_file
from app.services.obs_portal_news_storage import (
    delete_news_files,
    save_news_document,
    save_news_image,
)

MONTHS_FR = (
    "",
    "Janvier",
    "Février",
    "Mars",
    "Avril",
    "Mai",
    "Juin",
    "Juillet",
    "Août",
    "Septembre",
    "Octobre",
    "Novembre",
    "Décembre",
)


def _format_date_fr(value: date | None) -> str:
    if not value:
        return ""
    return f"{value.day} {MONTHS_FR[value.month]} {value.year}"


def _parse_date(raw) -> date:
    if isinstance(raw, date):
        return raw
    text = str(raw or "").strip()
    if not text:
        raise ValueError("Date de publication requise")
    try:
        return date.fromisoformat(text[:10])
    except ValueError as exc:
        raise ValueError("Date invalide (format attendu : AAAA-MM-JJ)") from exc


def _normalize_resource_type(raw) -> str:
    value = (raw or "link").strip().lower()
    if value not in ("link", "document"):
        raise ValueError("Type de ressource invalide (link ou document)")
    return value


def _normalize_url(raw) -> str | None:
    text = (raw or "").strip()
    return text or None


def public_image_url(item_id: int) -> str:
    return f"/api/obs/public/news/{item_id}/image"


def public_document_url(item_id: int) -> str:
    return f"/api/obs/public/news/{item_id}/document"


def _resource_href(item: ObsPortalNewsItem) -> str:
    if item.resource_type == "document" and item.document_path:
        return public_document_url(item.id)
    return item.external_url or "#"


def serialize_public(item: ObsPortalNewsItem) -> dict:
    return {
        "id": item.id,
        "title": item.title,
        "publishedOn": item.published_on.isoformat() if item.published_on else None,
        "dateLabel": _format_date_fr(item.published_on),
        "imageUrl": public_image_url(item.id),
        "resourceType": item.resource_type,
        "href": _resource_href(item),
        "openInNewTab": item.resource_type == "link",
    }


def serialize_admin(item: ObsPortalNewsItem) -> dict:
    return {
        "id": item.id,
        "title": item.title,
        "published_on": item.published_on.isoformat() if item.published_on else None,
        "date_label": _format_date_fr(item.published_on),
        "image_path": item.image_path,
        "image_file_name": item.image_file_name,
        "image_url": public_image_url(item.id),
        "resource_type": item.resource_type,
        "external_url": item.external_url,
        "document_path": item.document_path,
        "document_file_name": item.document_file_name,
        "document_url": public_document_url(item.id) if item.document_path else None,
        "created_at": item.created_at.isoformat() if item.created_at else None,
        "updated_at": item.updated_at.isoformat() if item.updated_at else None,
    }


def list_public_news() -> dict:
    rows = (
        ObsPortalNewsItem.query.order_by(
            ObsPortalNewsItem.published_on.desc(),
            ObsPortalNewsItem.id.desc(),
        )
        .all()
    )
    return {"items": [serialize_public(r) for r in rows], "count": len(rows)}


def list_admin_news() -> list[dict]:
    rows = ObsPortalNewsItem.query.order_by(
        ObsPortalNewsItem.published_on.desc(),
        ObsPortalNewsItem.id.desc(),
    ).all()
    return [serialize_admin(r) for r in rows]


def get_admin_news(item_id: int) -> dict | None:
    item = ObsPortalNewsItem.query.get(item_id)
    return serialize_admin(item) if item else None


def get_active_news_item(item_id: int) -> ObsPortalNewsItem | None:
    return ObsPortalNewsItem.query.get(item_id)


def create_news_item(
    *,
    title: str,
    published_on,
    resource_type: str,
    external_url: str | None,
    image_file,
    document_file=None,
) -> dict:
    title = (title or "").strip()
    if not title:
        raise ValueError("Titre requis")
    if not image_file:
        raise ValueError("Image requise")

    rtype = _normalize_resource_type(resource_type)
    pub_date = _parse_date(published_on)
    url = _normalize_url(external_url)

    if rtype == "link" and not url:
        raise ValueError("Lien externe requis pour une actualité de type lien")
    if rtype == "document" and not document_file:
        raise ValueError("Document PDF requis pour une ressource de type document")

    item = ObsPortalNewsItem(
        title=title,
        published_on=pub_date,
        image_path="pending",
        resource_type=rtype,
        external_url=url if rtype == "link" else None,
    )
    db.session.add(item)
    db.session.flush()

    img_meta = save_news_image(item.id, image_file)
    item.image_path = img_meta["image_path"]
    item.image_file_name = img_meta["image_file_name"]

    if rtype == "document":
        doc_meta = save_news_document(item.id, document_file)
        item.document_path = doc_meta["document_path"]
        item.document_file_name = doc_meta["document_file_name"]

    item.updated_at = _utcnow()
    db.session.commit()
    return serialize_admin(item)


def update_news_item(
    item_id: int,
    *,
    title: str | None = None,
    published_on=None,
    resource_type: str | None = None,
    external_url: str | None = None,
    image_file=None,
    document_file=None,
    clear_document: bool = False,
) -> dict:
    item = ObsPortalNewsItem.query.get(item_id)
    if not item:
        raise ValueError("Actualité introuvable")

    if title is not None:
        title = title.strip()
        if not title:
            raise ValueError("Titre requis")
        item.title = title

    if published_on is not None:
        item.published_on = _parse_date(published_on)

    if resource_type is not None:
        item.resource_type = _normalize_resource_type(resource_type)

    if image_file and getattr(image_file, "filename", None):
        delete_stored_file(item.image_path)
        img_meta = save_news_image(item.id, image_file)
        item.image_path = img_meta["image_path"]
        item.image_file_name = img_meta["image_file_name"]

    if item.resource_type == "link":
        if external_url is not None:
            url = _normalize_url(external_url)
            if not url:
                raise ValueError("Lien externe requis")
            item.external_url = url
        if clear_document or (document_file and getattr(document_file, "filename", None)):
            delete_stored_file(item.document_path)
            item.document_path = None
            item.document_file_name = None
    else:
        item.external_url = None
        if document_file and getattr(document_file, "filename", None):
            delete_stored_file(item.document_path)
            doc_meta = save_news_document(item.id, document_file)
            item.document_path = doc_meta["document_path"]
            item.document_file_name = doc_meta["document_file_name"]
        elif clear_document:
            delete_stored_file(item.document_path)
            item.document_path = None
            item.document_file_name = None
        elif not item.document_path:
            raise ValueError("Document PDF requis")

    if item.resource_type == "link" and not item.external_url:
        raise ValueError("Lien externe requis")

    item.updated_at = _utcnow()
    db.session.commit()
    return serialize_admin(item)


def delete_news_item(item_id: int) -> bool:
    item = ObsPortalNewsItem.query.get(item_id)
    if not item:
        return False
    delete_news_files(item)
    db.session.delete(item)
    db.session.commit()
    return True
