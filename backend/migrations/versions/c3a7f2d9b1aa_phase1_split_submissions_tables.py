"""phase1 split submissions tables

Revision ID: c3a7f2d9b1aa
Revises: d4e8a1c0b7f2
Create Date: 2026-05-10

"""

import sqlalchemy as sa
from alembic import op

revision = "c3a7f2d9b1aa"
down_revision = "d4e8a1c0b7f2"
branch_labels = None
depends_on = None


def _create_phase1_table(name: str):
    op.create_table(
        name,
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
    with op.batch_alter_table(name, schema=None) as batch_op:
        batch_op.create_index(batch_op.f(f"ix_{name}_user_id"), ["user_id"], unique=False)
        batch_op.create_index(
            batch_op.f(f"ix_{name}_department_id"), ["department_id"], unique=False
        )
        batch_op.create_index(batch_op.f(f"ix_{name}_status"), ["status"], unique=False)
        batch_op.create_index(
            batch_op.f(f"ix_{name}_deleted_at"), ["deleted_at"], unique=False
        )
        batch_op.create_index(
            batch_op.f(f"ix_{name}_created_at"), ["created_at"], unique=False
        )


def upgrade():
    _create_phase1_table("interdependances")
    _create_phase1_table("parties_prenantes")
    _create_phase1_table("risques")

    # Migrate data from the legacy phase1_activity_submissions table.
    # Keep the same numeric IDs so existing INT-/PP-/RSK- public IDs remain stable.
    op.execute(
        sa.text(
            """
            INSERT INTO interdependances (id, user_id, department_id, status, deleted_at, payload, created_at, updated_at)
            SELECT id, user_id, department_id, status, deleted_at, payload, created_at, updated_at
            FROM phase1_activity_submissions
            WHERE activity_type = 'interdependances'
            """
        )
    )
    op.execute(
        sa.text(
            """
            INSERT INTO parties_prenantes (id, user_id, department_id, status, deleted_at, payload, created_at, updated_at)
            SELECT id, user_id, department_id, status, deleted_at, payload, created_at, updated_at
            FROM phase1_activity_submissions
            WHERE activity_type = 'parties-prenantes'
            """
        )
    )
    op.execute(
        sa.text(
            """
            INSERT INTO risques (id, user_id, department_id, status, deleted_at, payload, created_at, updated_at)
            SELECT id, user_id, department_id, status, deleted_at, payload, created_at, updated_at
            FROM phase1_activity_submissions
            WHERE activity_type = 'risques'
            """
        )
    )
    op.drop_table("phase1_activity_submissions")


def downgrade():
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

    op.execute(
        sa.text(
            """
            INSERT INTO phase1_activity_submissions (id, activity_type, user_id, department_id, status, deleted_at, payload, created_at, updated_at)
            SELECT id, 'interdependances', user_id, department_id, status, deleted_at, payload, created_at, updated_at
            FROM interdependances
            """
        )
    )
    op.execute(
        sa.text(
            """
            INSERT INTO phase1_activity_submissions (id, activity_type, user_id, department_id, status, deleted_at, payload, created_at, updated_at)
            SELECT id, 'parties-prenantes', user_id, department_id, status, deleted_at, payload, created_at, updated_at
            FROM parties_prenantes
            """
        )
    )
    op.execute(
        sa.text(
            """
            INSERT INTO phase1_activity_submissions (id, activity_type, user_id, department_id, status, deleted_at, payload, created_at, updated_at)
            SELECT id, 'risques', user_id, department_id, status, deleted_at, payload, created_at, updated_at
            FROM risques
            """
        )
    )

    op.drop_table("risques")
    op.drop_table("parties_prenantes")
    op.drop_table("interdependances")

