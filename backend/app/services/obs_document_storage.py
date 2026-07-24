"""Stockage fichiers PDF — documents observatoire."""

import uuid
from pathlib import Path

from flask import current_app
from werkzeug.utils import secure_filename

ALLOWED_PDF_MIMES = frozenset({"application/pdf", "application/x-pdf"})


def upload_root() -> Path:
    root = Path(current_app.config.get("OBS_UPLOAD_ROOT", "uploads/obs"))
    root.mkdir(parents=True, exist_ok=True)
    return root.resolve()


def policy_documents_dir(policy_id: int) -> Path:
    d = upload_root() / "policies" / str(policy_id)
    d.mkdir(parents=True, exist_ok=True)
    return d


def relative_storage_key(policy_id: int, filename: str) -> str:
    safe = secure_filename(filename) or "document.pdf"
    if not safe.lower().endswith(".pdf"):
        safe = f"{safe}.pdf"
    token = uuid.uuid4().hex[:12]
    return f"policies/{policy_id}/{token}-{safe}"


def absolute_path(relative_key: str) -> Path:
    key = (relative_key or "").replace("\\", "/").lstrip("/")
    if ".." in key.split("/"):
        raise ValueError("Chemin invalide")
    return (upload_root() / key).resolve()


def validate_pdf_upload(file_storage) -> tuple[str, int]:
    if not file_storage or not file_storage.filename:
        raise ValueError("Fichier PDF requis")
    name = secure_filename(file_storage.filename) or "document.pdf"
    if not name.lower().endswith(".pdf"):
        raise ValueError("Seuls les fichiers PDF sont acceptés")
    mime = (file_storage.mimetype or "").split(";")[0].strip().lower()
    if mime and mime not in ALLOWED_PDF_MIMES:
        raise ValueError("Le fichier doit être au format PDF")
    data = file_storage.read()
    max_bytes = int(current_app.config.get("OBS_DOCUMENT_MAX_BYTES", 15 * 1024 * 1024))
    if len(data) > max_bytes:
        raise ValueError(f"PDF trop volumineux (max {max_bytes // (1024 * 1024)} Mo)")
    if not data.startswith(b"%PDF"):
        raise ValueError("Fichier PDF invalide")
    return name, len(data)


def save_pdf_upload(policy_id: int, file_storage) -> dict:
    display_name, size = validate_pdf_upload(file_storage)
    file_storage.seek(0)
    rel = relative_storage_key(policy_id, display_name)
    dest = absolute_path(rel)
    dest.parent.mkdir(parents=True, exist_ok=True)
    file_storage.save(dest)
    return {
        "file_path": rel,
        "file_name": display_name,
        "file_size": size,
    }


def delete_stored_file(relative_key: str | None) -> None:
    if not relative_key:
        return
    try:
        path = absolute_path(relative_key)
        if path.is_file():
            path.unlink()
    except (ValueError, OSError):
        pass


def public_file_url(document_id: int) -> str:
    return f"/api/obs/public/documents/{document_id}/file"
