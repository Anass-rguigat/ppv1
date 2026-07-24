"""User session token_version for refresh replay detection

Revision ID: h8d4e2a91c07
Revises: 5470f2958b90
Create Date: 2026-05-03

"""

from alembic import op
import sqlalchemy as sa


revision = "h8d4e2a91c07"
down_revision = "5470f2958b90"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "users",
        sa.Column(
            "token_version",
            sa.Integer(),
            nullable=False,
            server_default="0",
        ),
    )


def downgrade():
    op.drop_column("users", "token_version")
