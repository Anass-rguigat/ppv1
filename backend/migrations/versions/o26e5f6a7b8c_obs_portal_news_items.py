"""obs portal news items for landing page

Revision ID: o26e5f6a7b8c
Revises: o25d4e5f6a7b
Create Date: 2026-06-07

"""
import sqlalchemy as sa
from alembic import op

revision = "o26e5f6a7b8c"
down_revision = "o25d4e5f6a7b"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "obs_portal_news_items",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=512), nullable=False),
        sa.Column("published_on", sa.Date(), nullable=False),
        sa.Column("image_path", sa.String(length=512), nullable=False),
        sa.Column("image_file_name", sa.String(length=255), nullable=True),
        sa.Column("resource_type", sa.String(length=16), nullable=False, server_default="link"),
        sa.Column("external_url", sa.String(length=1024), nullable=True),
        sa.Column("document_path", sa.String(length=512), nullable=True),
        sa.Column("document_file_name", sa.String(length=255), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_obs_portal_news_items_published_on", "obs_portal_news_items", ["published_on"])
    op.create_index("ix_obs_portal_news_items_resource_type", "obs_portal_news_items", ["resource_type"])
    op.create_index("ix_obs_portal_news_items_archived_at", "obs_portal_news_items", ["archived_at"])


def downgrade():
    op.drop_table("obs_portal_news_items")
