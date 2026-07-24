"""obs_portal_page_content — CMS contenu éditorial portail public."""

from alembic import op
import sqlalchemy as sa

revision = "o36c5d6e7f8a"
down_revision = "o35b4c5d6e7f"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "obs_portal_page_content",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("page_key", sa.String(length=64), nullable=False),
        sa.Column("content_json", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("page_key"),
    )
    op.create_index(
        "ix_obs_portal_page_content_page_key",
        "obs_portal_page_content",
        ["page_key"],
        unique=True,
    )


def downgrade():
    op.drop_index("ix_obs_portal_page_content_page_key", table_name="obs_portal_page_content")
    op.drop_table("obs_portal_page_content")
