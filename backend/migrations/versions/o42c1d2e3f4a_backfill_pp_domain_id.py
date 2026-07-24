"""backfill politiques_publiques.domain_id from policy_meta

Revision ID: o42c1d2e3f4a
Revises: o41b0c1d2e3f
Create Date: 2026-07-22

"""
import json
import re

import sqlalchemy as sa
from alembic import op

revision = "o42c1d2e3f4a"
down_revision = "o41b0c1d2e3f"
branch_labels = None
depends_on = None


def _slugify(text: str) -> str:
    s = (text or "").strip().lower()
    s = re.sub(r"[^\w\s-]", "", s, flags=re.UNICODE)
    s = re.sub(r"[-\s]+", "-", s).strip("-")
    return s[:50] or "domaine"


def _meta_dict(raw):
    if isinstance(raw, dict):
        return raw
    if isinstance(raw, str):
        try:
            return json.loads(raw) or {}
        except (TypeError, ValueError):
            return {}
    return {}


def upgrade():
    conn = op.get_bind()
    domains = conn.execute(
        sa.text("SELECT id, label, department_id, slug FROM obs_domains")
    ).fetchall()
    by_id = {d.id: d for d in domains}
    by_dept_label = {}
    for d in domains:
        key = (d.department_id, (d.label or "").strip().lower())
        by_dept_label[key] = d

    rows = conn.execute(
        sa.text(
            """
            SELECT id, department_id, domain_id, policy_meta
            FROM politiques_publiques
            WHERE deleted_at IS NULL
            """
        )
    ).fetchall()

    for row in rows:
        if row.domain_id and row.domain_id in by_id:
            continue
        pm = _meta_dict(row.policy_meta)
        domain_id = None

        raw = pm.get("domainId") or pm.get("domain_id")
        if raw not in (None, "", 0, "0"):
            try:
                did = int(raw)
            except (TypeError, ValueError):
                did = None
            if did and did in by_id:
                dom = by_id[did]
                if not row.department_id or dom.department_id == row.department_id:
                    domain_id = did

        label = str(pm.get("domainePolitique") or "").strip()
        if domain_id is None and label and row.department_id:
            key = (row.department_id, label.lower())
            dom = by_dept_label.get(key)
            if not dom:
                base = _slugify(label)
                slug = base
                n = 2
                existing_slugs = {d.slug for d in by_id.values()}
                while slug in existing_slugs:
                    slug = f"{base}-{n}"[:64]
                    n += 1
                result = conn.execute(
                    sa.text(
                        """
                        INSERT INTO obs_domains (slug, label, icon_key, department_id, created_at, updated_at)
                        VALUES (:slug, :label, 'folder', :dept_id, NOW(), NOW())
                        """
                    ),
                    {"slug": slug, "label": label, "dept_id": row.department_id},
                )
                # MySQL lastrowid
                new_id = result.lastrowid
                if not new_id:
                    new_id = conn.execute(sa.text("SELECT LAST_INSERT_ID()")).scalar()
                dom = type("D", (), {})()
                dom.id = new_id
                dom.label = label
                dom.department_id = row.department_id
                dom.slug = slug
                by_id[new_id] = dom
                by_dept_label[key] = dom
            domain_id = dom.id

        if domain_id is None:
            continue

        pm["domainId"] = domain_id
        pm["domainePolitique"] = by_id[domain_id].label
        pm["domaineAutreTexte"] = ""
        conn.execute(
            sa.text(
                """
                UPDATE politiques_publiques
                SET domain_id = :domain_id, policy_meta = :pm
                WHERE id = :id
                """
            ),
            {
                "domain_id": domain_id,
                "pm": json.dumps(pm, ensure_ascii=False),
                "id": row.id,
            },
        )


def downgrade():
    pass
