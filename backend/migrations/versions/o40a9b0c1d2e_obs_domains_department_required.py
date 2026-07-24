"""obs_domains_department_required — plus de domaines globaux."""

from alembic import op
import sqlalchemy as sa

revision = "o40a9b0c1d2e"
down_revision = "o39f8a9b0c1d"
branch_labels = None
depends_on = None


def upgrade():
    conn = op.get_bind()
    # Rattacher les anciens domaines globaux au premier département actif
    first_dept = conn.execute(
        sa.text(
            "SELECT id FROM departments WHERE is_archived = 0 ORDER BY id ASC LIMIT 1"
        )
    ).fetchone()
    if first_dept is not None:
        conn.execute(
            sa.text(
                "UPDATE obs_domains SET department_id = :dept_id "
                "WHERE department_id IS NULL"
            ),
            {"dept_id": first_dept[0]},
        )
    else:
        # Pas de département : supprimer les domaines orphelins globaux
        conn.execute(sa.text("DELETE FROM obs_domains WHERE department_id IS NULL"))

    with op.batch_alter_table("obs_domains", schema=None) as batch_op:
        batch_op.alter_column(
            "department_id",
            existing_type=sa.Integer(),
            nullable=False,
        )


def downgrade():
    with op.batch_alter_table("obs_domains", schema=None) as batch_op:
        batch_op.alter_column(
            "department_id",
            existing_type=sa.Integer(),
            nullable=True,
        )
