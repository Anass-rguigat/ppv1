"""Logique partagée payload / historique — notes d'évaluation (Phase 2)."""

from __future__ import annotations

import json
from copy import deepcopy


def _history_value_str(v, *, max_len: int = 900) -> str:
    if v is None:
        return "(vide)"
    if isinstance(v, bool):
        return "Oui" if v else "Non"
    if isinstance(v, (int, float)):
        s = str(v)
    elif isinstance(v, str):
        s = v.strip()
    elif isinstance(v, (list, dict)):
        try:
            s = json.dumps(v, ensure_ascii=False, separators=(",", ":"))
        except TypeError:
            s = str(v)
    else:
        s = str(v)
    s = (s or "").strip()
    if not s:
        return "(vide)"
    if len(s) > max_len:
        return f"{s[: max_len - 1]}…"
    return s

EVALUATION_NOTE_CONTENU_KEYS = frozenset(
    {
        "contexteGeneral",
        "objectifPrincipal",
        "problematique",
        "initiativesPrecedentes",
        "initiativesPrecedentesDetail",
        "defisContraintes",
        "consultationsRealisees",
        "consultationsRealiseesDetail",
        "orientationsInterventions",
        "appuyeesDonnees",
        "appuyeesDonneesCommentaires",
        "consultationsPerspectives",
        "consultationsPerspectivesDetail",
        "estimationCout",
        "estimationCoutCommentaires",
        "adaptationsJuridiques",
        "adaptationsJuridiquesCommentaires",
        "partiesPrenantes",
        "rolesActeursDefinis",
        "rolesActeursCommentaires",
        "etapesMiseEnOeuvre",
        "etapesMiseEnOeuvreDetail",
        "calendrierResponsabilites",
        "calendrierResponsabilitesDetail",
        "objectifsSuiviEval",
        "objectifsSuiviEvalCommentaires",
        "indicateursSuivi",
        "indicateursSuiviCommentaires",
        "mecanismeGouvernance",
        "mecanismeGouvernanceCommentaires",
        "jalonsCles",
        "jalonsClesCommentaires",
    }
)

EVALUATION_NOTE_FIELD_LABELS = {
    "contexteGeneral": "Résumé — Contexte général",
    "objectifPrincipal": "Résumé — Objectif principal",
    "problematique": "Analyse — Problématique",
    "initiativesPrecedentes": "Analyse — Initiatives précédentes",
    "initiativesPrecedentesDetail": "Analyse — Initiatives (détail)",
    "defisContraintes": "Analyse — Défis et contraintes",
    "consultationsRealisees": "Analyse — Consultations réalisées",
    "consultationsRealiseesDetail": "Analyse — Consultations (détail)",
    "orientationsInterventions": "Proposition — Orientations / interventions",
    "appuyeesDonnees": "Proposition — Appui données / hypothèses",
    "appuyeesDonneesCommentaires": "Proposition — Commentaires données",
    "consultationsPerspectives": "Proposition — Consultations et perspectives",
    "consultationsPerspectivesDetail": "Proposition — Consultations (détail)",
    "estimationCout": "Financement — Estimation du coût",
    "estimationCoutCommentaires": "Financement — Commentaires coût",
    "adaptationsJuridiques": "Financement — Adaptations juridiques",
    "adaptationsJuridiquesCommentaires": "Financement — Commentaires juridiques",
    "partiesPrenantes": "Parties prenantes — Principales parties",
    "rolesActeursDefinis": "Parties prenantes — Rôles définis",
    "rolesActeursCommentaires": "Parties prenantes — Commentaires rôles",
    "etapesMiseEnOeuvre": "Mise en œuvre — Étapes identifiées",
    "etapesMiseEnOeuvreDetail": "Mise en œuvre — Étapes (détail)",
    "calendrierResponsabilites": "Mise en œuvre — Calendrier / responsabilités",
    "calendrierResponsabilitesDetail": "Mise en œuvre — Calendrier (détail)",
    "objectifsSuiviEval": "Suivi-éval — Objectifs définis",
    "objectifsSuiviEvalCommentaires": "Suivi-éval — Commentaires objectifs",
    "indicateursSuivi": "Suivi-éval — Indicateurs / données",
    "indicateursSuiviCommentaires": "Suivi-éval — Commentaires indicateurs",
    "mecanismeGouvernance": "Suivi-éval — Mécanisme de gouvernance",
    "mecanismeGouvernanceCommentaires": "Suivi-éval — Commentaires gouvernance",
    "jalonsCles": "Suivi-éval — Jalons clés",
    "jalonsClesCommentaires": "Suivi-éval — Commentaires jalons",
}

EVALUATION_NOTE_CONDITIONAL_CLEAR = {
    "initiativesPrecedentes": ["initiativesPrecedentesDetail"],
    "consultationsRealisees": ["consultationsRealiseesDetail"],
    "appuyeesDonnees": ["appuyeesDonneesCommentaires"],
    "consultationsPerspectives": ["consultationsPerspectivesDetail"],
    "estimationCout": ["estimationCoutCommentaires"],
    "adaptationsJuridiques": ["adaptationsJuridiquesCommentaires"],
    "rolesActeursDefinis": ["rolesActeursCommentaires"],
    "etapesMiseEnOeuvre": ["etapesMiseEnOeuvreDetail"],
    "calendrierResponsabilites": ["calendrierResponsabilitesDetail"],
    "objectifsSuiviEval": ["objectifsSuiviEvalCommentaires"],
    "indicateursSuivi": ["indicateursSuiviCommentaires"],
    "mecanismeGouvernance": ["mecanismeGouvernanceCommentaires"],
    "jalonsCles": ["jalonsClesCommentaires"],
}


def empty_evaluation_payload() -> dict:
    return {"contenu": {}, "history": []}


def sanitize_contenu(block: dict) -> dict:
    block = dict(block) if isinstance(block, dict) else {}
    for parent, children in EVALUATION_NOTE_CONDITIONAL_CLEAR.items():
        if str(block.get(parent, "")).strip() != "Oui":
            for key in children:
                block[key] = ""
    return block


def normalize_contenu(block: dict) -> dict:
    block = sanitize_contenu(block if isinstance(block, dict) else {})
    out: dict[str, str] = {}
    for k in sorted(EVALUATION_NOTE_CONTENU_KEYS):
        v = block.get(k, "")
        if v is None:
            s = ""
        elif isinstance(v, str):
            s = v.strip()
        else:
            s = str(v).strip()
        out[k] = s
    return out


def diff_contenu(old_blk: dict, new_blk: dict, limit: int = 80) -> list[dict]:
    old_n = normalize_contenu(old_blk)
    new_n = normalize_contenu(new_blk)
    changes = []
    for k in sorted(EVALUATION_NOTE_CONTENU_KEYS):
        before = old_n.get(k, "")
        after = new_n.get(k, "")
        if before != after:
            changes.append(
                {
                    "field": EVALUATION_NOTE_FIELD_LABELS.get(k, k),
                    "before": _history_value_str(before),
                    "after": _history_value_str(after),
                }
            )
        if len(changes) >= limit:
            break
    return changes


def merge_body(body: dict) -> dict:
    out = empty_evaluation_payload()
    cont = body.get("contenu")
    if isinstance(cont, dict):
        out["contenu"] = sanitize_contenu(cont)
    return out


def copy_payload(raw) -> dict:
    if isinstance(raw, dict):
        out = deepcopy(raw)
        if not isinstance(out.get("history"), list):
            out["history"] = []
        return out
    return empty_evaluation_payload()
