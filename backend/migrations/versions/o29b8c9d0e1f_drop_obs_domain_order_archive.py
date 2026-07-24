"""Drop sort_order and archived_at from obs_domains (direct delete only)."""

from alembic import op
import sqlalchemy as sa

revision = "o29b8c9d0e1f"
down_revision = "o28a7b8c9d0e"
branch_labels = None
depends_on = None


def upgrade():
    op.execute("UPDATE obs_domains SET archived_at = NULL WHERE archived_at IS NOT NULL")
    op.drop_index("ix_obs_domains_archived_at", table_name="obs_domains")
    with op.batch_alter_table("obs_domains", schema=None) as batch_op:
        batch_op.drop_column("sort_order")
        batch_op.drop_column("archived_at")


def downgrade():
    with op.batch_alter_table("obs_domains", schema=None) as batch_op:
        batch_op.add_column(sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True))
        batch_op.add_column(
            sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0")
        )
    op.create_index("ix_obs_domains_archived_at", "obs_domains", ["archived_at"])
