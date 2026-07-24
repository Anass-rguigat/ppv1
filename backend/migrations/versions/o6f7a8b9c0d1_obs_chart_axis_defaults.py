"""Valeurs par défaut des libellés d'axes pour graphiques existants (PNE)."""

from alembic import op
import sqlalchemy as sa

revision = "o6f7a8b9c0d1"
down_revision = "o5e6f7a8b9c0"
branch_labels = None
depends_on = None


def upgrade():
    conn = op.get_bind()
    conn.execute(
        sa.text(
            "UPDATE obs_policy_charts SET x_axis_label = 'Année' "
            "WHERE chart_role = 'temporal' AND (x_axis_label IS NULL OR x_axis_label = '')"
        )
    )
    conn.execute(
        sa.text(
            "UPDATE obs_policy_charts SET y_axis_label = 'm³/an par habitant' "
            "WHERE chart_role = 'temporal' AND (y_axis_label IS NULL OR y_axis_label = '')"
        )
    )
    conn.execute(
        sa.text(
            "UPDATE obs_policy_charts SET x_axis_label = 'Région administrative' "
            "WHERE chart_role = 'regional' AND (x_axis_label IS NULL OR x_axis_label = '')"
        )
    )
    conn.execute(
        sa.text(
            "UPDATE obs_policy_charts SET y_axis_label = 'Indice relatif' "
            "WHERE chart_role = 'regional' AND (y_axis_label IS NULL OR y_axis_label = '')"
        )
    )
    conn.execute(
        sa.text(
            "UPDATE obs_policy_region_charts SET x_axis_label = 'Année' "
            "WHERE chart_role = 'line' AND (x_axis_label IS NULL OR x_axis_label = '')"
        )
    )
    conn.execute(
        sa.text(
            "UPDATE obs_policy_region_charts SET y_axis_label = 'm³/an par habitant' "
            "WHERE chart_role = 'line' AND (y_axis_label IS NULL OR y_axis_label = '')"
        )
    )
    conn.execute(
        sa.text(
            "UPDATE obs_policy_region_charts SET x_axis_label = 'Série comparée' "
            "WHERE chart_role = 'compare' AND (x_axis_label IS NULL OR x_axis_label = '')"
        )
    )
    conn.execute(
        sa.text(
            "UPDATE obs_policy_region_charts SET y_axis_label = 'm³/an par habitant' "
            "WHERE chart_role = 'compare' AND (y_axis_label IS NULL OR y_axis_label = '')"
        )
    )
    conn.execute(
        sa.text(
            "UPDATE obs_policy_region_charts SET y_axis_label = 'Part relative (%)' "
            "WHERE chart_role = 'breakdown' AND (y_axis_label IS NULL OR y_axis_label = '')"
        )
    )


def downgrade():
    pass
