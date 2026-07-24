"""add strategic_horizon to obs_policies

Revision ID: o25d4e5f6a7b
Revises: o24c3d4e5f6a
Create Date: 2026-06-07

"""
import sqlalchemy as sa
from alembic import op

revision = "o25d4e5f6a7b"
down_revision = "o24c3d4e5f6a"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "obs_policies",
        sa.Column("strategic_horizon", sa.String(length=32), nullable=True),
    )


def downgrade():
    op.drop_column("obs_policies", "strategic_horizon")
