"""backfill obs risk entry descriptions from template definitions

Revision ID: o23b2c3d4e5f
Revises: o22a1b2c3d4e
Create Date: 2026-06-07

"""
import json

import sqlalchemy as sa
from alembic import op

revision = "o23b2c3d4e5f"
down_revision = "o22a1b2c3d4e"
branch_labels = None
depends_on = None

RISK_TEMPLATE_DESCRIPTIONS = {
    "1": [
        "Définitions des risques et éléments à évaluer",
        "Risques politiques : changement de gouvernement, élections, faiblesse de l'engagement politique, blocages législatifs ou financiers.",
        "Risques de gouvernance : faible transparence, responsabilité ou participation, présence de corruption ou pratiques non éthiques.",
    ],
    "2": [
        "Risques liés à l'économie pouvant affecter la réussite d'une politique publique, ayant pour cause des politiques économiques, chocs internes/externes, vulnérabilité du pays.",
    ],
    "3": [
        "Risques liés à des politiques publiques ou sectorielles existantes mal alignées, instables ou sous-financées pouvant compromettre la cohérence ou l'efficacité de la nouvelle politique publique.",
    ],
    "4": [
        "Solidité de la justification économique et des analyses préalables, qualité technique et complexité de la conception, nombre de composantes et souplesse du design de la politique, pertinence du cadre de dépenses publiques et des indicateurs retenus, conception des actions préalables.",
    ],
    "5": [
        "Risques liés à l'insuffisance des ressources humaines, financières ou organisationnelles pour concevoir, exécuter et pérenniser la politique publique.",
    ],
    "6": [
        "Risques de planification ou d'exécution budgétaire déficiente affectant la formulation, la programmation ou le financement de la politique.",
    ],
    "7": [
        "Risques environnementaux ou sociaux (exogènes ou générés) pouvant nuire à la pertinence, l'acceptabilité ou la durabilité de la politique publique.",
    ],
    "8": [
        "Risques liés à l'opposition ou l'incompréhension d'acteurs influents, pouvant bloquer ou orienter la conception ou la mise en œuvre de la politique.",
    ],
}


def upgrade():
    conn = op.get_bind()
    rows = conn.execute(
        sa.text("SELECT id, template_key, description FROM obs_policy_risk_entries")
    ).fetchall()
    for row in rows:
        template_key = row.template_key
        if not template_key or template_key not in RISK_TEMPLATE_DESCRIPTIONS:
            continue
        current = (row.description or "").strip()
        if current.startswith("["):
            continue
        desc_json = json.dumps(RISK_TEMPLATE_DESCRIPTIONS[template_key], ensure_ascii=False)
        conn.execute(
            sa.text("UPDATE obs_policy_risk_entries SET description = :desc WHERE id = :id"),
            {"desc": desc_json, "id": row.id},
        )


def downgrade():
    pass
