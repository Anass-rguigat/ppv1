"""Drop archived_at from obs_policies and obs_cartography_nodes (direct delete only)."""

from alembic import op
import sqlalchemy as sa

revision = "o33f2a3b4c5d"
down_revision = "o32e1f2a3b4c"
branch_labels = None
depends_on = None


def upgrade():
    op.execute("UPDATE obs_policies SET archived_at = NULL WHERE archived_at IS NOT NULL")
    with op.batch_alter_table("obs_policies", schema=None) as batch_op:
        batch_op.drop_column("archived_at")

    op.execute(
        "UPDATE obs_cartography_nodes SET archived_at = NULL WHERE archived_at IS NOT NULL"
    )
    with op.batch_alter_table("obs_cartography_nodes", schema=None) as batch_op:
        batch_op.drop_column("archived_at")


def downgrade():
    with op.batch_alter_table("obs_cartography_nodes", schema=None) as batch_op:
        batch_op.add_column(sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True))

    with op.batch_alter_table("obs_policies", schema=None) as batch_op:
        batch_op.add_column(sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True))
