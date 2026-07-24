"""Référentiels de base — délègue au seed plateforme unique."""

from app.services.platform_seed import (
    seed_default_superadmin,
    seed_departments,
    seed_demo_users,
    seed_platform,
    seed_reference_data,
    seed_roles,
)

__all__ = [
    "seed_default_superadmin",
    "seed_departments",
    "seed_demo_users",
    "seed_platform",
    "seed_reference_data",
    "seed_roles",
]
