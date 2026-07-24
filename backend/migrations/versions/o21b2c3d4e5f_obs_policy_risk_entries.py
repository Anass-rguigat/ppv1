"""obs policy risk matrix entries

Revision ID: o21b2c3d4e5f
Revises: o20a1b2c3d4e
Create Date: 2026-06-07

"""
import sqlalchemy as sa
from alembic import op

revision = "o21b2c3d4e5f"
down_revision = "o20a1b2c3d4e"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "obs_policy_risk_entries",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("obs_policy_id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=512), nullable=False),
        sa.Column("impact", sa.Integer(), nullable=False),
        sa.Column("probability", sa.Integer(), nullable=False),
        sa.Column("category", sa.String(length=64), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("actions_json", sa.Text(), nullable=True),
        sa.Column("template_key", sa.String(length=16), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["obs_policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_obs_policy_risk_entries_obs_policy_id",
        "obs_policy_risk_entries",
        ["obs_policy_id"],
    )


def downgrade():
    op.drop_index("ix_obs_policy_risk_entries_obs_policy_id", table_name="obs_policy_risk_entries")
    op.drop_table("obs_policy_risk_entries")
