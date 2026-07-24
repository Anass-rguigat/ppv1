"""Textes statiques — page publique /outils/matrice-risques."""

RISK_STATIC_CONFIG = {
    "hero_title": "Matrice d'analyse des risques",
    "hero_description": (
        "Évaluez et priorisez les risques stratégiques liés à la mise en œuvre "
        "des politiques publiques nationales."
    ),
    "matrix_title": "Matrice d'évaluation",
}

VALID_IMPACT_LEVELS = frozenset({1, 2, 3, 4})
VALID_PROBABILITY_LEVELS = frozenset({1, 2, 3, 4})

RISK_TITLE_TEMPLATES = {
    "1": "Politique et gouvernance",
    "2": "Macro-économique",
    "3": "Capacité institutionnelle de mise en œuvre et de durabilité",
    "4": "Conception technique",
    "5": "Parties prenantes",
    "6": "Gestion budgétaire",
    "7": "Environnement et social",
    "8": "Autres politiques et stratégies politiques ministérielles",
}

RISK_TEMPLATE_DESCRIPTIONS: dict[str, list[str]] = {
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
