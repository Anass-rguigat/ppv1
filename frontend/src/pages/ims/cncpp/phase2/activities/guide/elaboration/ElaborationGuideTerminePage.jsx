import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, FileStack } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import GuidePdfDownloadPanel from "../../../../phase1/activities/guide/GuidePdfDownloadPanel";
import { loadElaborationGuideCompletPdfBundle } from "./elaborationGuideCompletPdfLoader";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_PHASE2_HOME, ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";
import { clearElaborationGuideDraft, loadElaborationGuideDraft } from "./elaborationGuideDraft";

export default function ElaborationGuideTerminePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [bundle, setBundle] = useState(null);

  useEffect(() => {
    const d = loadElaborationGuideDraft();
    if (!d.evaluationVerified) {
      navigate(
        d.politiqueVerified ? ELABORATION_GUIDE_ROUTES.evaluationForm : ELABORATION_GUIDE_ROUTES.politique,
        { replace: true }
      );
      return;
    }
    if (!d.formalisationVerified) {
      navigate(
        d.evaluationVerified
          ? ELABORATION_GUIDE_ROUTES.formalisationForm
          : ELABORATION_GUIDE_ROUTES.evaluationStep1,
        { replace: true, state: { elaborationGuide: true } }
      );
      return;
    }
    if (!d.documentElaborationVerified) {
      navigate(ELABORATION_GUIDE_ROUTES.documentElaborationPdf, { replace: true });
      return;
    }

    let cancelled = false;
    setLoading(true);
    loadElaborationGuideCompletPdfBundle(d)
      .then((b) => {
        if (!cancelled) setBundle(b);
      })
      .catch(() => {
        if (!cancelled) toast.error("Impossible de préparer le document d'élaboration.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleDownload = useCallback(async () => {
    if (!bundle?.ready) {
      toast.error(
        bundle?.missing?.length
          ? `Données manquantes : ${bundle.missing.join(", ")}.`
          : "Document indisponible pour le téléchargement."
      );
      return;
    }
    setDownloading(true);
    try {
      const { downloadElaborationGuideCompletPdf } = await import("../../../../../../../ims/phase2Pdf");
      await downloadElaborationGuideCompletPdf(bundle);
    } catch (e) {
      toast.error(e.message || "Téléchargement PDF impossible");
    } finally {
      setDownloading(false);
    }
  }, [bundle]);

  const handleLeave = () => {
    clearElaborationGuideDraft();
    navigate(ELABORATION_GUIDE_PHASE2_HOME);
  };

  const warningMessage =
    bundle && !bundle.ready && !loading
      ? `Certaines sections ne sont pas disponibles (${bundle.missing.join(", ")}).`
      : null;

  return (
    <ElaborationGuideShell
      activeStep="termine"
      title="Parcours terminé"
      subtitle="L'évaluation ex ante et la formalisation ex ante ont été enregistrées pour cette politique."
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() =>
              navigate(ELABORATION_GUIDE_ROUTES.formalisationForm, { state: { elaborationGuide: true } })
            }
          >
            Revoir la formalisation
          </button>
          <button type="button" className="cg-btn primary" onClick={handleLeave}>
            Retour à la phase 2
          </button>
        </>
      }
    >
      <div className="cg-termine-wrap">
        <div className="cg-termine-panel cg-verify-panel">
          <CheckCircle2 size={48} color="#16a34a" strokeWidth={2} />
          <h2>Parcours complété</h2>
          <p>
            Vous avez complété le parcours : évaluation ex ante et formalisation ex ante. Vous pouvez consulter vos
            enregistrements dans les listes correspondantes ou démarrer une nouvelle politique depuis la phase 2.
          </p>
        </div>

        <GuidePdfDownloadPanel
          icon={FileStack}
          loading={loading}
          downloading={downloading}
          canDownload={bundle?.ready}
          onDownload={() => void handleDownload()}
          messageBefore="Vous pouvez encore"
          downloadWord="télécharger"
          messageAfter="le document d'élaboration complet (PDF) regroupant l'évaluation et la formalisation ex ante."
          zoneTitle="Télécharger le document d'élaboration"
          zoneHint="Cliquez ici ou sur le lien « télécharger » ci-dessus"
          loadingText="Préparation du document…"
          warningMessage={warningMessage}
        />
      </div>
    </ElaborationGuideShell>
  );
}
