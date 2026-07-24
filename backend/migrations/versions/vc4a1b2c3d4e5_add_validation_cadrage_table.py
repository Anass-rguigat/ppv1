"""add validation_cadrage phase1 table

Revision ID: vc4a1b2c3d4e5
Revises: c3a7f2d9b1aa
Create Date: 2026-05-10

"""

import sqlalchemy as sa
from alembic import op

revision = "vc4a1b2c3d4e5"
down_revision = "c3a7f2d9b1aa"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "validation_cadrage",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("department_id", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("payload", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["department_id"], ["departments.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    with op.batch_alter_table("validation_cadrage", schema=None) as batch_op:
        batch_op.create_index(
            batch_op.f("ix_validation_cadrage_user_id"), ["user_id"], unique=False
        )
        batch_op.create_index(
            batch_op.f("ix_validation_cadrage_department_id"),
            ["department_id"],
            unique=False,
        )
        batch_op.create_index(
            batch_op.f("ix_validation_cadrage_status"), ["status"], unique=False
        )
        batch_op.create_index(
            batch_op.f("ix_validation_cadrage_deleted_at"), ["deleted_at"], unique=False
        )
        batch_op.create_index(
            batch_op.f("ix_validation_cadrage_created_at"), ["created_at"], unique=False
        )


def downgrade():
    op.drop_table("validation_cadrage")
