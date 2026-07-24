import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";
import { loadElaborationGuideDraft } from "./elaborationGuideDraft";

/** Legacy route — PDF download is now offered on the verification page modal. */
export default function ElaborationGuideFormalisationPdfPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadElaborationGuideDraft();
    if (d.formalisationVerified) {
      navigate(ELABORATION_GUIDE_ROUTES.documentElaborationPdf, { replace: true });
      return;
    }
    navigate(ELABORATION_GUIDE_ROUTES.formalisationForm, {
      replace: true,
      state: { elaborationGuide: true },
    });
  }, [navigate]);

  return null;
}
