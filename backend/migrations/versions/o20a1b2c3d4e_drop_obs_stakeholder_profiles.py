"""drop obs_policy_stakeholder_profiles (theme removed)

Revision ID: o20a1b2c3d4e
Revises: o19c0d1e2f3a
Create Date: 2026-06-07

"""
from alembic import op

revision = "o20a1b2c3d4e"
down_revision = "o19c0d1e2f3a"
branch_labels = None
depends_on = None


def upgrade():
    op.drop_table("obs_policy_stakeholder_profiles")


def downgrade():
    import sqlalchemy as sa

    op.create_table(
        "obs_policy_stakeholder_profiles",
        sa.Column("obs_policy_id", sa.Integer(), nullable=False),
        sa.Column("theme", sa.String(length=256), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["obs_policy_id"], ["obs_policies.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("obs_policy_id"),
    )
