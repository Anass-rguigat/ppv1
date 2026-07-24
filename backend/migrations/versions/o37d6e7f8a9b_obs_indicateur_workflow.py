"""obs_indicateur_workflow — ownership, statut, lien CNCPP, publication."""

from alembic import op
import sqlalchemy as sa

revision = "o37d6e7f8a9b"
down_revision = "o36c5d6e7f8a"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("obs_policies", schema=None) as batch_op:
        batch_op.add_column(sa.Column("created_by_user_id", sa.Integer(), nullable=True))
        batch_op.add_column(sa.Column("department_id", sa.Integer(), nullable=True))
        batch_op.add_column(sa.Column("politique_publique_id", sa.Integer(), nullable=True))
        batch_op.add_column(
            sa.Column(
                "workflow_status",
                sa.String(length=32),
                nullable=False,
                server_default="published",
            )
        )
        batch_op.add_column(sa.Column("rejection_reason", sa.Text(), nullable=True))
        batch_op.add_column(sa.Column("published_at", sa.DateTime(timezone=True), nullable=True))
        batch_op.add_column(sa.Column("published_by_user_id", sa.Integer(), nullable=True))
        batch_op.create_index("ix_obs_policies_created_by_user_id", ["created_by_user_id"])
        batch_op.create_index("ix_obs_policies_department_id", ["department_id"])
        batch_op.create_index("ix_obs_policies_politique_publique_id", ["politique_publique_id"])
        batch_op.create_index("ix_obs_policies_workflow_status", ["workflow_status"])
        batch_op.create_index("ix_obs_policies_published_by_user_id", ["published_by_user_id"])
        batch_op.create_foreign_key(
            "fk_obs_policies_created_by_user_id",
            "users",
            ["created_by_user_id"],
            ["id"],
        )
        batch_op.create_foreign_key(
            "fk_obs_policies_department_id",
            "departments",
            ["department_id"],
            ["id"],
        )
        batch_op.create_foreign_key(
            "fk_obs_policies_politique_publique_id",
            "politiques_publiques",
            ["politique_publique_id"],
            ["id"],
        )
        batch_op.create_foreign_key(
            "fk_obs_policies_published_by_user_id",
            "users",
            ["published_by_user_id"],
            ["id"],
        )

    # Fiches déjà existantes = publiées sur le portail
    op.execute(
        sa.text(
            "UPDATE obs_policies SET workflow_status = 'published', "
            "published_at = COALESCE(published_at, created_at) "
            "WHERE workflow_status IS NULL OR workflow_status = 'published'"
        )
    )


def downgrade():
    with op.batch_alter_table("obs_policies", schema=None) as batch_op:
        batch_op.drop_constraint("fk_obs_policies_published_by_user_id", type_="foreignkey")
        batch_op.drop_constraint("fk_obs_policies_politique_publique_id", type_="foreignkey")
        batch_op.drop_constraint("fk_obs_policies_department_id", type_="foreignkey")
        batch_op.drop_constraint("fk_obs_policies_created_by_user_id", type_="foreignkey")
        batch_op.drop_index("ix_obs_policies_published_by_user_id")
        batch_op.drop_index("ix_obs_policies_workflow_status")
        batch_op.drop_index("ix_obs_policies_politique_publique_id")
        batch_op.drop_index("ix_obs_policies_department_id")
        batch_op.drop_index("ix_obs_policies_created_by_user_id")
        batch_op.drop_column("published_by_user_id")
        batch_op.drop_column("published_at")
        batch_op.drop_column("rejection_reason")
        batch_op.drop_column("workflow_status")
        batch_op.drop_column("politique_publique_id")
        batch_op.drop_column("department_id")
        batch_op.drop_column("created_by_user_id")
