"""Compare / breakdown : pas de libellé axe X ; donut sans libellé axe Y."""

from alembic import op
import sqlalchemy as sa

revision = "o8a9b0c1d2e3"
down_revision = "o7a8b9c0d1e2"
branch_labels = None
depends_on = None


def upgrade():
    conn = op.get_bind()
    conn.execute(
        sa.text(
            "UPDATE obs_policy_region_charts SET x_axis_label = NULL "
            "WHERE chart_role IN ('compare', 'breakdown')"
        )
    )
    conn.execute(
        sa.text(
            "UPDATE obs_policy_region_charts SET y_axis_label = NULL "
            "WHERE chart_role = 'breakdown'"
        )
    )


def downgrade():
    pass
