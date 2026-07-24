"""extend governance rbac checklist indicators validation

Revision ID: b7e2f9aa3c01
Revises: 5c44f7a041a9
Create Date: 2026-05-02

"""
from alembic import op
import sqlalchemy as sa


revision = "b7e2f9aa3c01"
down_revision = "5c44f7a041a9"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("roles", sa.Column("description", sa.Text(), nullable=True))
    op.add_column(
        "roles",
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("1")),
    )
    op.alter_column("roles", "name", existing_type=sa.String(length=32), type_=sa.String(length=80))

    op.add_column("users", sa.Column("full_name", sa.String(length=120), nullable=True))

    op.add_column(
        "checklist_questions",
        sa.Column(
            "question_type",
            sa.String(length=32),
            nullable=False,
            server_default="text",
        ),
    )
    op.add_column("checklist_questions", sa.Column("options_json", sa.JSON(), nullable=True))
    op.execute("UPDATE checklist_questions SET question_type = 'text' WHERE question_type IS NULL")
    op.alter_column("checklist_questions", "question_type", server_default=None)

    op.add_column("checklist_answers", sa.Column("answers_json", sa.JSON(), nullable=True))
    op.add_column(
        "checklist_answers",
        sa.Column(
            "is_draft",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("0"),
        ),
    )
    op.add_column(
        "checklist_answers", sa.Column("submitted_at", sa.DateTime(timezone=True), nullable=True)
    )
    op.add_column("checklist_answers", sa.Column("validation_comment", sa.Text(), nullable=True))
    op.alter_column(
        "checklist_answers",
        "question_id",
        existing_type=sa.Integer(),
        nullable=True,
    )
    op.alter_column(
        "checklist_answers",
        "content",
        existing_type=sa.Text(),
        nullable=True,
    )

    op.add_column("indicators", sa.Column("payload", sa.JSON(), nullable=True))
    op.add_column("indicators", sa.Column("updated_by", sa.Integer(), nullable=True))
    op.add_column("indicators", sa.Column("validation_comment", sa.Text(), nullable=True))
    op.create_foreign_key(
        "fk_indicators_updated_by", "indicators", "users", ["updated_by"], ["id"]
    )
    op.alter_column(
        "indicators",
        "value",
        existing_type=sa.String(length=255),
        nullable=True,
    )

    op.add_column("politique_publique", sa.Column("payload", sa.JSON(), nullable=True))
    op.add_column("politique_publique", sa.Column("updated_by", sa.Integer(), nullable=True))
    op.add_column("politique_publique", sa.Column("validation_comment", sa.Text(), nullable=True))
    op.create_foreign_key(
        "fk_politique_updated_by",
        "politique_publique",
        "users",
        ["updated_by"],
        ["id"],
    )
    op.alter_column(
        "politique_publique",
        "description",
        existing_type=sa.Text(),
        nullable=True,
    )

    op.create_table(
        "validation_events",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("entity_type", sa.String(length=64), nullable=False),
        sa.Column("entity_id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("action", sa.String(length=32), nullable=False),
        sa.Column("comment", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    with op.batch_alter_table("validation_events", schema=None) as batch_op:
        batch_op.create_index(batch_op.f("ix_validation_events_entity_id"), ["entity_id"])
        batch_op.create_index(batch_op.f("ix_validation_events_entity_type"), ["entity_type"])
        batch_op.create_index(batch_op.f("ix_validation_events_user_id"), ["user_id"])


def downgrade():
    with op.batch_alter_table("validation_events", schema=None) as batch_op:
        batch_op.drop_index(batch_op.f("ix_validation_events_user_id"))
        batch_op.drop_index(batch_op.f("ix_validation_events_entity_type"))
        batch_op.drop_index(batch_op.f("ix_validation_events_entity_id"))
    op.drop_table("validation_events")

    op.alter_column(
        "politique_publique",
        "description",
        existing_type=sa.Text(),
        nullable=False,
    )
    op.drop_constraint("fk_politique_updated_by", "politique_publique", type_="foreignkey")
    op.drop_column("politique_publique", "validation_comment")
    op.drop_column("politique_publique", "updated_by")
    op.drop_column("politique_publique", "payload")

    op.alter_column(
        "indicators",
        "value",
        existing_type=sa.String(length=255),
        nullable=False,
    )
    op.drop_constraint("fk_indicators_updated_by", "indicators", type_="foreignkey")
    op.drop_column("indicators", "validation_comment")
    op.drop_column("indicators", "updated_by")
    op.drop_column("indicators", "payload")

    op.alter_column(
        "checklist_answers",
        "content",
        existing_type=sa.Text(),
        nullable=False,
    )
    op.alter_column(
        "checklist_answers",
        "question_id",
        existing_type=sa.Integer(),
        nullable=False,
    )
    op.drop_column("checklist_answers", "validation_comment")
    op.drop_column("checklist_answers", "submitted_at")
    op.drop_column("checklist_answers", "is_draft")
    op.drop_column("checklist_answers", "answers_json")

    op.drop_column("checklist_questions", "options_json")
    op.drop_column("checklist_questions", "question_type")

    op.drop_column("users", "full_name")

    op.alter_column("roles", "name", existing_type=sa.String(length=80), type_=sa.String(length=32))
    op.drop_column("roles", "is_active")
    op.drop_column("roles", "description")
