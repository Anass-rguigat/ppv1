"""obs policy interdependence matrix entries

Revision ID: o18b9c0d1e2f
Revises: o17a8b9c0d1e2
Create Date: 2026-06-07

"""
import sqlalchemy as sa
from alembic import op

revision = "o18b9c0d1e2f"
down_revision = "o17a8b9c0d1e2"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "obs_policy_interdependence_entries",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("obs_policy_id", sa.Integer(), nullable=False),
        sa.Column("label", sa.String(length=512), nullable=False),
        sa.Column("department", sa.String(length=512), nullable=False),
        sa.Column("link_type", sa.String(length=32), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["obs_policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_obs_policy_interdependence_entries_obs_policy_id",
        "obs_policy_interdependence_entries",
        ["obs_policy_id"],
    )


def downgrade():
    op.drop_index(
        "ix_obs_policy_interdependence_entries_obs_policy_id",
        table_name="obs_policy_interdependence_entries",
    )
    op.drop_table("obs_policy_interdependence_entries")
