"""add cncpp workflow fields (rejection_reason, publish)

Revision ID: o44e3f4a5b6c
Revises: o43d2e3f4a5b
Create Date: 2026-07-23

"""
import sqlalchemy as sa
from alembic import op

revision = "o44e3f4a5b6c"
down_revision = "o43d2e3f4a5b"
branch_labels = None
depends_on = None

TABLES = (
    "interdependances",
    "parties_prenantes",
    "risques",
    "validation_cadrage",
    "evaluation_notes",
    "formalisation_submissions",
    "checklist_adoption_submissions",
    "problematiques",
)


def upgrade():
    for table in TABLES:
        with op.batch_alter_table(table) as batch:
            batch.add_column(sa.Column("rejection_reason", sa.Text(), nullable=True))
            batch.add_column(
                sa.Column("published_at", sa.DateTime(timezone=True), nullable=True)
            )
            batch.add_column(
                sa.Column("published_by_user_id", sa.Integer(), nullable=True)
            )
            batch.create_foreign_key(
                f"fk_{table}_published_by_user_id",
                "users",
                ["published_by_user_id"],
                ["id"],
            )


def downgrade():
    for table in TABLES:
        with op.batch_alter_table(table) as batch:
            batch.drop_constraint(f"fk_{table}_published_by_user_id", type_="foreignkey")
            batch.drop_column("published_by_user_id")
            batch.drop_column("published_at")
            batch.drop_column("rejection_reason")
