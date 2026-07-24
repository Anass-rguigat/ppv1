"""drop obs_cartography_config — static page copy in code

Revision ID: o17a8b9c0d1e2
Revises: o16f7a8b9c0d1
Create Date: 2026-06-06

"""
from alembic import op

revision = "o17a8b9c0d1e2"
down_revision = "o16f7a8b9c0d1"
branch_labels = None
depends_on = None


def upgrade():
    op.drop_table("obs_cartography_config")


def downgrade():
    import sqlalchemy as sa

    op.create_table(
        "obs_cartography_config",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("root_label", sa.String(length=255), nullable=False),
        sa.Column("root_color_hex", sa.String(length=7), nullable=False, server_default="#18181b"),
        sa.Column("hero_title", sa.String(length=512), nullable=True),
        sa.Column("hero_description", sa.Text(), nullable=True),
        sa.Column("map_title", sa.String(length=255), nullable=True),
        sa.Column("map_description", sa.Text(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default="1"),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
