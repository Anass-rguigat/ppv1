"""backfill obs_policies.title from linked politique publique

Revision ID: o41b0c1d2e3f
Revises: o40a9b0c1d2e
Create Date: 2026-07-22

"""
import json

import sqlalchemy as sa
from alembic import op

revision = "o41b0c1d2e3f"
down_revision = "o40a9b0c1d2e"
branch_labels = None
depends_on = None

INTITULE_AUTRE = "__autre__"


def _display_title(policy_meta, referentiel_title, politique_id):
    pm = policy_meta if isinstance(policy_meta, dict) else {}
    if isinstance(policy_meta, str):
        try:
            pm = json.loads(policy_meta) or {}
        except (TypeError, ValueError):
            pm = {}
    if pm.get("intituleSelection") == INTITULE_AUTRE:
        title = str(pm.get("intituleAutre") or pm.get("intitulePolitique") or "").strip()
    else:
        title = str(pm.get("intituleSelection") or pm.get("intitulePolitique") or "").strip()
    if not title:
        title = str(referentiel_title or "").strip()
    if not title:
        title = f"Politique #{politique_id}"
    return title[:512]


def upgrade():
    conn = op.get_bind()
    rows = conn.execute(
        sa.text(
            """
            SELECT op.id AS policy_id,
                   pp.id AS politique_id,
                   pp.policy_meta AS policy_meta,
                   pp.referentiel_title AS referentiel_title
            FROM obs_policies op
            INNER JOIN politiques_publiques pp ON pp.id = op.politique_publique_id
            WHERE op.politique_publique_id IS NOT NULL
            """
        )
    ).fetchall()
    for row in rows:
        title = _display_title(row.policy_meta, row.referentiel_title, row.politique_id)
        conn.execute(
            sa.text("UPDATE obs_policies SET title = :title WHERE id = :id"),
            {"title": title, "id": row.policy_id},
        )


def downgrade():
    pass
