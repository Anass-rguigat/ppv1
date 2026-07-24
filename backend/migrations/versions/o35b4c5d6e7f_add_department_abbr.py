"""Add departments.abbr for compact UI labels."""

from alembic import op
import sqlalchemy as sa

revision = "o35b4c5d6e7f"
down_revision = "o34a3b4c5d6e"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("departments", schema=None) as batch_op:
        batch_op.add_column(sa.Column("abbr", sa.String(length=16), nullable=True))

    from app.data.platform_seed_data import ministry_abbr

    conn = op.get_bind()
    rows = conn.execute(sa.text("SELECT id, name FROM departments")).fetchall()
    for row in rows:
        abbr = ministry_abbr(row.name)[:16]
        conn.execute(
            sa.text("UPDATE departments SET abbr = :abbr WHERE id = :id"),
            {"abbr": abbr, "id": row.id},
        )

    with op.batch_alter_table("departments", schema=None) as batch_op:
        batch_op.alter_column("abbr", existing_type=sa.String(length=16), nullable=False)


def downgrade():
    with op.batch_alter_table("departments", schema=None) as batch_op:
        batch_op.drop_column("abbr")
