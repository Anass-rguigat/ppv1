"""Stockage images — contenu éditorial portail public (CMS pages)."""

import uuid
from pathlib import Path

from werkzeug.utils import secure_filename

from app.services.obs_document_storage import absolute_path, delete_stored_file

ALLOWED_IMAGE_MIMES = frozenset(
    {"image/jpeg", "image/png", "image/webp", "image/gif", "image/jpg"}
)
ALLOWED_IMAGE_EXT = frozenset({".jpg", ".jpeg", ".png", ".webp", ".gif"})
MAX_IMAGE_BYTES = 8 * 1024 * 1024


def is_managed_portal_asset(path: str | None) -> bool:
    key = (path or "").replace("\\", "/").lstrip("/")
    return key.startswith("portal-content/")


def _validate_image(file_storage) -> tuple[str, bytes]:
    if not file_storage or not file_storage.filename:
        raise ValueError("Image requise")
    name = secure_filename(file_storage.filename) or "image.jpg"
    ext = Path(name).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXT:
        raise ValueError("Image acceptée : JPG, PNG, WEBP ou GIF")
    mime = (file_storage.mimetype or "").split(";")[0].strip().lower()
    if mime and mime not in ALLOWED_IMAGE_MIMES:
        raise ValueError("Format d'image non supporté")
    data = file_storage.read()
    if len(data) > MAX_IMAGE_BYTES:
        raise ValueError("Image trop volumineuse (max 8 Mo)")
    if not data:
        raise ValueError("Fichier image vide")
    return name, data


def save_portal_content_image(page_key: str, asset_key: str, file_storage) -> dict:
    display_name, data = _validate_image(file_storage)
    safe = secure_filename(display_name) or "image.jpg"
    token = uuid.uuid4().hex[:12]
    rel = f"portal-content/{page_key}/{asset_key}-{token}-{safe}"
    dest = absolute_path(rel)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
    return {"path": rel, "file_name": display_name}


def delete_portal_asset_if_managed(path: str | None) -> None:
    if is_managed_portal_asset(path):
        delete_stored_file(path)


def resolve_portal_asset_file(path: str | None) -> Path:
    if not is_managed_portal_asset(path):
        raise ValueError("Fichier invalide")
    file_path = absolute_path(path)
    if not file_path.is_file():
        raise FileNotFoundError("Fichier introuvable")
    return file_path


def mime_for_path(path: str) -> str:
    ext = Path(path).suffix.lower()
    if ext in {".jpg", ".jpeg"}:
        return "image/jpeg"
    if ext == ".png":
        return "image/png"
    if ext == ".webp":
        return "image/webp"
    if ext == ".gif":
        return "image/gif"
    return "application/octet-stream"
