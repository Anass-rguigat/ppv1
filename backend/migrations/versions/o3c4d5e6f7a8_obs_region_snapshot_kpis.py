"""KPI régionaux par fiche politique (snapshot admin)."""

from alembic import op
import sqlalchemy as sa

revision = "o3c4d5e6f7a8"
down_revision = "o2b3c4d5e6f7"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("obs_policy_region_snapshots", sa.Column("kpi_pib", sa.String(128), nullable=True))
    op.add_column("obs_policy_region_snapshots", sa.Column("kpi_pib_sub", sa.String(255), nullable=True))
    op.add_column("obs_policy_region_snapshots", sa.Column("kpi_chomage", sa.String(128), nullable=True))
    op.add_column("obs_policy_region_snapshots", sa.Column("kpi_chomage_sub", sa.String(255), nullable=True))
    op.add_column("obs_policy_region_snapshots", sa.Column("kpi_scol", sa.String(128), nullable=True))
    op.add_column("obs_policy_region_snapshots", sa.Column("kpi_scol_sub", sa.String(255), nullable=True))
    op.add_column("obs_policy_region_snapshots", sa.Column("kpi_amo", sa.String(128), nullable=True))
    op.add_column("obs_policy_region_snapshots", sa.Column("kpi_amo_sub", sa.String(255), nullable=True))
    op.add_column("obs_policy_region_snapshots", sa.Column("ids_score", sa.Integer(), nullable=True))


def downgrade():
    for col in (
        "ids_score",
        "kpi_amo_sub",
        "kpi_amo",
        "kpi_scol_sub",
        "kpi_scol",
        "kpi_chomage_sub",
        "kpi_chomage",
        "kpi_pib_sub",
        "kpi_pib",
    ):
        op.drop_column("obs_policy_region_snapshots", col)
