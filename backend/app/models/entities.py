from datetime import datetime, timezone
from enum import Enum

from sqlalchemy import event
from sqlalchemy.orm.attributes import flag_modified

from app.extensions import db


def now_utc():
    return datetime.now(timezone.utc)


class RoleName(str, Enum):
    ADMIN = "ADMIN"
    CREATOR = "CREATOR"
    VALIDATOR = "VALIDATOR"


class Department(db.Model):
    __tablename__ = "departments"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(512), unique=True, nullable=False)
    abbr = db.Column(db.String(16), nullable=False, default="")
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    is_archived = db.Column(db.Boolean, default=False, nullable=False, index=True)
    archived_at = db.Column(db.DateTime(timezone=True), nullable=True, index=True)


class Role(db.Model):
    __tablename__ = "roles"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), unique=True, nullable=False, index=True)
    description = db.Column(db.Text, nullable=True)


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    # Incrémenté si refresh JWT révoqué rejoué (révocation de la « famille » de sessions).
    token_version = db.Column(db.Integer, nullable=False, default=0)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    full_name = db.Column(db.String(120), nullable=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    is_active = db.Column(db.Boolean, default=True, nullable=False, index=True)
    role_id = db.Column(db.Integer, db.ForeignKey("roles.id"), nullable=False, index=True)
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False
    )
    role = db.relationship("Role", lazy="joined")
    department = db.relationship("Department", lazy="joined")


class Notification(db.Model):
    __tablename__ = "notifications"
    id = db.Column(db.Integer, primary_key=True)
    recipient_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    actor_user_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=True, index=True
    )
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    entity_type = db.Column(db.String(64), nullable=False, index=True)
    entity_id = db.Column(db.Integer, nullable=False, index=True)
    message = db.Column(db.String(255), nullable=False)
    is_read = db.Column(db.Boolean, default=False, nullable=False, index=True)
    is_resolved = db.Column(db.Boolean, default=False, nullable=False, index=True)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    resolved_at = db.Column(db.DateTime(timezone=True), nullable=True)

    recipient = db.relationship("User", foreign_keys=[recipient_id])
    actor = db.relationship("User", foreign_keys=[actor_user_id])


class RefreshTokenBlocklist(db.Model):
    __tablename__ = "refresh_token_blocklist"
    id = db.Column(db.Integer, primary_key=True)
    jti = db.Column(db.String(36), nullable=False, unique=True, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)


class PolitiquePublique(db.Model):
    """Politique suivie dans le cadrage (référentiel ou « Autre »)."""

    __tablename__ = "politiques_publiques"
    __table_args__ = (
        db.UniqueConstraint(
            "department_id",
            "canonical_key",
            name="uq_politique_dept_canonical",
        ),
    )

    id = db.Column(db.Integer, primary_key=True)
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    domain_id = db.Column(
        db.Integer, db.ForeignKey("obs_domains.id"), nullable=True, index=True
    )
    created_by_user_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=False, index=True
    )
    source = db.Column(db.String(16), nullable=False)
    canonical_key = db.Column(db.String(512), nullable=False)
    referentiel_title = db.Column(db.String(512), nullable=True)
    policy_meta = db.Column(db.JSON, nullable=False, default=dict)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True, index=True)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False
    )

    department = db.relationship("Department", lazy="joined")
    domain = db.relationship("ObsDomain", lazy="joined", foreign_keys=[domain_id])
    created_by = db.relationship("User", lazy="joined", foreign_keys=[created_by_user_id])


class InterdependanceSubmission(db.Model):
    __tablename__ = "interdependances"

    id = db.Column(db.Integer, primary_key=True)
    politique_publique_id = db.Column(
        db.Integer, db.ForeignKey("politiques_publiques.id"), nullable=True, index=True
    )
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    status = db.Column(db.String(32), nullable=False, default="in_review", index=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    published_at = db.Column(db.DateTime(timezone=True), nullable=True)
    published_by_user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True, index=True)
    payload = db.Column(db.JSON, nullable=False, default=dict)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False
    )

    user = db.relationship("User", lazy="joined", foreign_keys=[user_id])
    published_by = db.relationship("User", foreign_keys=[published_by_user_id], lazy="select")
    department = db.relationship("Department", lazy="joined")
    ref_politique_publique = db.relationship(
        "PolitiquePublique", foreign_keys=[politique_publique_id], lazy="select"
    )


class PartiePrenanteSubmission(db.Model):
    __tablename__ = "parties_prenantes"

    id = db.Column(db.Integer, primary_key=True)
    politique_publique_id = db.Column(
        db.Integer, db.ForeignKey("politiques_publiques.id"), nullable=True, index=True
    )
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    status = db.Column(db.String(32), nullable=False, default="in_review", index=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    published_at = db.Column(db.DateTime(timezone=True), nullable=True)
    published_by_user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True, index=True)
    payload = db.Column(db.JSON, nullable=False, default=dict)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False
    )

    user = db.relationship("User", lazy="joined", foreign_keys=[user_id])
    published_by = db.relationship("User", foreign_keys=[published_by_user_id], lazy="select")
    department = db.relationship("Department", lazy="joined")
    ref_politique_publique = db.relationship(
        "PolitiquePublique", foreign_keys=[politique_publique_id], lazy="select"
    )


class RisqueSubmission(db.Model):
    __tablename__ = "risques"

    id = db.Column(db.Integer, primary_key=True)
    politique_publique_id = db.Column(
        db.Integer, db.ForeignKey("politiques_publiques.id"), nullable=True, index=True
    )
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    status = db.Column(db.String(32), nullable=False, default="in_review", index=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    published_at = db.Column(db.DateTime(timezone=True), nullable=True)
    published_by_user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True, index=True)
    payload = db.Column(db.JSON, nullable=False, default=dict)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False
    )

    user = db.relationship("User", lazy="joined", foreign_keys=[user_id])
    published_by = db.relationship("User", foreign_keys=[published_by_user_id], lazy="select")
    department = db.relationship("Department", lazy="joined")
    ref_politique_publique = db.relationship(
        "PolitiquePublique", foreign_keys=[politique_publique_id], lazy="select"
    )


class ValidationCadrageSubmission(db.Model):
    __tablename__ = "validation_cadrage"

    id = db.Column(db.Integer, primary_key=True)
    politique_publique_id = db.Column(
        db.Integer, db.ForeignKey("politiques_publiques.id"), nullable=True, index=True
    )
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    status = db.Column(db.String(32), nullable=False, default="in_review", index=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    published_at = db.Column(db.DateTime(timezone=True), nullable=True)
    published_by_user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True, index=True)
    payload = db.Column(db.JSON, nullable=False, default=dict)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False
    )

    user = db.relationship("User", lazy="joined", foreign_keys=[user_id])
    published_by = db.relationship("User", foreign_keys=[published_by_user_id], lazy="select")
    department = db.relationship("Department", lazy="joined")
    ref_politique_publique = db.relationship(
        "PolitiquePublique", foreign_keys=[politique_publique_id], lazy="select"
    )


class EvaluationNoteSubmission(db.Model):
    __tablename__ = "evaluation_notes"

    id = db.Column(db.Integer, primary_key=True)
    politique_publique_id = db.Column(
        db.Integer, db.ForeignKey("politiques_publiques.id"), nullable=True, index=True
    )
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    status = db.Column(db.String(32), nullable=False, default="in_review", index=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    published_at = db.Column(db.DateTime(timezone=True), nullable=True)
    published_by_user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True, index=True)
    payload = db.Column(db.JSON, nullable=False, default=dict)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False
    )

    user = db.relationship("User", lazy="joined", foreign_keys=[user_id])
    published_by = db.relationship("User", foreign_keys=[published_by_user_id], lazy="select")
    department = db.relationship("Department", lazy="joined")
    ref_politique_publique = db.relationship(
        "PolitiquePublique", foreign_keys=[politique_publique_id], lazy="select"
    )


@event.listens_for(EvaluationNoteSubmission, "before_update")
def _evaluation_note_payload_persist(_mapper, _connection, target):
    """Force l'écriture du JSON payload (historique) à chaque mise à jour."""
    if isinstance(getattr(target, "payload", None), dict):
        flag_modified(target, "payload")


class FormalisationSubmission(db.Model):
    __tablename__ = "formalisation_submissions"

    id = db.Column(db.Integer, primary_key=True)
    politique_publique_id = db.Column(
        db.Integer, db.ForeignKey("politiques_publiques.id"), nullable=True, index=True
    )
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    status = db.Column(db.String(32), nullable=False, default="in_review", index=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    published_at = db.Column(db.DateTime(timezone=True), nullable=True)
    published_by_user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True, index=True)
    payload = db.Column(db.JSON, nullable=False, default=dict)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False
    )

    user = db.relationship("User", lazy="joined", foreign_keys=[user_id])
    published_by = db.relationship("User", foreign_keys=[published_by_user_id], lazy="select")
    department = db.relationship("Department", lazy="joined")
    ref_politique_publique = db.relationship(
        "PolitiquePublique", foreign_keys=[politique_publique_id], lazy="select"
    )


@event.listens_for(FormalisationSubmission, "before_update")
def _formalisation_payload_persist(_mapper, _connection, target):
    if isinstance(getattr(target, "payload", None), dict):
        flag_modified(target, "payload")


class ChecklistAdoptionSubmission(db.Model):
    __tablename__ = "checklist_adoption_submissions"

    id = db.Column(db.Integer, primary_key=True)
    politique_publique_id = db.Column(
        db.Integer, db.ForeignKey("politiques_publiques.id"), nullable=True, index=True
    )
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    status = db.Column(db.String(32), nullable=False, default="in_review", index=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    published_at = db.Column(db.DateTime(timezone=True), nullable=True)
    published_by_user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True, index=True)
    payload = db.Column(db.JSON, nullable=False, default=dict)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False
    )

    user = db.relationship("User", lazy="joined", foreign_keys=[user_id])
    published_by = db.relationship("User", foreign_keys=[published_by_user_id], lazy="select")
    department = db.relationship("Department", lazy="joined")
    ref_politique_publique = db.relationship(
        "PolitiquePublique", foreign_keys=[politique_publique_id], lazy="select"
    )


@event.listens_for(ChecklistAdoptionSubmission, "before_update")
def _checklist_adoption_payload_persist(_mapper, _connection, target):
    if isinstance(getattr(target, "payload", None), dict):
        flag_modified(target, "payload")


class ProblematiqueSubmission(db.Model):
    __tablename__ = "problematiques"

    id = db.Column(db.Integer, primary_key=True)
    politique_publique_id = db.Column(
        db.Integer, db.ForeignKey("politiques_publiques.id"), nullable=True, index=True
    )
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    status = db.Column(db.String(32), nullable=False, default="in_review", index=True)
    rejection_reason = db.Column(db.Text, nullable=True)
    published_at = db.Column(db.DateTime(timezone=True), nullable=True)
    published_by_user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    deleted_at = db.Column(db.DateTime(timezone=True), nullable=True, index=True)
    payload = db.Column(db.JSON, nullable=False, default=dict)
    created_at = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False)
    updated_at = db.Column(
        db.DateTime(timezone=True), default=now_utc, onupdate=now_utc, nullable=False
    )

    user = db.relationship("User", lazy="joined", foreign_keys=[user_id])
    published_by = db.relationship("User", foreign_keys=[published_by_user_id], lazy="select")
    department = db.relationship("Department", lazy="joined")
    ref_politique_publique = db.relationship(
        "PolitiquePublique", foreign_keys=[politique_publique_id], lazy="select"
    )


class AuditLog(db.Model):
    __tablename__ = "audit_logs"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True, index=True)
    action = db.Column(db.String(100), nullable=False, index=True)
    entity_type = db.Column(db.String(100), nullable=False, index=True)
    entity_id = db.Column(db.String(100), nullable=False, index=True)
    timestamp = db.Column(db.DateTime(timezone=True), default=now_utc, nullable=False, index=True)
    meta = db.Column(db.JSON, nullable=True)

    user = db.relationship("User", foreign_keys=[user_id])


@event.listens_for(AuditLog, "before_update")
def _prevent_audit_log_update(*_args, **_kwargs):
    raise ValueError("Audit logs are immutable")


@event.listens_for(AuditLog, "before_delete")
def _prevent_audit_log_delete(*_args, **_kwargs):
    raise ValueError("Audit logs are immutable")
