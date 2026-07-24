"""drop obs risk category and actions columns

Revision ID: o22a1b2c3d4e
Revises: o21b2c3d4e5f
Create Date: 2026-06-07

"""
import sqlalchemy as sa
from alembic import op

revision = "o22a1b2c3d4e"
down_revision = "o21b2c3d4e5f"
branch_labels = None
depends_on = None


def upgrade():
    op.drop_column("obs_policy_risk_entries", "actions_json")
    op.drop_column("obs_policy_risk_entries", "category")


def downgrade():
    op.add_column("obs_policy_risk_entries", sa.Column("category", sa.String(length=64), nullable=False, server_default="gouvernance"))
    op.add_column("obs_policy_risk_entries", sa.Column("actions_json", sa.Text(), nullable=True))
    op.alter_column("obs_policy_risk_entries", "category", server_default=None)
