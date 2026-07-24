"""Données de référence — seed unique plateforme (Maroc / PNE)."""

from __future__ import annotations

MINISTERE_INTERIEUR = "Ministère de l'Intérieur"
MINISTERE_AFFAIRES_ETRANGERES = (
    "Ministère des Affaires étrangères, de la Coopération africaine "
    "et des Marocains résidant à l'étranger"
)
MINISTERE_JUSTICE = "Ministère de la Justice"
MINISTERE_HABOUS = "Ministère des Habous et des Affaires islamiques"
MINISTERE_FINANCES = "Ministère de l'Économie et des Finances"
MINISTERE_EAU = "Ministère de l'Équipement et de l'Eau"
MINISTERE_EDUCATION = "Ministère de l'Éducation nationale, du Préscolaire et des Sports"
MINISTERE_SANTE = "Ministère de la Santé et de la Protection sociale"
MINISTERE_AMENAGEMENT = (
    "Ministère de l'Aménagement du territoire national, de l'Urbanisme, "
    "de l'Habitat et de la Politique de la ville"
)
MINISTERE_AGRICULTURE = (
    "Ministère de l'Agriculture, de la Pêche maritime, du Développement rural "
    "et des Eaux et Forêts"
)
MINISTERE_EMPLOI = (
    "Ministère de l'Inclusion économique, de la Petite entreprise, "
    "de l'Emploi et des Compétences"
)
MINISTERE_INDUSTRIE = "Ministère de l'Industrie et du Commerce"
MINISTERE_TOURISME = (
    "Ministère du Tourisme, de l'Artisanat et de l'Économie sociale et solidaire"
)
MINISTERE_ENS_SUP = (
    "Ministère de l'Enseignement supérieur, de la Recherche scientifique et de l'Innovation"
)
MINISTERE_CULTURE = "Ministère de la Jeunesse, de la Culture et de la Communication"
MINISTERE_NUMERIQUE = (
    "Ministère de la Transition numérique et de la Réforme de l'administration"
)
MINISTERE_ENERGIE = "Ministère de la Transition énergétique et du Développement durable"
MINISTERE_TRANSPORT = "Ministère du Transport et de la Logistique"
MINISTERE_SOLIDARITE = "Ministère de la Solidarité, de l'Insertion sociale et de la Famille"
MINISTERE_DELEGUE_BUDGET = "Ministère délégué chargé du Budget"
MINISTERE_DELEGUE_INVESTISSEMENT = (
    "Ministère délégué chargé de l'Investissement, de la Convergence "
    "et de l'Évaluation des politiques publiques"
)
MINISTERE_DELEGUE_PARLEMENT = "Ministère délégué chargé des Relations avec le Parlement"

MINISTRY_ABBREVIATIONS: dict[str, str] = {
    MINISTERE_INTERIEUR: "MI",
    MINISTERE_AFFAIRES_ETRANGERES: "MAEC",
    MINISTERE_JUSTICE: "MJ",
    MINISTERE_HABOUS: "MHAI",
    MINISTERE_FINANCES: "MEF",
    MINISTERE_EAU: "MEE",
    MINISTERE_EDUCATION: "MENPS",
    MINISTERE_SANTE: "MSPS",
    MINISTERE_AMENAGEMENT: "MATNUHP",
    MINISTERE_AGRICULTURE: "MAPMDRF",
    MINISTERE_EMPLOI: "MIEPEC",
    MINISTERE_INDUSTRIE: "MIC",
    MINISTERE_TOURISME: "MTAESS",
    MINISTERE_ENS_SUP: "MESRSI",
    MINISTERE_CULTURE: "MJCC",
    MINISTERE_NUMERIQUE: "MTNRA",
    MINISTERE_ENERGIE: "MTEDD",
    MINISTERE_TRANSPORT: "MTL",
    MINISTERE_SOLIDARITE: "MSISF",
    MINISTERE_DELEGUE_BUDGET: "MDB",
    MINISTERE_DELEGUE_INVESTISSEMENT: "MDICPEP",
    MINISTERE_DELEGUE_PARLEMENT: "MDRP",
}

MOROCCAN_MINISTRIES: tuple[str, ...] = (
    MINISTERE_INTERIEUR,
    MINISTERE_AFFAIRES_ETRANGERES,
    MINISTERE_JUSTICE,
    MINISTERE_HABOUS,
    MINISTERE_FINANCES,
    MINISTERE_EAU,
    MINISTERE_EDUCATION,
    MINISTERE_SANTE,
    MINISTERE_AMENAGEMENT,
    MINISTERE_AGRICULTURE,
    MINISTERE_EMPLOI,
    MINISTERE_INDUSTRIE,
    MINISTERE_TOURISME,
    MINISTERE_ENS_SUP,
    MINISTERE_CULTURE,
    MINISTERE_NUMERIQUE,
    MINISTERE_ENERGIE,
    MINISTERE_TRANSPORT,
    MINISTERE_SOLIDARITE,
    MINISTERE_DELEGUE_BUDGET,
    MINISTERE_DELEGUE_INVESTISSEMENT,
    MINISTERE_DELEGUE_PARLEMENT,
)

def ministry_abbr(label: str) -> str:
    """Abréviation courte d'un ministère / département (affichage compact UI)."""
    key = (label or "").strip()
    if key in MINISTRY_ABBREVIATIONS:
        return MINISTRY_ABBREVIATIONS[key]
    skip = {"de", "la", "le", "les", "du", "des", "et", "à", "l", "d", "chargé", "ministère", "délégué"}
    cleaned = (
        key.replace("Ministère délégué chargé ", "")
        .replace("Ministère ", "")
        .replace("Ministère de ", "")
        .replace("Ministère du ", "")
        .replace("Ministère des ", "")
    )
    parts = cleaned.replace(",", " ").replace("'", " ").split()
    letters = [p[0].upper() for p in parts if p.lower() not in skip and p][:6]
    return "".join(letters) if letters else "DEPT"


POLITIQUE_PNE_TITLE = "Plan National de l'Eau"
POLITIQUE_PNE_SLUG = "pne"
OBS_DOMAIN_SLUG = "environnement"
OBS_DOMAIN_LABEL = "Environnement & Eau"
REFERENCE_YEARS = (2022, 2023, 2024, 2025)

MATRIX_SEED_MIN = 6

PNE_INTERDEPENDENCE = [
    {
        "label": "Feuille de route de l'Hydrogène vert",
        "department": MINISTERE_ENERGIE,
        "linkType": "synergie",
        "description": "Besoins en eau des projets hydrogène et sécurisation hydrique nationale.",
    },
    {
        "label": "Stratégie Génération Green 2020-2030",
        "department": MINISTERE_AGRICULTURE,
        "linkType": "complementarite",
        "description": "Irrigation agricole et gestion durable de la ressource en eau.",
    },
    {
        "label": "Programme national AEP et irrigation 2020-2027",
        "department": MINISTERE_EAU,
        "linkType": "chevauchement",
        "description": "Recouvrement partiel sur les infrastructures hydrauliques — coordination requise.",
    },
    {
        "label": "Maroc Digital 2030",
        "department": MINISTERE_NUMERIQUE,
        "linkType": "complementarite",
        "description": "Capteurs, télérelevés et pilotage numérique des ressources en eau.",
    },
    {
        "label": "Stratégie Nationale d'Investissement",
        "department": MINISTERE_FINANCES,
        "linkType": "synergie",
        "description": "Grands projets hydrauliques et leviers d'investissement public.",
    },
    {
        "label": "Programme national d'adaptation aux changements climatiques",
        "department": MINISTERE_ENERGIE,
        "linkType": "complementarite",
        "description": "Volet hydrique, sécheresse et résilience des bassins versants.",
    },
]

PNE_STAKEHOLDER_RINGS = {
    1: ["MEE", "ONEE", "ABH"],
    2: ["MI", "MAPMDREF", "MEF", "MS"],
    3: ["Communes", "Régions", "Agences Urbaines"],
    4: ["Citoyens", "ONG Environnementales", "Bailleurs"],
}

STAKEHOLDER_DESCRIPTIONS = {
    "MEE": MINISTERE_EAU,
    "ONEE": "Office National de l'Électricité et de l'Eau Potable",
    "ABH": "Agence de Bassin Hydrologique",
    "MI": MINISTERE_INTERIEUR,
    "MAPMDREF": MINISTERE_AGRICULTURE,
    "MEF": MINISTERE_FINANCES,
    "MS": MINISTERE_SANTE,
    "Communes": "Collectivités territoriales",
    "Régions": "Conseils régionaux",
    "Agences Urbaines": "Agences urbaines et aménagement",
    "Citoyens": "Usagers et grand public",
    "ONG Environnementales": "Organisations de la société civile",
    "Bailleurs": "Partenaires techniques et financiers",
}

PNE_RISKS = [
    {"templateKey": "7", "title": "Environnement et social", "impact": 4, "probability": 3},
    {"templateKey": "6", "title": "Gestion budgétaire", "impact": 3, "probability": 3},
    {"templateKey": "1", "title": "Politique et gouvernance", "impact": 3, "probability": 2},
    {"templateKey": "3", "title": "Capacité institutionnelle de mise en œuvre", "impact": 3, "probability": 2},
    {"templateKey": "5", "title": "Parties prenantes", "impact": 3, "probability": 3},
    {"templateKey": "2", "title": "Macro-économique", "impact": 2, "probability": 2},
]

PNE_CARTOGRAPHY = [
    {
        "label": POLITIQUE_PNE_TITLE,
        "children": [
            {"label": "Loi 36-15 relative à l'eau"},
            {"label": "Agences de bassin hydraulique"},
            {"label": "Programme national de dessalement"},
        ],
    },
    {
        "label": "Programme AEP et irrigation 2020-2027",
        "children": [
            {"label": "Approvisionnement en eau potable rural"},
            {"label": "Modernisation de l'irrigation"},
        ],
    },
]

PORTAL_NEWS = {
    "title": "Lancement du Plan National de l'Eau 2020-2050",
    "external_url": "https://www.equipement.gov.ma/",
    "resource_type": "link",
}

OBS_DOMAINS: tuple[dict, ...] = (
    {
        "slug": "environnement",
        "label": "Environnement & Eau",
        "icon_key": "water_drop",
        "intro_short": "Ressources en eau, environnement et développement durable.",
    },
    {
        "slug": "education",
        "label": "Éducation & Formation",
        "icon_key": "school",
        "intro_short": "École, formation professionnelle et compétences nationales.",
    },
    {
        "slug": "sante",
        "label": "Santé & Protection sociale",
        "icon_key": "health_and_safety",
        "intro_short": "Accès aux soins, prévention et couverture sociale.",
    },
    {
        "slug": "economie",
        "label": "Économie & Emploi",
        "icon_key": "trending_up",
        "intro_short": "Croissance inclusive, investissement et marché du travail.",
    },
    {
        "slug": "agriculture",
        "label": "Agriculture & Développement rural",
        "icon_key": "agriculture",
        "intro_short": "Sécurité alimentaire, ruralité et filières agricoles.",
    },
)

SEED_POLICIES: tuple[dict, ...] = (
    {
        "slug": "pne",
        "title": POLITIQUE_PNE_TITLE,
        "domain_slug": "environnement",
        "ministry": MINISTERE_EAU,
        "horizon": "2050",
        "description": "Sécurité hydrique nationale — PNE 2020-2050.",
        "full_demo": True,
        "sort_order": 0,
    },
    {
        "slug": "pnaeepi",
        "title": "Programme national d'économie d'eau potable et d'irrigation",
        "domain_slug": "environnement",
        "ministry": MINISTERE_EAU,
        "horizon": "2027",
        "description": "Modernisation des réseaux AEP et de l'irrigation agricole.",
        "sort_order": 1,
    },
    {
        "slug": "sndd",
        "title": "Stratégie nationale de développement durable",
        "domain_slug": "environnement",
        "ministry": MINISTERE_ENERGIE,
        "horizon": "2030",
        "description": "Transition écologique et résilience climatique du Maroc.",
        "sort_order": 2,
    },
    {
        "slug": "ecoles-numeriques-2030",
        "title": "Programme Écoles numériques 2030",
        "domain_slug": "education",
        "ministry": MINISTERE_EDUCATION,
        "horizon": "2030",
        "description": "Équipement numérique et compétences digitales à l'école.",
        "sort_order": 0,
    },
    {
        "slug": "plan-sante-2030",
        "title": "Plan Santé 2030",
        "domain_slug": "sante",
        "ministry": MINISTERE_SANTE,
        "horizon": "2030",
        "description": "Accès universel aux soins et prévention territoriale.",
        "sort_order": 0,
    },
    {
        "slug": "maroc-digital-2030",
        "title": "Maroc Digital 2030",
        "domain_slug": "economie",
        "ministry": MINISTERE_NUMERIQUE,
        "horizon": "2030",
        "description": "Transformation numérique de l'administration et de l'économie.",
        "sort_order": 0,
    },
    {
        "slug": "generation-green",
        "title": "Génération Green 2020-2030",
        "domain_slug": "agriculture",
        "ministry": MINISTERE_AGRICULTURE,
        "horizon": "2030",
        "description": "Irrigation durable et modernisation des filières agricoles.",
        "sort_order": 0,
    },
    {
        "slug": "logistique-2030",
        "title": "Stratégie nationale de la logistique 2030",
        "domain_slug": "economie",
        "ministry": MINISTERE_TRANSPORT,
        "horizon": "2030",
        "description": "Corridors logistiques et compétitivité des exportations.",
        "sort_order": 1,
    },
    {
        "slug": "inclusion-economique",
        "title": "Plan national d'inclusion économique",
        "domain_slug": "economie",
        "ministry": MINISTERE_EMPLOI,
        "horizon": "2028",
        "description": "Emploi des jeunes, TPME et insertion professionnelle.",
        "sort_order": 2,
    },
    {
        "slug": "strategie-energetique-2050",
        "title": "Stratégie énergétique nationale 2050",
        "domain_slug": "environnement",
        "ministry": MINISTERE_ENERGIE,
        "horizon": "2050",
        "description": "Mix énergétique, renouvelables et efficacité énergétique.",
        "sort_order": 3,
    },
)

DEMO_MINISTRY_USER_TRIO: tuple[dict, ...] = (
    {"key": "eau", "ministry": MINISTERE_EAU},
    {"key": "finances", "ministry": MINISTERE_FINANCES},
    {"key": "sante", "ministry": MINISTERE_SANTE},
    {"key": "education", "ministry": MINISTERE_EDUCATION},
)

GENERIC_STAKEHOLDER_RINGS = {
    1: ["PORTEUR", "AGENCE_NATIONALE"],
    2: ["PARTENAIRE_TECH", "COLLECTIVITE"],
    3: ["REGIONS", "OSC"],
}

GENERIC_STAKEHOLDER_DESCRIPTIONS = {
    "PORTEUR": "Ministère porteur de la politique publique",
    "AGENCE_NATIONALE": "Agence nationale de mise en œuvre",
    "PARTENAIRE_TECH": "Partenaire technique et financier",
    "COLLECTIVITE": "Collectivités territoriales",
    "REGIONS": "Conseils régionaux",
    "OSC": "Organisations de la société civile",
}

LINK_TYPES_ROTATION = ("synergie", "complementarite", "chevauchement")

RISK_TEMPLATE_ROTATION = ("1", "2", "3", "5", "6", "7")

# Valeurs « domaine » du formulaire CNCPP (policyMetaConstants.DOMAINES_POLITIQUE)
DOMAIN_SLUG_TO_CNCPP = {
    "environnement": "Environnement",
    "education": "Social",
    "sante": "Social",
    "economie": "Economie",
    "agriculture": "Environnement",
}

CNCPP_NATURE_LIEN = (
    "Synergie / Complémentarité",
    "Chevauchement",
    "Neutralité",
)


def cartography_for_domain(domain_label: str, flagship_title: str) -> list[dict]:
    """Arbre cartographique — au moins 6 nœuds."""
    return [
        {
            "label": flagship_title,
            "children": [
                {"label": f"Axe stratégique 1 — {domain_label}"},
                {"label": f"Axe stratégique 2 — {domain_label}"},
                {"label": f"Axe stratégique 3 — {domain_label}"},
            ],
        },
        {
            "label": f"Cadre institutionnel — {domain_label}",
            "children": [
                {"label": "Textes de référence et lois cadres"},
                {"label": "Programmes opérationnels"},
                {"label": "Instances de gouvernance et concertation"},
            ],
        },
    ]


def interdependence_entries_for_policy(
    policy_title: str,
    *,
    index: int = 0,
    peer_titles: list[str] | None = None,
) -> list[dict]:
    peers = peer_titles or []
    departments = list(MOROCCAN_MINISTRIES)
    out = []
    for i in range(MATRIX_SEED_MIN):
        peer = peers[i % len(peers)] if peers else f"Politique publique liée {i + 1}"
        dept = departments[(index + i) % len(departments)]
        out.append(
            {
                "label": peer if peers else f"{policy_title} — lien {i + 1}",
                "department": dept,
                "linkType": LINK_TYPES_ROTATION[i % len(LINK_TYPES_ROTATION)],
                "description": (
                    f"Interdépendance entre « {policy_title} » et « {peer} » "
                    f"(coordination interministérielle — démo seed)."
                ),
            }
        )
    return out


def stakeholder_entries_for_policy() -> list[dict]:
    entries = []
    sort = 0
    for ring_level in (1, 2, 3):
        for code in GENERIC_STAKEHOLDER_RINGS.get(ring_level, []):
            entries.append(
                {
                    "ringLevel": ring_level,
                    "actorCode": code,
                    "description": GENERIC_STAKEHOLDER_DESCRIPTIONS.get(code),
                    "sortOrder": sort,
                }
            )
            sort += 1
    return entries


def risk_entries_for_policy(*, index: int = 0) -> list[dict]:
    titles = (
        "Politique et gouvernance",
        "Macro-économique",
        "Capacité institutionnelle",
        "Parties prenantes",
        "Gestion budgétaire",
        "Environnement et social",
    )
    out = []
    for i in range(MATRIX_SEED_MIN):
        key = RISK_TEMPLATE_ROTATION[(index + i) % len(RISK_TEMPLATE_ROTATION)]
        out.append(
            {
                "templateKey": key,
                "title": titles[i],
                "impact": ((index + i) % 4) + 1,
                "probability": ((index + i + 1) % 4) + 1,
            }
        )
    return out


def _seed_problematiques_contenu(policy_title: str, ministry: str, domain_label: str) -> dict:
    """Clés alignées sur emptyProblematiquesContenu() (frontend CNCPP)."""
    return {
        "enonceProbleme": (
            f"Le secteur couvert par « {policy_title} » présente des tensions structurelles "
            f"(demande croissante, contraintes de ressources, inégalités territoriales)."
        ),
        "enonceJustification": (
            f"Une intervention publique coordonnée par {ministry} est nécessaire pour "
            f"répondre aux enjeux du domaine {domain_label}."
        ),
        "enonceCauses": (
            "Causes identifiées : fragmentation des dispositifs, données incomplètes, "
            "et capacités de mise en œuvre hétérogènes sur le territoire."
        ),
        "interventionsDeja": "Oui",
        "interventionsLesquelles": (
            "Programmes sectoriels antérieurs, réformes partielles et projets pilotes "
            "déjà engagés sur la période 2015-2024."
        ),
        "interventionsInsuffisances": (
            "Couverture incomplète, indicateurs non harmonisés et coordination "
            "interministérielle insuffisante."
        ),
        "consequencesImpacts": (
            "Aggravation des disparités, perte d'efficacité des dépenses publiques "
            "et risque de non-atteinte des objectifs nationaux."
        ),
        "consequencesImportanceAgir": (
            "Enjeu stratégique pour la cohérence des politiques publiques et la confiance des citoyens."
        ),
        "consequencesUrgence": "Élevée — fenêtre d'action prioritaire 2025-2030.",
        "objectifPrincipalPolitique": (
            f"Atteindre les objectifs de « {policy_title} » à l'horizon fixé par le ministère porteur."
        ),
        "objectifsSpecifiques": (
            "Déployer les axes opérationnels, renforcer la gouvernance et sécuriser les financements."
        ),
        "resultatsAttendus": (
            "Indicateurs de performance publiés, bénéfices mesurables pour les usagers et les territoires."
        ),
    }


def _seed_validation_cadrage_note(policy_title: str, ministry: str, domain_label: str) -> dict:
    """Fusion problématiques + champs note cadrage (ValidationCadrageStep3 / VCD_NOTE_SECTIONS)."""
    return {
        **_seed_problematiques_contenu(policy_title, ministry, domain_label),
        "champApplication": f"Périmètre national de « {policy_title} » — domaine {domain_label}.",
        "champSecteursTerritoiresPopulations": (
            "Secteurs concernés, régions pilotes et populations cibles à l'échelle nationale."
        ),
        "champElementsExclus": "Actions hors périmètre ministériel et programmes non financés explicitement exclus.",
        "pilotage": ministry,
        "coordination": "Oui — comité interministériel de pilotage et groupes techniques sectoriels.",
        "acteursAssocies": (
            "Ministères sectoriels, collectivités territoriales, opérateurs publics et partenaires techniques."
        ),
        "budgetPrevisionnel": "Oui — enveloppe pluriannuelle intégrée au programme budgétaire.",
    }


def _seed_interdependance_entries(policy_title: str) -> list[dict]:
    peers = [p for p in SEED_POLICIES if p["title"] != policy_title][:MATRIX_SEED_MIN]
    entries = []
    for i, peer in enumerate(peers):
        domaine = DOMAIN_SLUG_TO_CNCPP.get(peer["domain_slug"], "Gouvernance")
        entries.append(
            {
                "id": f"seed-int-{i}",
                "nomPolitiqueExistante": peer["title"],
                "domainePolitique": domaine,
                "domaineAutreTexte": "",
                "departementMinisteriel": peer["ministry"],
                "natureLien": CNCPP_NATURE_LIEN[i % len(CNCPP_NATURE_LIEN)],
                "descriptionInterdependance": (
                    f"Coordination requise entre « {policy_title} » et « {peer['title']} » : "
                    f"alignement des calendriers, des financements et des indicateurs partagés."
                ),
            }
        )
    return entries


def _seed_parties_prenantes(policy_title: str) -> list[dict]:
    actors = [
        ("Ministère porteur", "Départements ministériels", "Forte", "Cocréer"),
        ("Opérateur public sectoriel", "Etablissements et entreprises publiques", "Forte", "Concerter"),
        ("Collectivités territoriales", "Etablissements et entreprises publiques", "Moyenne", "Concerter"),
        ("Fédérations professionnelles", "Entités non publiques", "Moyenne", "Consulter"),
        ("Organisations de la société civile", "Entités non publiques", "Moyenne", "Consulter"),
        ("Usagers et bénéficiaires finaux", "Entités non publiques", "Faible", "Informer"),
    ]
    parties = []
    for i, (nom, categorie, criticite, implication) in enumerate(actors):
        parties.append(
            {
                "id": f"seed-pp-{i}",
                "nom": nom,
                "categorie": categorie,
                "contributions": (
                    f"Contributions de {nom} à la conception et au suivi de « {policy_title} »."
                ),
                "criticite": criticite,
                "implication": implication,
            }
        )
    return parties


def _seed_risques(policy_title: str) -> list[dict]:
    risque_categories = [
        "Budgétaire",
        "Gouvernance",
        "Légal / Réglementaire",
        "Social / Acceptabilité",
        "Données / Information",
        "Opérationnel",
    ]
    risques = []
    for i, cat in enumerate(risque_categories):
        risques.append(
            {
                "id": f"seed-rsk-{i}",
                "categorie": cat,
                "coteImpact": str((i % 4) + 1),
                "probabilite": ["Très probable", "Probable", "Possible", "Peu probable"][i % 4],
                "descriptionPolitique": (
                    f"Analyse du risque {cat.lower()} dans le cadre de « {policy_title} » : "
                    f"impacts sur la mise en œuvre et mesures de mitigation prévues."
                ),
            }
        )
    return risques


def _seed_evaluation_note_contenu(policy_title: str, ministry: str, domain_label: str) -> dict:
    return {
        "contexteGeneral": (
            f"Contexte d'évaluation ex ante de « {policy_title} » ({domain_label}, {ministry})."
        ),
        "objectifPrincipal": f"Déployer {policy_title} avec des résultats mesurables et durables.",
        "problematique": "Problématique sectorielle consolidée en phase de cadrage.",
        "initiativesPrecedentes": "Oui",
        "initiativesPrecedentesDetail": "Recensement des programmes et réformes antérieures sur le secteur.",
        "defisContraintes": "Contraintes budgétaires, capacités institutionnelles et délais réglementaires.",
        "consultationsRealisees": "Oui",
        "consultationsRealiseesDetail": "Ateliers interministériels et consultations des parties prenantes.",
        "orientationsInterventions": "Trois axes prioritaires : pilotage, déploiement territorial, suivi-évaluation.",
        "appuyeesDonnees": "Oui",
        "appuyeesDonneesCommentaires": "Données administratives et études sectorielles mobilisées.",
        "estimationCout": "Oui",
        "estimationCoutCommentaires": "Estimation pluriannuelle intégrée au programme budgétaire.",
        "partiesPrenantes": "Cartographie validée en phase 1 (6 acteurs principaux).",
        "rolesActeursDefinis": "Oui",
        "rolesActeursCommentaires": "Matrice des rôles et responsabilités par phase.",
        "etapesMiseEnOeuvre": "Oui",
        "etapesMiseEnOeuvreDetail": "Phases de cadrage, déploiement pilote et généralisation.",
        "indicateursSuivi": "Oui",
        "indicateursSuiviCommentaires": "Indicateurs d'impact et de résultat suivis annuellement.",
        "mecanismeGouvernance": "Oui",
        "mecanismeGouvernanceCommentaires": "Comité de pilotage et revues semestrielles.",
        "jalonsCles": "Oui",
        "jalonsClesCommentaires": "Jalons 2026, 2028 et horizon final de la politique.",
    }


def _seed_formalisation_contenu() -> dict:
    return {
        "optionsIdentifieesOuiNon": "Oui",
        "optionsIdentifieesCommentaires": "Plusieurs options de mise en œuvre identifiées et comparées.",
        "methodesExAnteOuiNon": "Oui",
        "methodesExAnteCommentaires": "Analyse coûts-bénéfices et scénarios alternatifs documentés.",
        "coutsBeneficesOuiNon": "Oui",
        "coutsBeneficesCommentaires": "Estimation financière et impacts économiques qualifiés.",
        "interactionsPolitiquesOuiNon": "Oui",
        "interactionsPolitiquesCommentaires": "Matrice d'interdépendances complétée en phase 1.",
        "risquesLimitationsOuiNon": "Oui",
        "risquesLimitationsCommentaires": "Registre des risques et limitations explicites.",
        "implicationsFinancieresOuiNon": "Oui",
        "implicationsFinancieresCommentaires": "Implications budgétaires pluriannuelles précisées.",
    }


def _seed_checklist_contenu() -> dict:
    from app.services.checklist_adoption_payload import CHECKLIST_QUESTION_IDS, empty_checklist_adoption_contenu

    contenu = empty_checklist_adoption_contenu()
    for qid in CHECKLIST_QUESTION_IDS:
        contenu[f"{qid}Reponse"] = "Oui"
        contenu[f"{qid}Commentaires"] = "Conforme — données de démonstration seed plateforme."
    return contenu


def cncpp_submission_payloads(
    policy_title: str,
    ministry: str,
    domain_label: str,
    *,
    domain_slug: str = "environnement",
) -> dict[str, dict]:
    """Payloads CNCPP — clés alignées sur les formulaires et vues de vérification frontend."""
    _ = domain_slug  # réservé extensions futures
    note = _seed_validation_cadrage_note(policy_title, ministry, domain_label)
    return {
        "problematiques": {
            "history": [],
            "contenu": _seed_problematiques_contenu(policy_title, ministry, domain_label),
        },
        "interdependances": {
            "history": [],
            "entries": _seed_interdependance_entries(policy_title),
        },
        "parties_prenantes": {
            "history": [],
            "parties": _seed_parties_prenantes(policy_title),
        },
        "risques": {
            "history": [],
            "risques": _seed_risques(policy_title),
        },
        "validation_cadrage": {
            "history": [],
            "notesCadrage": [note],
        },
        "evaluation_note": {
            "history": [],
            "contenu": _seed_evaluation_note_contenu(policy_title, ministry, domain_label),
        },
        "formalisation": {
            "history": [],
            "contenu": _seed_formalisation_contenu(),
        },
        "checklist_adoption": {
            "history": [],
            "contenu": _seed_checklist_contenu(),
        },
    }


MINISTRY_ICONS = (
    "shield",
    "public",
    "gavel",
    "mosque",
    "payments",
    "water_drop",
    "school",
    "health_and_safety",
    "location_city",
    "agriculture",
    "work",
    "store",
    "travel_explore",
    "science",
    "theater_comedy",
    "devices",
    "eco",
    "local_shipping",
    "family_restroom",
    "account_balance",
    "trending_up",
    "groups",
)
