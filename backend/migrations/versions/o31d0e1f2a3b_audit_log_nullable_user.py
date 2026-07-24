"""Audit logs: user_id nullable for unauthenticated security events."""

from alembic import op
import sqlalchemy as sa

revision = "o31d0e1f2a3b"
down_revision = "o30c9d0e1f2a"
branch_labels = None
depends_on = None


def upgrade():
    op.alter_column(
        "audit_logs",
        "user_id",
        existing_type=sa.Integer(),
        nullable=True,
    )


def downgrade():
    op.alter_column(
        "audit_logs",
        "user_id",
        existing_type=sa.Integer(),
        nullable=False,
    )
