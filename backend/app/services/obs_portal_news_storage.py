"""Stockage images et documents — actualités portail public."""

import uuid
from pathlib import Path

from werkzeug.utils import secure_filename

from app.services.obs_document_storage import absolute_path, delete_stored_file, upload_root

ALLOWED_IMAGE_MIMES = frozenset(
    {"image/jpeg", "image/png", "image/webp", "image/gif", "image/jpg"}
)
ALLOWED_IMAGE_EXT = frozenset({".jpg", ".jpeg", ".png", ".webp", ".gif"})
ALLOWED_DOC_MIMES = frozenset({"application/pdf", "application/x-pdf"})


def _news_dir(item_id: int) -> Path:
    d = upload_root() / "portal-news" / str(item_id)
    d.mkdir(parents=True, exist_ok=True)
    return d


def _relative_key(item_id: int, filename: str, *, prefix: str) -> str:
    safe = secure_filename(filename) or f"{prefix}.bin"
    token = uuid.uuid4().hex[:12]
    return f"portal-news/{item_id}/{prefix}-{token}-{safe}"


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
    max_bytes = 8 * 1024 * 1024
    if len(data) > max_bytes:
        raise ValueError("Image trop volumineuse (max 8 Mo)")
    if not data:
        raise ValueError("Fichier image vide")
    return name, data


def _validate_document(file_storage) -> tuple[str, bytes]:
    if not file_storage or not file_storage.filename:
        raise ValueError("Document requis")
    name = secure_filename(file_storage.filename) or "document.pdf"
    if not name.lower().endswith(".pdf"):
        raise ValueError("Seuls les fichiers PDF sont acceptés")
    mime = (file_storage.mimetype or "").split(";")[0].strip().lower()
    if mime and mime not in ALLOWED_DOC_MIMES:
        raise ValueError("Le document doit être au format PDF")
    data = file_storage.read()
    max_bytes = 15 * 1024 * 1024
    if len(data) > max_bytes:
        raise ValueError("PDF trop volumineux (max 15 Mo)")
    if not data.startswith(b"%PDF"):
        raise ValueError("Fichier PDF invalide")
    return name, data


def save_news_image(item_id: int, file_storage) -> dict:
    display_name, data = _validate_image(file_storage)
    rel = _relative_key(item_id, display_name, prefix="img")
    dest = absolute_path(rel)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
    return {"image_path": rel, "image_file_name": display_name}


def save_news_document(item_id: int, file_storage) -> dict:
    display_name, data = _validate_document(file_storage)
    rel = _relative_key(item_id, display_name, prefix="doc")
    dest = absolute_path(rel)
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
    return {"document_path": rel, "document_file_name": display_name}


def delete_news_files(item) -> None:
    delete_stored_file(getattr(item, "image_path", None))
    delete_stored_file(getattr(item, "document_path", None))
    try:
        folder = _news_dir(item.id)
        if folder.is_dir() and not any(folder.iterdir()):
            folder.rmdir()
    except OSError:
        pass


def resolve_file_path(relative_key: str | None) -> Path:
    return absolute_path(relative_key)
