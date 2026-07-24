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

export default function CadrageGuidePartiesPrenantesPdfPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (d.partiesPrenantesVerified) {
      navigate(
        d.risquesVerified
          ? CADRAGE_GUIDE_ROUTES.termine
          : Array.isArray(d.risquesMatrice) && d.risquesMatrice.length > 0
            ? CADRAGE_GUIDE_ROUTES.risquesVerification
            : CADRAGE_GUIDE_ROUTES.risquesStep1,
        { replace: true }
      );
      return;
    }
    const sidRaw = d.existingPartiesPrenantesSubmissionId;
    const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
    if (!d.gouvernanceVerified || d.politiquePubliqueId == null || Number.isNaN(sidNum)) {
      navigate(CADRAGE_GUIDE_ROUTES.ppVerification, { replace: true });
      return;
    }

    let cancelled = false;
    setLoading(true);
    getPhase1Submission(BRIDGE_ACTIVITY.PARTIES_PRENANTES, sidNum)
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

  const finishPartiesPrenantes = () => {
    saveCadrageGuideDraft({ partiesPrenantesVerified: true });
    navigate(CADRAGE_GUIDE_ROUTES.risquesStep1);
  };

  const handleDownloadAndContinue = async () => {
    if (!detail) {
      toast.error("Fiche indisponible pour le téléchargement.");
      return;
    }
    setDownloading(true);
    try {
      const { downloadPhase1DetailPdf } = await import("../../../../../../ims/phase1Pdf");
      await downloadPhase1DetailPdf(BRIDGE_ACTIVITY.PARTIES_PRENANTES, detail);
      finishPartiesPrenantes();
    } catch (e) {
      toast.error(e.message || "Téléchargement PDF impossible");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <CadrageGuideShell
      activeStep="pp-pdf"
      title="Enregistrement confirmé"
      subtitle="La matrice des parties prenantes a été enregistrée. Vous pouvez télécharger le document PDF avant de poursuivre avec la matrice des risques."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.ppForm)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            disabled={loading || downloading}
            onClick={finishPartiesPrenantes}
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
        messageAfter="le document PDF de la matrice des parties prenantes avant de poursuivre avec la matrice des risques ?"
        zoneTitle="Télécharger la matrice des parties prenantes"
        zoneHint="Cliquez ici ou sur le lien « télécharger » ci-dessus"
        loadingText="Chargement de la fiche…"
      />
    </CadrageGuideShell>
  );
}

