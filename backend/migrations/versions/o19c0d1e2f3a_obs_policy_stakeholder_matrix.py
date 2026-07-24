"""obs policy stakeholder matrix entries

Revision ID: o19c0d1e2f3a
Revises: o18b9c0d1e2f
Create Date: 2026-06-07

"""
import sqlalchemy as sa
from alembic import op

revision = "o19c0d1e2f3a"
down_revision = "o18b9c0d1e2f"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "obs_policy_stakeholder_profiles",
        sa.Column("obs_policy_id", sa.Integer(), nullable=False),
        sa.Column("theme", sa.String(length=256), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["obs_policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("obs_policy_id"),
    )
    op.create_table(
        "obs_policy_stakeholder_entries",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("obs_policy_id", sa.Integer(), nullable=False),
        sa.Column("ring_level", sa.Integer(), nullable=False),
        sa.Column("actor_code", sa.String(length=128), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["obs_policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_obs_policy_stakeholder_entries_obs_policy_id",
        "obs_policy_stakeholder_entries",
        ["obs_policy_id"],
    )


def downgrade():
    op.drop_index(
        "ix_obs_policy_stakeholder_entries_obs_policy_id",
        table_name="obs_policy_stakeholder_entries",
    )
    op.drop_table("obs_policy_stakeholder_entries")
    op.drop_table("obs_policy_stakeholder_profiles")
