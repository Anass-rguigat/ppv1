import React from "react";
import { ClipboardList } from "lucide-react";
import { EVALUATION_STEP1_STYLES } from "../evaluation/evaluationStep1Styles";
import { FORMALISATION_STEP4_SUBTITLE, FORMALISATION_STEP4_TITLE } from "./formalisationStep4Data";

export default function FormalisationStep4Intro() {
  return (
    <div className="eval-step1-panel">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{`
        .frm-step4-intro-card {
          max-width: 720px;
          margin: 24px auto 0;
          padding: 28px 24px;
          border: 1px solid #bbf7d0;
          border-radius: 14px;
          background: linear-gradient(180deg, #f8fcf9 0%, #ffffff 100%);
        }
        .frm-step4-intro-card p { margin: 0 0 12px; font-size: 14px; color: #475569; line-height: 1.55; }
        .frm-step4-intro-card ul { margin: 0; padding-left: 20px; color: #334155; font-size: 14px; line-height: 1.6; }
      `}</style>
      <div className="eval-step1-top">
        <div className="eval-step1-icon">
          <ClipboardList size={36} strokeWidth={1.5} />
        </div>
        <div className="eval-step1-title-wrap">
          <h1 className="eval-step1-title">{FORMALISATION_STEP4_TITLE}</h1>
        </div>
      </div>
      <div className="frm-step4-intro-card">
        <p>{FORMALISATION_STEP4_SUBTITLE}</p>
        <p>
          Cliquez sur <strong>Suivant</strong> pour ouvrir le formulaire guidé : politique publique,
          puis une question à la fois (Oui / Non et commentaires), page de vérification et enregistrement.
        </p>
        <ul>
          <li>Partie 1 — Politique publique</li>
          <li>Partie 2 — Six questions sur l&apos;évaluation ex ante</li>
          <li>Vérification avant enregistrement</li>
        </ul>
      </div>
    </div>
  );
}
