"""Drop sort_order and archived_at from obs_portal_news_items (direct delete only)."""

from alembic import op
import sqlalchemy as sa

revision = "o28a7b8c9d0e"
down_revision = "o27f6a7b8c9d"
branch_labels = None
depends_on = None


def upgrade():
    op.execute(
        "UPDATE obs_portal_news_items SET archived_at = NULL WHERE archived_at IS NOT NULL"
    )
    op.drop_index("ix_obs_portal_news_items_archived_at", table_name="obs_portal_news_items")
    with op.batch_alter_table("obs_portal_news_items", schema=None) as batch_op:
        batch_op.drop_column("sort_order")
        batch_op.drop_column("archived_at")


def downgrade():
    with op.batch_alter_table("obs_portal_news_items", schema=None) as batch_op:
        batch_op.add_column(sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True))
        batch_op.add_column(
            sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0")
        )
    op.create_index(
        "ix_obs_portal_news_items_archived_at",
        "obs_portal_news_items",
        ["archived_at"],
    )
