"""obs_policy_documents — PDF fichier ou lien externe

Revision ID: o12c3d4e5f6a
Revises: o11b2c3d4e5f
Create Date: 2026-06-04

"""
import sqlalchemy as sa
from alembic import op

revision = "o12c3d4e5f6a"
down_revision = "o11b2c3d4e5f"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "obs_policy_documents",
        sa.Column("source_type", sa.String(length=16), nullable=False, server_default="link"),
    )
    op.add_column(
        "obs_policy_documents",
        sa.Column("file_path", sa.String(length=512), nullable=True),
    )
    op.add_column(
        "obs_policy_documents",
        sa.Column("file_name", sa.String(length=255), nullable=True),
    )
    op.alter_column("obs_policy_documents", "url", existing_type=sa.String(length=1024), nullable=True)


def downgrade():
    op.alter_column("obs_policy_documents", "url", existing_type=sa.String(length=1024), nullable=False)
    op.drop_column("obs_policy_documents", "file_name")
    op.drop_column("obs_policy_documents", "file_path")
    op.drop_column("obs_policy_documents", "source_type")
