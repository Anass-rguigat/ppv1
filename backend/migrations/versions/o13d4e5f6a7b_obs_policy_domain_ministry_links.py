"""obs_policy_domain_links + obs_policy_ministry_links (N-N)

Revision ID: o13d4e5f6a7b
Revises: o12c3d4e5f6a
Create Date: 2026-06-04

"""
import sqlalchemy as sa
from alembic import op

revision = "o13d4e5f6a7b"
down_revision = "o12c3d4e5f6a"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "obs_policy_domain_links",
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("domain_id", sa.Integer(), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["domain_id"], ["obs_domains.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("policy_id", "domain_id"),
    )
    op.create_index(
        "ix_obs_policy_domain_links_domain_id",
        "obs_policy_domain_links",
        ["domain_id"],
    )

    op.create_table(
        "obs_policy_ministry_links",
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("ministry_id", sa.Integer(), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["ministry_id"], ["obs_ministries.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("policy_id", "ministry_id"),
    )
    op.create_index(
        "ix_obs_policy_ministry_links_ministry_id",
        "obs_policy_ministry_links",
        ["ministry_id"],
    )

    op.execute(
        """
        INSERT INTO obs_policy_domain_links (policy_id, domain_id, sort_order)
        SELECT id, domain_id, sort_order_domain
        FROM obs_policies
        WHERE domain_id IS NOT NULL
        """
    )
    op.execute(
        """
        INSERT INTO obs_policy_ministry_links (policy_id, ministry_id, sort_order)
        SELECT id, ministry_id, sort_order_ministry
        FROM obs_policies
        WHERE ministry_id IS NOT NULL
        """
    )


def downgrade():
    op.drop_index("ix_obs_policy_ministry_links_ministry_id", table_name="obs_policy_ministry_links")
    op.drop_table("obs_policy_ministry_links")
    op.drop_index("ix_obs_policy_domain_links_domain_id", table_name="obs_policy_domain_links")
    op.drop_table("obs_policy_domain_links")
