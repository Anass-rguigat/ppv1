"""drop indicators.validation_comment

Revision ID: g7c2a1b0d9e4
Revises: f4a9b2c1d0e8
Create Date: 2026-05-02

"""
import sqlalchemy as sa
from alembic import op

revision = "g7c2a1b0d9e4"
down_revision = "f4a9b2c1d0e8"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("indicators", schema=None) as batch_op:
        batch_op.drop_column("validation_comment")


def downgrade():
    with op.batch_alter_table("indicators", schema=None) as batch_op:
        batch_op.add_column(sa.Column("validation_comment", sa.Text(), nullable=True))
