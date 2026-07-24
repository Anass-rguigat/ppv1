"""Indicateurs flexibles, KPIs illimités (scope national/régional)."""

from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision = "o9b0c1d2e3f4"
down_revision = "o8a9b0c1d2e3"
branch_labels = None
depends_on = None


def _table_exists(name):
    return name in inspect(op.get_bind()).get_table_names()


def upgrade():
    if _table_exists("obs_policy_indicators"):
        pass
    else:
        op.create_table(
        "obs_policy_indicators",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("policy_id", sa.Integer(), sa.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False),
        sa.Column("scope", sa.String(16), nullable=False),
        sa.Column("region_id", sa.Integer(), sa.ForeignKey("obs_regions.id"), nullable=True),
        sa.Column("reference_year_id", sa.Integer(), sa.ForeignKey("obs_reference_years.id"), nullable=True),
        sa.Column("chart_type", sa.String(32), nullable=False, server_default="line"),
        sa.Column("title", sa.String(255), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("x_unit", sa.String(128), nullable=True),
        sa.Column("y_unit", sa.String(128), nullable=True),
        sa.Column("color_hex", sa.String(7), nullable=False, server_default="#006C52"),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
    )
        op.create_index("ix_obs_policy_indicators_policy", "obs_policy_indicators", ["policy_id"])
        op.create_index("ix_obs_policy_indicators_scope", "obs_policy_indicators", ["scope"])

    if _table_exists("obs_policy_indicator_points"):
        pass
    else:
        op.create_table(
        "obs_policy_indicator_points",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "indicator_id",
            sa.Integer(),
            sa.ForeignKey("obs_policy_indicators.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("label", sa.String(128), nullable=False),
        sa.Column("value_numeric", sa.Numeric(12, 4), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
    )
        op.create_index(
            "ix_obs_policy_indicator_points_ind",
            "obs_policy_indicator_points",
            ["indicator_id"],
        )

    kpi_cols = {c["name"] for c in inspect(op.get_bind()).get_columns("obs_policy_kpis")}
    if "scope" not in kpi_cols:
        op.add_column("obs_policy_kpis", sa.Column("scope", sa.String(16), nullable=True))
    if "region_id" not in kpi_cols:
        op.add_column(
            "obs_policy_kpis",
            sa.Column("region_id", sa.Integer(), sa.ForeignKey("obs_regions.id"), nullable=True),
        )
    op.execute(sa.text("UPDATE obs_policy_kpis SET scope = 'national' WHERE scope IS NULL"))
    op.alter_column(
        "obs_policy_kpis",
        "scope",
        existing_type=sa.String(16),
        nullable=False,
        server_default="national",
    )
    op.alter_column(
        "obs_policy_kpis",
        "slot",
        existing_type=sa.Integer(),
        nullable=True,
    )

    try:
        op.drop_constraint("uq_obs_policy_kpi_slot", "obs_policy_kpis", type_="unique")
    except Exception:
        pass

    conn = op.get_bind()
    charts = conn.execute(
        sa.text(
            "SELECT id, policy_id, chart_role, title, subtitle, chart_type, color_hex, "
            "x_axis_label, y_axis_label FROM obs_policy_charts"
        )
    ).fetchall()
    for ch in charts:
        role = ch.chart_role or "temporal"
        sort = 0 if role == "temporal" else 1
        conn.execute(
            sa.text(
                "INSERT INTO obs_policy_indicators "
                "(policy_id, scope, chart_type, title, description, x_unit, y_unit, color_hex, sort_order) "
                "VALUES (:pid, 'national', :ctype, :title, :desc, :xu, :yu, :color, :ord)"
            ),
            {
                "pid": ch.policy_id,
                "ctype": ch.chart_type or "line",
                "title": ch.title,
                "desc": ch.subtitle,
                "xu": ch.x_axis_label,
                "yu": ch.y_axis_label,
                "color": ch.color_hex or "#006C52",
                "ord": sort,
            },
        )
        ind_id = conn.execute(sa.text("SELECT LAST_INSERT_ID()")).scalar()
        pts = conn.execute(
            sa.text(
                "SELECT label, value_numeric, sort_order FROM obs_policy_chart_points "
                "WHERE chart_id = :cid ORDER BY sort_order"
            ),
            {"cid": ch.id},
        ).fetchall()
        for pt in pts:
            conn.execute(
                sa.text(
                    "INSERT INTO obs_policy_indicator_points (indicator_id, label, value_numeric, sort_order) "
                    "VALUES (:iid, :lab, :val, :ord)"
                ),
                {"iid": ind_id, "lab": pt.label, "val": pt.value_numeric, "ord": pt.sort_order},
            )


def downgrade():
    op.drop_table("obs_policy_indicator_points")
    op.drop_table("obs_policy_indicators")
    op.drop_column("obs_policy_kpis", "region_id")
    op.drop_column("obs_policy_kpis", "scope")
