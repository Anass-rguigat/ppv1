"""observatoire regional workspace (carte + indicateurs par région)

Revision ID: o2b3c4d5e6f7
Revises: o1b2c3d4e5f6
Create Date: 2026-06-04

"""
import sqlalchemy as sa
from alembic import op

revision = "o2b3c4d5e6f7"
down_revision = "o1b2c3d4e5f6"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("obs_regions", sa.Column("map_key", sa.String(length=32), nullable=True))
    op.add_column("obs_regions", sa.Column("ids_score", sa.Integer(), nullable=True))
    op.add_column("obs_regions", sa.Column("kpi_pib", sa.String(length=32), nullable=True))
    op.add_column("obs_regions", sa.Column("kpi_chomage", sa.String(length=32), nullable=True))
    op.add_column("obs_regions", sa.Column("kpi_scol", sa.String(length=32), nullable=True))
    op.add_column("obs_regions", sa.Column("kpi_amo", sa.String(length=32), nullable=True))

    op.create_table(
        "obs_policy_region_links",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("region_id", sa.Integer(), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["region_id"], ["obs_regions.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("policy_id", "region_id", name="uq_obs_policy_region_link"),
    )
    op.create_index("ix_obs_policy_region_links_policy_id", "obs_policy_region_links", ["policy_id"])

    op.create_table(
        "obs_policy_region_snapshots",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("region_id", sa.Integer(), nullable=False),
        sa.Column("reference_year_id", sa.Integer(), nullable=False),
        sa.Column("indicator_label", sa.String(length=512), nullable=True),
        sa.Column("indicator_icon", sa.String(length=64), nullable=True),
        sa.Column("indicator_description", sa.Text(), nullable=True),
        sa.Column("domain_label", sa.String(length=255), nullable=True),
        sa.Column("value_display", sa.String(length=128), nullable=True),
        sa.Column("delta_label", sa.String(length=128), nullable=True),
        sa.Column("context_html", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["region_id"], ["obs_regions.id"]),
        sa.ForeignKeyConstraint(["reference_year_id"], ["obs_reference_years.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "policy_id", "region_id", "reference_year_id", name="uq_obs_policy_region_snapshot"
        ),
    )
    op.create_index(
        "ix_obs_policy_region_snapshots_policy_id", "obs_policy_region_snapshots", ["policy_id"]
    )

    op.create_table(
        "obs_policy_region_charts",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("snapshot_id", sa.Integer(), nullable=False),
        sa.Column("chart_role", sa.String(length=32), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=True),
        sa.Column("subtitle", sa.String(length=255), nullable=True),
        sa.ForeignKeyConstraint(
            ["snapshot_id"], ["obs_policy_region_snapshots.id"], ondelete="CASCADE"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("snapshot_id", "chart_role", name="uq_obs_policy_region_chart_role"),
    )

    op.create_table(
        "obs_policy_region_chart_points",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("chart_id", sa.Integer(), nullable=False),
        sa.Column("label", sa.String(length=64), nullable=False),
        sa.Column("value_numeric", sa.Numeric(12, 4), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["chart_id"], ["obs_policy_region_charts.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )


def downgrade():
    op.drop_table("obs_policy_region_chart_points")
    op.drop_table("obs_policy_region_charts")
    op.drop_index("ix_obs_policy_region_snapshots_policy_id", table_name="obs_policy_region_snapshots")
    op.drop_table("obs_policy_region_snapshots")
    op.drop_index("ix_obs_policy_region_links_policy_id", table_name="obs_policy_region_links")
    op.drop_table("obs_policy_region_links")
    op.drop_column("obs_regions", "kpi_amo")
    op.drop_column("obs_regions", "kpi_scol")
    op.drop_column("obs_regions", "kpi_chomage")
    op.drop_column("obs_regions", "kpi_pib")
    op.drop_column("obs_regions", "ids_score")
    op.drop_column("obs_regions", "map_key")
