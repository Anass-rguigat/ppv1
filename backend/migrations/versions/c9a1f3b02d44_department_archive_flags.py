"""department archive flags

Revision ID: c9a1f3b02d44
Revises: b7e2f9aa3c01
Create Date: 2026-05-01

"""
import sqlalchemy as sa
from alembic import op

revision = "c9a1f3b02d44"
down_revision = "b7e2f9aa3c01"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "departments",
        sa.Column(
            "is_archived",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("0"),
        ),
    )
    op.add_column(
        "departments",
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
    )
    with op.batch_alter_table("departments", schema=None) as batch_op:
        batch_op.create_index(
            batch_op.f("ix_departments_is_archived"), ["is_archived"], unique=False
        )
        batch_op.create_index(
            batch_op.f("ix_departments_archived_at"), ["archived_at"], unique=False
        )


def downgrade():
    with op.batch_alter_table("departments", schema=None) as batch_op:
        batch_op.drop_index(batch_op.f("ix_departments_archived_at"))
        batch_op.drop_index(batch_op.f("ix_departments_is_archived"))
    op.drop_column("departments", "archived_at")
    op.drop_column("departments", "is_archived")
