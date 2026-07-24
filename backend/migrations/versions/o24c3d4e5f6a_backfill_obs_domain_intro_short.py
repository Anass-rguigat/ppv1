"""backfill obs domain intro_short for landing page

Revision ID: o24c3d4e5f6a
Revises: o23b2c3d4e5f
Create Date: 2026-06-07

"""
import sqlalchemy as sa
from alembic import op

revision = "o24c3d4e5f6a"
down_revision = "o23b2c3d4e5f"
branch_labels = None
depends_on = None

DOMAIN_INTRO_SHORT = {
    "gouvernance": "Renforcer les institutions et améliorer la performance publique.",
    "economie": "Soutenir la croissance durable et la compétitivité de l'économie nationale.",
    "social": "Promouvoir l'inclusion, la santé, l'éducation et le bien-être des citoyens.",
    "technologie": "Accélérer la transformation numérique et l'innovation technologique.",
    "environnement": "Préserver les ressources naturelles et promouvoir le développement durable.",
}


def upgrade():
    conn = op.get_bind()
    for slug, intro in DOMAIN_INTRO_SHORT.items():
        conn.execute(
            sa.text(
                """
                UPDATE obs_domains
                SET intro_short = :intro
                WHERE slug = :slug
                  AND (intro_short IS NULL OR TRIM(intro_short) = '')
                """
            ),
            {"slug": slug, "intro": intro},
        )


def downgrade():
    pass
