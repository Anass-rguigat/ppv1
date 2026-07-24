"""cartography nodes linked to obs_domains; drop standalone cartography domains

Revision ID: o16f7a8b9c0d1
Revises: o15e6f7a8b9c
Create Date: 2026-06-06

"""
import sqlalchemy as sa
from alembic import op

revision = "o16f7a8b9c0d1"
down_revision = "o15e6f7a8b9c"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "obs_cartography_nodes",
        sa.Column("obs_domain_id", sa.Integer(), nullable=True),
    )

    conn = op.get_bind()
    conn.execute(
        sa.text(
            """
            UPDATE obs_cartography_nodes n
            INNER JOIN obs_cartography_domains cd ON n.domain_id = cd.id
            INNER JOIN obs_domains od ON od.slug = cd.slug
            SET n.obs_domain_id = od.id
            """
        )
    )
    conn.execute(
        sa.text(
            """
            DELETE FROM obs_cartography_nodes
            WHERE obs_domain_id IS NULL
               OR obs_domain_id = 0
               OR obs_domain_id NOT IN (SELECT id FROM obs_domains)
            """
        )
    )

    op.drop_constraint(
        "obs_cartography_nodes_ibfk_1",
        "obs_cartography_nodes",
        type_="foreignkey",
    )
    op.drop_index("ix_obs_cartography_nodes_domain_id", table_name="obs_cartography_nodes")
    op.drop_column("obs_cartography_nodes", "domain_id")

    op.alter_column(
        "obs_cartography_nodes",
        "obs_domain_id",
        existing_type=sa.Integer(),
        nullable=False,
    )
    op.create_foreign_key(
        "fk_obs_cartography_nodes_obs_domain",
        "obs_cartography_nodes",
        "obs_domains",
        ["obs_domain_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.create_index("ix_obs_cartography_nodes_obs_domain_id", "obs_cartography_nodes", ["obs_domain_id"])

    op.drop_column("obs_cartography_nodes", "sort_order")

    op.drop_index("ix_obs_cartography_domains_archived_at", table_name="obs_cartography_domains")
    op.drop_index("ix_obs_cartography_domains_slug", table_name="obs_cartography_domains")
    op.drop_table("obs_cartography_domains")


def downgrade():
    op.create_table(
        "obs_cartography_domains",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("slug", sa.String(length=64), nullable=False),
        sa.Column("label", sa.String(length=255), nullable=False),
        sa.Column("color_hex", sa.String(length=7), nullable=False),
        sa.Column("side", sa.String(length=8), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug"),
    )
    op.create_index("ix_obs_cartography_domains_slug", "obs_cartography_domains", ["slug"])
    op.create_index("ix_obs_cartography_domains_archived_at", "obs_cartography_domains", ["archived_at"])

    op.add_column(
        "obs_cartography_nodes",
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
    )
    op.add_column(
        "obs_cartography_nodes",
        sa.Column("domain_id", sa.Integer(), nullable=True),
    )

    op.drop_constraint("fk_obs_cartography_nodes_obs_domain", "obs_cartography_nodes", type_="foreignkey")
    op.drop_index("ix_obs_cartography_nodes_obs_domain_id", table_name="obs_cartography_nodes")
    op.drop_column("obs_cartography_nodes", "obs_domain_id")

    op.create_foreign_key(
        "obs_cartography_nodes_ibfk_1",
        "obs_cartography_nodes",
        "obs_cartography_domains",
        ["domain_id"],
        ["id"],
        ondelete="CASCADE",
    )
    op.create_index("ix_obs_cartography_nodes_domain_id", "obs_cartography_nodes", ["domain_id"])
