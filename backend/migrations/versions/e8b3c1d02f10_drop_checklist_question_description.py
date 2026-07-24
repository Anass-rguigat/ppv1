"""drop checklist_questions.description

Revision ID: e8b3c1d02f10
Revises: c9a1f3b02d44
Create Date: 2026-05-01

"""
import sqlalchemy as sa
from alembic import op

revision = "e8b3c1d02f10"
down_revision = "c9a1f3b02d44"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("checklist_questions", schema=None) as batch_op:
        batch_op.drop_column("description")


def downgrade():
    with op.batch_alter_table("checklist_questions", schema=None) as batch_op:
        batch_op.add_column(sa.Column("description", sa.Text(), nullable=True))
