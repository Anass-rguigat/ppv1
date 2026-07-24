"""pp_domain_id — domaine d'action rattaché à la politique publique."""

from alembic import op
import sqlalchemy as sa

revision = "o39f8a9b0c1d"
down_revision = "o38e7f8a9b0c"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("politiques_publiques", schema=None) as batch_op:
        batch_op.add_column(sa.Column("domain_id", sa.Integer(), nullable=True))
        batch_op.create_index("ix_politiques_publiques_domain_id", ["domain_id"])
        batch_op.create_foreign_key(
            "fk_politiques_publiques_domain_id",
            "obs_domains",
            ["domain_id"],
            ["id"],
        )


def downgrade():
    with op.batch_alter_table("politiques_publiques", schema=None) as batch_op:
        batch_op.drop_constraint("fk_politiques_publiques_domain_id", type_="foreignkey")
        batch_op.drop_index("ix_politiques_publiques_domain_id")
        batch_op.drop_column("domain_id")
