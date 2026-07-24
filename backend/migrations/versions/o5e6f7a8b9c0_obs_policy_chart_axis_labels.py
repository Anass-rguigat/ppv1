"""Libellés d'axes X/Y pour graphiques nationaux (obs_policy_charts)."""

from alembic import op
import sqlalchemy as sa

revision = "o5e6f7a8b9c0"
down_revision = "o4d5e6f7a8b9"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("obs_policy_charts", sa.Column("x_axis_label", sa.String(128), nullable=True))
    op.add_column("obs_policy_charts", sa.Column("y_axis_label", sa.String(128), nullable=True))


def downgrade():
    op.drop_column("obs_policy_charts", "y_axis_label")
    op.drop_column("obs_policy_charts", "x_axis_label")
