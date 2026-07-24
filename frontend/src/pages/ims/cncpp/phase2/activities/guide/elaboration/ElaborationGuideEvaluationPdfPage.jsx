import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";
import { loadElaborationGuideDraft } from "./elaborationGuideDraft";

/** Legacy route — PDF download is now offered on the verification page modal. */
export default function ElaborationGuideEvaluationPdfPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadElaborationGuideDraft();
    if (d.evaluationVerified) {
      navigate(ELABORATION_GUIDE_ROUTES.formalisationStep1, { replace: true });
      return;
    }
    navigate(ELABORATION_GUIDE_ROUTES.evaluationForm, { replace: true });
  }, [navigate]);

  return null;
}
