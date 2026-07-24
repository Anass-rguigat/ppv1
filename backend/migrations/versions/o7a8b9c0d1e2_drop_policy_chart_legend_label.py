"""Supprime la légende « Série » des graphiques nationaux (obs_policy_charts.legend_label)."""

from alembic import op
import sqlalchemy as sa

revision = "o7a8b9c0d1e2"
down_revision = "o6f7a8b9c0d1"
branch_labels = None
depends_on = None


def upgrade():
    op.drop_column("obs_policy_charts", "legend_label")


def downgrade():
    op.add_column("obs_policy_charts", sa.Column("legend_label", sa.String(255), nullable=True))
