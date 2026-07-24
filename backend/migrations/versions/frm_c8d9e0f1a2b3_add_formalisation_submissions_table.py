"""Table formalisation_submissions — questionnaire ex ante (Phase 2 / Formalisation)."""

from alembic import op
import sqlalchemy as sa

revision = "frm_c8d9e0f1a2b3"
down_revision = "evn_b2c3d4e5f6a7"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "formalisation_submissions",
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
        op.f("ix_formalisation_submissions_deleted_at"),
        "formalisation_submissions",
        ["deleted_at"],
        unique=False,
    )
    op.create_index(
        op.f("ix_formalisation_submissions_politique_publique_id"),
        "formalisation_submissions",
        ["politique_publique_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_formalisation_submissions_status"),
        "formalisation_submissions",
        ["status"],
        unique=False,
    )
    op.create_index(
        op.f("ix_formalisation_submissions_user_id"),
        "formalisation_submissions",
        ["user_id"],
        unique=False,
    )


def downgrade():
    op.drop_index(op.f("ix_formalisation_submissions_user_id"), table_name="formalisation_submissions")
    op.drop_index(op.f("ix_formalisation_submissions_status"), table_name="formalisation_submissions")
    op.drop_index(
        op.f("ix_formalisation_submissions_politique_publique_id"),
        table_name="formalisation_submissions",
    )
    op.drop_index(op.f("ix_formalisation_submissions_deleted_at"), table_name="formalisation_submissions")
    op.drop_table("formalisation_submissions")
