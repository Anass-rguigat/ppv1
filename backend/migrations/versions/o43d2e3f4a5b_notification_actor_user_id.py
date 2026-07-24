"""add actor_user_id to notifications

Revision ID: o43d2e3f4a5b
Revises: o42c1d2e3f4a
Create Date: 2026-07-22

"""
import sqlalchemy as sa
from alembic import op

revision = "o43d2e3f4a5b"
down_revision = "o42c1d2e3f4a"
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table("notifications") as batch:
        batch.add_column(
            sa.Column("actor_user_id", sa.Integer(), nullable=True)
        )
        batch.create_foreign_key(
            "fk_notifications_actor_user_id",
            "users",
            ["actor_user_id"],
            ["id"],
        )
        batch.create_index("ix_notifications_actor_user_id", ["actor_user_id"])

    # Backfill depuis audit_logs.notification_created
    conn = op.get_bind()
    rows = conn.execute(
        sa.text(
            """
            SELECT entity_id, user_id
            FROM audit_logs
            WHERE entity_type = 'notification'
              AND action = 'notification_created'
              AND user_id IS NOT NULL
            ORDER BY id ASC
            """
        )
    ).fetchall()
    for row in rows:
        try:
            notif_id = int(row.entity_id)
        except (TypeError, ValueError):
            continue
        conn.execute(
            sa.text(
                """
                UPDATE notifications
                SET actor_user_id = :uid
                WHERE id = :nid AND actor_user_id IS NULL
                """
            ),
            {"uid": row.user_id, "nid": notif_id},
        )


def downgrade():
    with op.batch_alter_table("notifications") as batch:
        batch.drop_index("ix_notifications_actor_user_id")
        batch.drop_constraint("fk_notifications_actor_user_id", type_="foreignkey")
        batch.drop_column("actor_user_id")
