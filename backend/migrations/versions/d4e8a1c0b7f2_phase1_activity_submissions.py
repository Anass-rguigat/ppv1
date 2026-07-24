"""phase1 activity submissions

Revision ID: d4e8a1c0b7f2
Revises: b9f1c4e6a2d3
Create Date: 2026-05-09

"""
import sqlalchemy as sa
from alembic import op

revision = "d4e8a1c0b7f2"
down_revision = "b9f1c4e6a2d3"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "phase1_activity_submissions",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("activity_type", sa.String(length=32), nullable=False),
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
    with op.batch_alter_table("phase1_activity_submissions", schema=None) as batch_op:
        batch_op.create_index(
            batch_op.f("ix_phase1_activity_submissions_activity_type"),
            ["activity_type"],
            unique=False,
        )
        batch_op.create_index(
            batch_op.f("ix_phase1_activity_submissions_user_id"),
            ["user_id"],
            unique=False,
        )
        batch_op.create_index(
            batch_op.f("ix_phase1_activity_submissions_department_id"),
            ["department_id"],
            unique=False,
        )
        batch_op.create_index(
            batch_op.f("ix_phase1_activity_submissions_status"),
            ["status"],
            unique=False,
        )
        batch_op.create_index(
            batch_op.f("ix_phase1_activity_submissions_deleted_at"),
            ["deleted_at"],
            unique=False,
        )


def downgrade():
    op.drop_table("phase1_activity_submissions")
