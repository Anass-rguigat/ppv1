"""Index department_id + deleted_at pour listes politiques publiques actives/archives.

Revision ID: pp_a1b2c3d4e5f6
Revises: pp9a8b7c6d5e4
Create Date: 2026-05-15

"""

import sqlalchemy as sa
from alembic import op

revision = "pp_a1b2c3d4e5f6"
down_revision = "pp9a8b7c6d5e4"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("politiques_publiques", schema=None) as batch_op:
        batch_op.create_index(
            "ix_politiques_publiques_department_deleted",
            ["department_id", "deleted_at"],
            unique=False,
        )


def downgrade():
    with op.batch_alter_table("politiques_publiques", schema=None) as batch_op:
        batch_op.drop_index("ix_politiques_publiques_department_deleted")
