"""obs cartography config + policy programs + domain/policy cartography fields

Revision ID: o14e5f6a7b8c
Revises: o13d4e5f6a7b
Create Date: 2026-06-06

"""
import sqlalchemy as sa
from alembic import op

revision = "o14e5f6a7b8c"
down_revision = "o13d4e5f6a7b"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "obs_cartography_config",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("root_label", sa.String(length=255), nullable=False),
        sa.Column("root_color_hex", sa.String(length=7), nullable=False, server_default="#18181b"),
        sa.Column("hero_title", sa.String(length=512), nullable=True),
        sa.Column("hero_description", sa.Text(), nullable=True),
        sa.Column("map_title", sa.String(length=255), nullable=True),
        sa.Column("map_description", sa.Text(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default="1"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )

    op.add_column(
        "obs_domains",
        sa.Column("cartography_enabled", sa.Boolean(), nullable=False, server_default="0"),
    )
    op.add_column("obs_domains", sa.Column("cartography_color_hex", sa.String(length=7), nullable=True))
    op.add_column("obs_domains", sa.Column("cartography_side", sa.String(length=8), nullable=True))
    op.add_column("obs_domains", sa.Column("cartography_sort_order", sa.Integer(), nullable=True))

    op.add_column(
        "obs_policies",
        sa.Column("cartography_included", sa.Boolean(), nullable=False, server_default="0"),
    )
    op.add_column(
        "obs_policies",
        sa.Column("cartography_leaf_without_programs", sa.Boolean(), nullable=False, server_default="0"),
    )
    op.add_column("obs_policies", sa.Column("cartography_label_override", sa.String(length=512), nullable=True))
    op.add_column("obs_policies", sa.Column("cartography_updated_at", sa.DateTime(timezone=True), nullable=True))

    op.create_table(
        "obs_policy_programs",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("parent_id", sa.Integer(), nullable=True),
        sa.Column("label", sa.String(length=512), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("linked_policy_id", sa.Integer(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["linked_policy_id"], ["obs_policies.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["parent_id"], ["obs_policy_programs.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_obs_policy_programs_policy_id", "obs_policy_programs", ["policy_id"])
    op.create_index("ix_obs_policy_programs_parent_id", "obs_policy_programs", ["parent_id"])


def downgrade():
    op.drop_index("ix_obs_policy_programs_parent_id", table_name="obs_policy_programs")
    op.drop_index("ix_obs_policy_programs_policy_id", table_name="obs_policy_programs")
    op.drop_table("obs_policy_programs")
    op.drop_column("obs_policies", "cartography_updated_at")
    op.drop_column("obs_policies", "cartography_label_override")
    op.drop_column("obs_policies", "cartography_leaf_without_programs")
    op.drop_column("obs_policies", "cartography_included")
    op.drop_column("obs_domains", "cartography_sort_order")
    op.drop_column("obs_domains", "cartography_side")
    op.drop_column("obs_domains", "cartography_color_hex")
    op.drop_column("obs_domains", "cartography_enabled")
    op.drop_table("obs_cartography_config")
