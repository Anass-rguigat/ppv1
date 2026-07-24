"""Drop sort_order and archived_at from obs_ministries (direct delete only)."""

from alembic import op
import sqlalchemy as sa

revision = "o30c9d0e1f2a"
down_revision = "o29b8c9d0e1f"
branch_labels = None
depends_on = None


def upgrade():
    op.execute("UPDATE obs_ministries SET archived_at = NULL WHERE archived_at IS NOT NULL")
    with op.batch_alter_table("obs_ministries", schema=None) as batch_op:
        batch_op.drop_column("sort_order")
        batch_op.drop_column("archived_at")


def downgrade():
    with op.batch_alter_table("obs_ministries", schema=None) as batch_op:
        batch_op.add_column(sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True))
        batch_op.add_column(
            sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0")
        )
