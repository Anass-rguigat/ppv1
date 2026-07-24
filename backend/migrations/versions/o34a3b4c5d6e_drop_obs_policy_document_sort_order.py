"""Drop sort_order from obs_policy_documents."""

from alembic import op
import sqlalchemy as sa

revision = "o34a3b4c5d6e"
down_revision = "o33f2a3b4c5d"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("obs_policy_documents", schema=None) as batch_op:
        batch_op.drop_column("sort_order")


def downgrade():
    with op.batch_alter_table("obs_policy_documents", schema=None) as batch_op:
        batch_op.add_column(
            sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0")
        )
