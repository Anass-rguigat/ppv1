"""drop checklist_answers draft/validation_comment and validation_events.comment

Revision ID: f4a9b2c1d0e8
Revises: e8b3c1d02f10
Create Date: 2026-05-02

"""
import sqlalchemy as sa
from alembic import op

revision = "f4a9b2c1d0e8"
down_revision = "e8b3c1d02f10"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("checklist_answers", schema=None) as batch_op:
        batch_op.drop_column("is_draft")
        batch_op.drop_column("validation_comment")
    with op.batch_alter_table("validation_events", schema=None) as batch_op:
        batch_op.drop_column("comment")


def downgrade():
    with op.batch_alter_table("validation_events", schema=None) as batch_op:
        batch_op.add_column(sa.Column("comment", sa.Text(), nullable=True))
    with op.batch_alter_table("checklist_answers", schema=None) as batch_op:
        batch_op.add_column(
            sa.Column(
                "validation_comment",
                sa.Text(),
                nullable=True,
            )
        )
        batch_op.add_column(
            sa.Column(
                "is_draft",
                sa.Boolean(),
                nullable=False,
                server_default=sa.text("0"),
            )
        )
