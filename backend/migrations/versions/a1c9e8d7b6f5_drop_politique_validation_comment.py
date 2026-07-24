"""drop politique_publique.validation_comment

Revision ID: a1c9e8d7b6f5
Revises: g7c2a1b0d9e4
Create Date: 2026-05-02

"""
import sqlalchemy as sa
from alembic import op

revision = "a1c9e8d7b6f5"
down_revision = "g7c2a1b0d9e4"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("politique_publique", schema=None) as batch_op:
        batch_op.drop_column("validation_comment")


def downgrade():
    with op.batch_alter_table("politique_publique", schema=None) as batch_op:
        batch_op.add_column(sa.Column("validation_comment", sa.Text(), nullable=True))
