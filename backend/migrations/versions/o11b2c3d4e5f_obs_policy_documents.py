"""obs_policy_documents — cartes documents portail public

Revision ID: o11b2c3d4e5f
Revises: o10a1b2c3d4e
Create Date: 2026-06-04

"""
import sqlalchemy as sa
from alembic import op

revision = "o11b2c3d4e5f"
down_revision = "o10a1b2c3d4e"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "obs_policy_documents",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("policy_id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("subtitle", sa.String(length=512), nullable=True),
        sa.Column("url", sa.String(length=1024), nullable=False),
        sa.Column("type_label", sa.String(length=64), nullable=True),
        sa.Column("icon_key", sa.String(length=64), nullable=False, server_default="description"),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_obs_policy_documents_policy_id", "obs_policy_documents", ["policy_id"])


def downgrade():
    op.drop_index("ix_obs_policy_documents_policy_id", table_name="obs_policy_documents")
    op.drop_table("obs_policy_documents")
