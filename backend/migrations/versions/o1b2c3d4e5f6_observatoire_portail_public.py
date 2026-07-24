"""observatoire portail public tables

Revision ID: o1b2c3d4e5f6
Revises: chk_d0e1f2a3b4c5
Create Date: 2026-06-04

"""
import sqlalchemy as sa
from alembic import op

revision = "o1b2c3d4e5f6"
down_revision = "chk_d0e1f2a3b4c5"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "obs_reference_years",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("year", sa.Integer(), nullable=False),
        sa.Column("is_default", sa.Boolean(), nullable=False, server_default=sa.text("0")),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("year"),
    )
    op.create_index("ix_obs_reference_years_year", "obs_reference_years", ["year"])

    op.create_table(
        "obs_regions",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("slug", sa.String(length=64), nullable=False),
        sa.Column("label", sa.String(length=255), nullable=False),
        sa.Column("chef_lieu", sa.String(length=128), nullable=True),
        sa.Column("population_label", sa.String(length=32), nullable=True),
        sa.Column("rank_national", sa.Integer(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug"),
    )

    op.create_table(
        "obs_domains",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("slug", sa.String(length=64), nullable=False),
        sa.Column("label", sa.String(length=255), nullable=False),
        sa.Column("icon_key", sa.String(length=64), nullable=False),
        sa.Column("intro_short", sa.Text(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug"),
    )
    op.create_index("ix_obs_domains_archived_at", "obs_domains", ["archived_at"])

    op.create_table(
        "obs_ministries",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("slug", sa.String(length=64), nullable=False),
        sa.Column("abbr", sa.String(length=16), nullable=False),
        sa.Column("label", sa.String(length=255), nullable=False),
        sa.Column("icon_key", sa.String(length=64), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug"),
    )

    op.create_table(
        "obs_policies",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("slug", sa.String(length=128), nullable=False),
        sa.Column("title", sa.String(length=512), nullable=False),
        sa.Column("domain_id", sa.Integer(), nullable=True),
        sa.Column("ministry_id", sa.Integer(), nullable=True),
        sa.Column("sort_order_domain", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("sort_order_ministry", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("display_profile", sa.String(length=32), nullable=False),
        sa.Column("policy_context_plain", sa.Text(), nullable=True),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["domain_id"], ["obs_domains.id"]),
        sa.ForeignKeyConstraint(["ministry_id"], ["obs_ministries.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.CheckConstraint(
            "domain_id IS NOT NULL OR ministry_id IS NOT NULL", name="ck_obs_policy_parent"
        ),
        sa.UniqueConstraint("slug"),
    )

    op.create_table(
        "obs_policy_indicator_profiles",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("label", sa.String(length=512), nullable=True),
        sa.Column("icon_key", sa.String(length=64), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("domain_label_override", sa.String(length=255), nullable=True),
        sa.Column("badge_status", sa.String(length=64), nullable=True),
        sa.Column("badge_source", sa.String(length=255), nullable=True),
        sa.Column("default_reference_year_id", sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(["default_reference_year_id"], ["obs_reference_years.id"]),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("policy_id"),
    )

    op.create_table(
        "obs_policy_kpis",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("slot", sa.Integer(), nullable=False),
        sa.Column("label", sa.String(length=255), nullable=True),
        sa.Column("value_display", sa.String(length=128), nullable=True),
        sa.Column("subtitle", sa.String(length=255), nullable=True),
        sa.Column("gap_label", sa.String(length=64), nullable=True),
        sa.Column("trend", sa.String(length=16), nullable=True),
        sa.Column("icon_key", sa.String(length=64), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("policy_id", "slot", name="uq_obs_policy_kpi_slot"),
    )

    op.create_table(
        "obs_policy_rich_texts",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("section", sa.String(length=32), nullable=False),
        sa.Column("body_html", sa.Text(), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("policy_id", "section", name="uq_obs_policy_rich_section"),
    )

    op.create_table(
        "obs_policy_analysis_tiles",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("label", sa.String(length=255), nullable=True),
        sa.Column("value_display", sa.String(length=128), nullable=True),
        sa.Column("subtitle", sa.String(length=255), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_table(
        "obs_policy_charts",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("chart_role", sa.String(length=32), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=True),
        sa.Column("subtitle", sa.String(length=255), nullable=True),
        sa.Column("badge_label", sa.String(length=64), nullable=True),
        sa.Column("legend_label", sa.String(length=255), nullable=True),
        sa.Column("color_hex", sa.String(length=7), nullable=False),
        sa.Column("chart_type", sa.String(length=16), nullable=False),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("policy_id", "chart_role", name="uq_obs_policy_chart_role"),
    )

    op.create_table(
        "obs_policy_chart_points",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("chart_id", sa.Integer(), nullable=False),
        sa.Column("label", sa.String(length=64), nullable=False),
        sa.Column("value_numeric", sa.Numeric(12, 4), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["chart_id"], ["obs_policy_charts.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_table(
        "obs_policy_regional_values",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("region_id", sa.Integer(), nullable=False),
        sa.Column("reference_year_id", sa.Integer(), nullable=False),
        sa.Column("value_display", sa.String(length=128), nullable=True),
        sa.Column("rank_override", sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["region_id"], ["obs_regions.id"]),
        sa.ForeignKeyConstraint(["reference_year_id"], ["obs_reference_years.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "policy_id", "region_id", "reference_year_id", name="uq_obs_policy_region_year"
        ),
    )


def downgrade():
    op.drop_table("obs_policy_regional_values")
    op.drop_table("obs_policy_chart_points")
    op.drop_table("obs_policy_charts")
    op.drop_table("obs_policy_analysis_tiles")
    op.drop_table("obs_policy_rich_texts")
    op.drop_table("obs_policy_kpis")
    op.drop_table("obs_policy_indicator_profiles")
    op.drop_table("obs_policies")
    op.drop_table("obs_ministries")
    op.drop_table("obs_domains")
    op.drop_table("obs_regions")
    op.drop_table("obs_reference_years")
