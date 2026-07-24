"""Drop sort_order and archived_at from obs_reference_years (direct delete only)."""

from alembic import op
import sqlalchemy as sa

revision = "o27f6a7b8c9d"
down_revision = "o26e5f6a7b8c"
branch_labels = None
depends_on = None


def upgrade():
    op.execute("UPDATE obs_reference_years SET archived_at = NULL WHERE archived_at IS NOT NULL")
    with op.batch_alter_table("obs_reference_years", schema=None) as batch_op:
        batch_op.drop_column("sort_order")
        batch_op.drop_column("archived_at")


def downgrade():
    with op.batch_alter_table("obs_reference_years", schema=None) as batch_op:
        batch_op.add_column(sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True))
        batch_op.add_column(
            sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0")
        )
