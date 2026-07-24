"""obs_domain_department — domaines gérés par département (créateur/validateur)."""

from alembic import op
import sqlalchemy as sa

revision = "o38e7f8a9b0c"
down_revision = "o37d6e7f8a9b"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("obs_domains", schema=None) as batch_op:
        batch_op.add_column(sa.Column("department_id", sa.Integer(), nullable=True))
        batch_op.create_index("ix_obs_domains_department_id", ["department_id"])
        batch_op.create_foreign_key(
            "fk_obs_domains_department_id",
            "departments",
            ["department_id"],
            ["id"],
        )


def downgrade():
    with op.batch_alter_table("obs_domains", schema=None) as batch_op:
        batch_op.drop_constraint("fk_obs_domains_department_id", type_="foreignkey")
        batch_op.drop_index("ix_obs_domains_department_id")
        batch_op.drop_column("department_id")
