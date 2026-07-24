import React, { useEffect, useState } from "react";
import { ArrowRight, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getPhase1Submission } from "../../../../../../ims/phase1Api";
import { BRIDGE_ACTIVITY } from "../validationProblematiquesBridge";
import CadrageGuideShell from "./CadrageGuideShell";
import GuidePdfDownloadPanel from "./GuidePdfDownloadPanel";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideRisquesPdfPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (d.documentCadrageVerified) {
      navigate(CADRAGE_GUIDE_ROUTES.termine, { replace: true });
      return;
    }
    if (d.risquesVerified) {
      navigate(CADRAGE_GUIDE_ROUTES.documentCadragePdf, { replace: true });
      return;
    }
    const sidRaw = d.existingRisquesSubmissionId;
    const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
    if (!d.partiesPrenantesVerified || d.politiquePubliqueId == null || Number.isNaN(sidNum)) {
      navigate(CADRAGE_GUIDE_ROUTES.risquesVerification, { replace: true });
      return;
    }

    let cancelled = false;
    setLoading(true);
    getPhase1Submission(BRIDGE_ACTIVITY.RISQUES, sidNum)
      .then((row) => {
        if (!cancelled) setDetail(row);
      })
      .catch(() => {
        if (!cancelled) toast.error("Impossible de charger la fiche enregistrée.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const finishRisques = () => {
    saveCadrageGuideDraft({ risquesVerified: true });
    navigate(CADRAGE_GUIDE_ROUTES.documentCadragePdf);
  };

  const handleDownloadAndContinue = async () => {
    if (!detail) {
      toast.error("Fiche indisponible pour le téléchargement.");
      return;
    }
    setDownloading(true);
    try {
      const { downloadPhase1DetailPdf } = await import("../../../../../../ims/phase1Pdf");
      await downloadPhase1DetailPdf(BRIDGE_ACTIVITY.RISQUES, detail);
      finishRisques();
    } catch (e) {
      toast.error(e.message || "Téléchargement PDF impossible");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <CadrageGuideShell
      activeStep="risques-pdf"
      title="Enregistrement confirmé"
      subtitle="La matrice des risques a été enregistrée. Téléchargez le PDF des risques, puis poursuivez vers le document de cadrage complet."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.risquesForm)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            disabled={loading || downloading}
            onClick={finishRisques}
          >
            Continuer sans télécharger
            <ArrowRight size={16} />
          </button>
          <button
            type="button"
            className="cg-btn primary"
            disabled={loading || downloading || !detail}
            onClick={() => void handleDownloadAndContinue()}
          >
            <Download size={16} />
            {downloading ? "Téléchargement…" : "Télécharger le PDF et continuer"}
          </button>
        </>
      }
    >
      <GuidePdfDownloadPanel
        loading={loading}
        downloading={downloading}
        canDownload={!!detail}
        onDownload={() => void handleDownloadAndContinue()}
        messageBefore="Souhaitez-vous"
        downloadWord="télécharger"
        messageAfter="le document PDF de la matrice des risques avant de passer au document de cadrage complet ?"
        zoneTitle="Télécharger la matrice des risques"
        zoneHint="Cliquez ici ou sur le lien « télécharger » ci-dessus"
        loadingText="Chargement de la fiche…"
      />
    </CadrageGuideShell>
  );
}
