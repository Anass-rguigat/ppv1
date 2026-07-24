"""Extend departments.name for full ministry labels."""

from alembic import op
import sqlalchemy as sa

revision = "o32e1f2a3b4c"
down_revision = "o31d0e1f2a3b"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("departments", schema=None) as batch_op:
        batch_op.alter_column(
            "name",
            existing_type=sa.String(length=100),
            type_=sa.String(length=512),
            existing_nullable=False,
        )


def downgrade():
    with op.batch_alter_table("departments", schema=None) as batch_op:
        batch_op.alter_column(
            "name",
            existing_type=sa.String(length=512),
            type_=sa.String(length=100),
            existing_nullable=False,
        )
