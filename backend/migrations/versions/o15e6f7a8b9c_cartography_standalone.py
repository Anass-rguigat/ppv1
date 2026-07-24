"""cartography standalone domains + nodes (decoupled from obs_policies)

Revision ID: o15e6f7a8b9c
Revises: o14e5f6a7b8c
Create Date: 2026-06-06

"""
import sqlalchemy as sa
from alembic import op

revision = "o15e6f7a8b9c"
down_revision = "o14e5f6a7b8c"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "obs_cartography_domains",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("slug", sa.String(length=64), nullable=False),
        sa.Column("label", sa.String(length=255), nullable=False),
        sa.Column("color_hex", sa.String(length=7), nullable=False),
        sa.Column("side", sa.String(length=8), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug"),
    )
    op.create_index("ix_obs_cartography_domains_slug", "obs_cartography_domains", ["slug"])
    op.create_index("ix_obs_cartography_domains_archived_at", "obs_cartography_domains", ["archived_at"])

    op.create_table(
        "obs_cartography_nodes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("domain_id", sa.Integer(), nullable=False),
        sa.Column("parent_id", sa.Integer(), nullable=True),
        sa.Column("label", sa.String(length=512), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["domain_id"], ["obs_cartography_domains.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["parent_id"], ["obs_cartography_nodes.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_obs_cartography_nodes_domain_id", "obs_cartography_nodes", ["domain_id"])
    op.create_index("ix_obs_cartography_nodes_parent_id", "obs_cartography_nodes", ["parent_id"])

    op.drop_table("obs_policy_programs")

    op.drop_column("obs_policies", "cartography_updated_at")
    op.drop_column("obs_policies", "cartography_label_override")
    op.drop_column("obs_policies", "cartography_leaf_without_programs")
    op.drop_column("obs_policies", "cartography_included")

    op.drop_column("obs_domains", "cartography_sort_order")
    op.drop_column("obs_domains", "cartography_side")
    op.drop_column("obs_domains", "cartography_color_hex")
    op.drop_column("obs_domains", "cartography_enabled")


def downgrade():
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

    op.drop_index("ix_obs_cartography_nodes_parent_id", table_name="obs_cartography_nodes")
    op.drop_index("ix_obs_cartography_nodes_domain_id", table_name="obs_cartography_nodes")
    op.drop_table("obs_cartography_nodes")
    op.drop_index("ix_obs_cartography_domains_archived_at", table_name="obs_cartography_domains")
    op.drop_index("ix_obs_cartography_domains_slug", table_name="obs_cartography_domains")
    op.drop_table("obs_cartography_domains")
