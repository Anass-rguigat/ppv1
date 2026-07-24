"""Table evaluation_notes — notes de politique publique (Phase 2 / Élaboration)."""

from alembic import op
import sqlalchemy as sa

revision = "evn_b2c3d4e5f6a7"
down_revision = "vcd_a1b2c3d4e5f6"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "evaluation_notes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("politique_publique_id", sa.Integer(), nullable=True),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("department_id", sa.Integer(), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False, server_default="in_review"),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("payload", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["department_id"], ["departments.id"]),
        sa.ForeignKeyConstraint(["politique_publique_id"], ["politiques_publiques.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        op.f("ix_evaluation_notes_deleted_at"),
        "evaluation_notes",
        ["deleted_at"],
        unique=False,
    )
    op.create_index(
        op.f("ix_evaluation_notes_politique_publique_id"),
        "evaluation_notes",
        ["politique_publique_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_evaluation_notes_status"),
        "evaluation_notes",
        ["status"],
        unique=False,
    )
    op.create_index(
        op.f("ix_evaluation_notes_user_id"),
        "evaluation_notes",
        ["user_id"],
        unique=False,
    )


def downgrade():
    op.drop_index(op.f("ix_evaluation_notes_user_id"), table_name="evaluation_notes")
    op.drop_index(op.f("ix_evaluation_notes_status"), table_name="evaluation_notes")
    op.drop_index(
        op.f("ix_evaluation_notes_politique_publique_id"),
        table_name="evaluation_notes",
    )
    op.drop_index(op.f("ix_evaluation_notes_deleted_at"), table_name="evaluation_notes")
    op.drop_table("evaluation_notes")
