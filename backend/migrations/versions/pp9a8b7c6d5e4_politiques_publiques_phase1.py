"""politiques publiques + FK phase1 + table problematiques

Revision ID: pp9a8b7c6d5e4
Revises: vc4a1b2c3d4e5
Create Date: 2026-05-15

"""

import sqlalchemy as sa
from alembic import op

revision = "pp9a8b7c6d5e4"
down_revision = "vc4a1b2c3d4e5"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "politiques_publiques",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("department_id", sa.Integer(), nullable=False),
        sa.Column("created_by_user_id", sa.Integer(), nullable=False),
        sa.Column("source", sa.String(length=16), nullable=False),
        sa.Column("canonical_key", sa.String(length=512), nullable=False),
        sa.Column("referentiel_title", sa.String(length=512), nullable=True),
        sa.Column("policy_meta", sa.JSON(), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["created_by_user_id"], ["users.id"]),
        sa.ForeignKeyConstraint(["department_id"], ["departments.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("department_id", "canonical_key", name="uq_politique_dept_canonical"),
    )
    with op.batch_alter_table("politiques_publiques", schema=None) as batch_op:
        batch_op.create_index(
            batch_op.f("ix_politiques_publiques_department_id"), ["department_id"], unique=False
        )
        batch_op.create_index(
            batch_op.f("ix_politiques_publiques_deleted_at"), ["deleted_at"], unique=False
        )

    op.create_table(
        "problematiques",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("department_id", sa.Integer(), nullable=False),
        sa.Column("politique_publique_id", sa.Integer(), nullable=True),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("deleted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("payload", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["department_id"], ["departments.id"]),
        sa.ForeignKeyConstraint(["politique_publique_id"], ["politiques_publiques.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    with op.batch_alter_table("problematiques", schema=None) as batch_op:
        batch_op.create_index(batch_op.f("ix_problematiques_user_id"), ["user_id"], unique=False)
        batch_op.create_index(
            batch_op.f("ix_problematiques_department_id"), ["department_id"], unique=False
        )
        batch_op.create_index(
            batch_op.f("ix_problematiques_politique_publique_id"),
            ["politique_publique_id"],
            unique=False,
        )
        batch_op.create_index(batch_op.f("ix_problematiques_status"), ["status"], unique=False)
        batch_op.create_index(
            batch_op.f("ix_problematiques_deleted_at"), ["deleted_at"], unique=False
        )

    for tbl in ("interdependances", "parties_prenantes", "risques", "validation_cadrage"):
        with op.batch_alter_table(tbl, schema=None) as batch_op:
            batch_op.add_column(
                sa.Column("politique_publique_id", sa.Integer(), nullable=True)
            )
            batch_op.create_foreign_key(
                batch_op.f(f"fk_{tbl}_politique_publique"),
                "politiques_publiques",
                ["politique_publique_id"],
                ["id"],
            )
            batch_op.create_index(
                batch_op.f(f"ix_{tbl}_politique_publique_id"),
                ["politique_publique_id"],
                unique=False,
            )


def downgrade():
    for tbl in ("validation_cadrage", "risques", "parties_prenantes", "interdependances"):
        with op.batch_alter_table(tbl, schema=None) as batch_op:
            batch_op.drop_index(batch_op.f(f"ix_{tbl}_politique_publique_id"))
            batch_op.drop_constraint(batch_op.f(f"fk_{tbl}_politique_publique"), type_="foreignkey")
            batch_op.drop_column("politique_publique_id")

    op.drop_table("problematiques")
    op.drop_table("politiques_publiques")
