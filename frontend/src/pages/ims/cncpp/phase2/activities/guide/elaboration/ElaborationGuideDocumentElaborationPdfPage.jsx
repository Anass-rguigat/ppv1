import React, { useCallback, useEffect, useState } from "react";
import { ArrowRight, Download, FileStack } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import GuidePdfDownloadPanel from "../../../../phase1/activities/guide/GuidePdfDownloadPanel";
import { loadElaborationGuideCompletPdfBundle } from "./elaborationGuideCompletPdfLoader";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";
import { loadElaborationGuideDraft, saveElaborationGuideDraft } from "./elaborationGuideDraft";

export default function ElaborationGuideDocumentElaborationPdfPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [bundle, setBundle] = useState(null);

  useEffect(() => {
    const d = loadElaborationGuideDraft();
    if (d.documentElaborationVerified) {
      navigate(ELABORATION_GUIDE_ROUTES.termine, { replace: true });
      return;
    }
    if (!d.formalisationVerified) {
      navigate(ELABORATION_GUIDE_ROUTES.formalisationForm, {
        replace: true,
        state: { elaborationGuide: true },
      });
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

  const finish = () => {
    saveElaborationGuideDraft({ documentElaborationVerified: true });
    navigate(ELABORATION_GUIDE_ROUTES.termine);
  };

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
      finish();
    } catch (e) {
      toast.error(e.message || "Téléchargement PDF impossible");
    } finally {
      setDownloading(false);
    }
  }, [bundle]);

  const warningMessage =
    bundle && !bundle.ready && !loading
      ? `Certaines sections ne sont pas encore disponibles (${bundle.missing.join(", ")}). Vous pouvez terminer sans télécharger.`
      : null;

  return (
    <ElaborationGuideShell
      activeStep="document-elaboration-pdf"
      title="Document d'élaboration complet"
      subtitle="Synthèse intégrée : note d'évaluation ex ante et formalisation ex ante."
      backLabel="Retour"
      onBack={() =>
        navigate(ELABORATION_GUIDE_ROUTES.formalisationForm, { state: { elaborationGuide: true } })
      }
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            disabled={loading || downloading}
            onClick={finish}
          >
            Continuer sans télécharger
            <ArrowRight size={16} />
          </button>
          <button
            type="button"
            className="cg-btn primary"
            disabled={loading || downloading || !bundle?.ready}
            onClick={() => void handleDownload()}
          >
            <Download size={16} />
            {downloading ? "Téléchargement…" : "Télécharger et continuer"}
          </button>
        </>
      }
    >
      <GuidePdfDownloadPanel
        icon={FileStack}
        loading={loading}
        downloading={downloading}
        canDownload={bundle?.ready}
        onDownload={() => void handleDownload()}
        messageBefore="Souhaitez-vous"
        downloadWord="télécharger"
        messageAfter="le document d'élaboration complet (évaluation et formalisation ex ante) avant de terminer ?"
        zoneTitle="Télécharger le document d'élaboration"
        zoneHint="Cliquez ici ou sur le lien « télécharger » ci-dessus"
        loadingText="Préparation du document…"
        warningMessage={warningMessage}
      />
    </ElaborationGuideShell>
  );
}
