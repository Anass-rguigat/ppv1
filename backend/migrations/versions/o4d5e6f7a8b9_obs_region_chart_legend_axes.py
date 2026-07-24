"""Libellés de légende et axes pour graphiques régionaux."""

from alembic import op
import sqlalchemy as sa

revision = "o4d5e6f7a8b9"
down_revision = "o3c4d5e6f7a8"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("obs_policy_region_charts", sa.Column("legend_label", sa.String(512), nullable=True))
    op.add_column("obs_policy_region_charts", sa.Column("x_axis_label", sa.String(128), nullable=True))
    op.add_column("obs_policy_region_charts", sa.Column("y_axis_label", sa.String(128), nullable=True))


def downgrade():
    op.drop_column("obs_policy_region_charts", "y_axis_label")
    op.drop_column("obs_policy_region_charts", "x_axis_label")
    op.drop_column("obs_policy_region_charts", "legend_label")
