"""Valeurs KPI par année de référence (national / régional)."""

from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision = "o10a1b2c3d4e"
down_revision = "o9b0c1d2e3f4"
branch_labels = None
depends_on = None


def _table_exists(name):
    return name in inspect(op.get_bind()).get_table_names()


def upgrade():
    cols = {c["name"] for c in inspect(op.get_bind()).get_columns("obs_policy_kpis")}
    if "is_year_variable" not in cols:
        op.add_column(
            "obs_policy_kpis",
            sa.Column("is_year_variable", sa.Boolean(), nullable=False, server_default="0"),
        )

    if not _table_exists("obs_policy_kpi_year_values"):
        op.create_table(
            "obs_policy_kpi_year_values",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column(
                "kpi_id",
                sa.Integer(),
                sa.ForeignKey("obs_policy_kpis.id", ondelete="CASCADE"),
                nullable=False,
            ),
            sa.Column(
                "reference_year_id",
                sa.Integer(),
                sa.ForeignKey("obs_reference_years.id", ondelete="CASCADE"),
                nullable=False,
            ),
            sa.Column("value_display", sa.String(128), nullable=True),
            sa.Column("subtitle", sa.String(255), nullable=True),
            sa.UniqueConstraint("kpi_id", "reference_year_id", name="uq_obs_policy_kpi_year"),
        )
        op.create_index(
            "ix_obs_policy_kpi_year_values_kpi",
            "obs_policy_kpi_year_values",
            ["kpi_id"],
        )


def downgrade():
    if _table_exists("obs_policy_kpi_year_values"):
        op.drop_table("obs_policy_kpi_year_values")
    cols = {c["name"] for c in inspect(op.get_bind()).get_columns("obs_policy_kpis")}
    if "is_year_variable" in cols:
        op.drop_column("obs_policy_kpis", "is_year_variable")
