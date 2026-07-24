import React from "react";
import { FileText, Star, Target, User, Users } from "lucide-react";
import { EVALUATION_STEP1_STYLES } from "./evaluationStep1Styles";
import PolicyNoteModelPreview from "./PolicyNoteModelPreview";

const DESCRIPTION_ROWS = [
  {
    icon: FileText,
    label: "Description",
    text:
      "La note de politique publique constitue le document de synthèse et de référence d'une politique publique. Il peut être accompagné d'annexe ou d'un rapport détaillant certains aspects de la note de la politique publique.",
  },
  {
    icon: Target,
    label: "Objectif principal",
    text:
      "Standardiser la présentation de la politique publique ou sectorielle afin d'en faciliter la validation par les autorités compétentes et l'appropriation par les départements concernés.",
  },
  {
    icon: User,
    label: "Auteur",
    text:
      "Département chef de file pour une politique publique. Département porteur pour une politique sectorielle.",
  },
  {
    icon: Users,
    label: "Cible",
    text: "Instances de délibération, autres départements.",
  },
];

export default function EvaluationExAnteStep1() {
  return (
    <div className="eval-step1-panel">
      <style>{EVALUATION_STEP1_STYLES}</style>

      <div className="eval-step1-top">
        <div className="eval-step1-icon">
          <FileText size={36} strokeWidth={1.5} />
        </div>
        <div className="eval-step1-title-wrap">
          <h1 className="eval-step1-title">
            La note de politique publique contextualise les options et compromis et synthétise les
            informations clés permettant la prise de décision
          </h1>
        </div>
      </div>

      <div className="eval-step1-subhead">
        <span className="eval-step1-subhead-icon">
          <Star size={14} strokeWidth={2.5} fill="currentColor" />
        </span>
        Principales caractéristiques de la note de politique publique
      </div>

      <div className="eval-step1-grid">
        <div className="eval-model-card">
          <h3>Modèle de note de politique publique</h3>
          <span className="eval-pages-badge">10-30 pages</span>
          <PolicyNoteModelPreview />
          <div className="eval-model-footer">
            <h4>Faciliter la prise de décision</h4>
            <p>
              Synthétiser la dernière proposition pour les autorités compétentes, encadrer les options,
              faire émerger les opinions contradictoires et proposer des compromis
            </p>
          </div>
        </div>

        <div className="eval-desc-panel">
          <div className="eval-desc-header">Description</div>
          {DESCRIPTION_ROWS.map((row) => {
            const Icon = row.icon;
            return (
              <div className="eval-desc-row" key={row.label}>
                <div className="eval-desc-row-icon">
                  <Icon size={20} strokeWidth={1.75} />
                </div>
                <div className="eval-desc-row-label">{row.label}</div>
                <p className="eval-desc-row-text">{row.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
