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

export default function CadrageGuideInterdependancesPdfPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (d.interdependancesVerified) {
      navigate(
        d.partiesPrenantesVerified
          ? CADRAGE_GUIDE_ROUTES.termine
          : d.gouvernanceVerified
            ? Array.isArray(d.partiesPrenantesParties) && d.partiesPrenantesParties.length > 0
              ? CADRAGE_GUIDE_ROUTES.ppVerification
              : CADRAGE_GUIDE_ROUTES.ppStep1
            : d.gouvernanceNote
              ? CADRAGE_GUIDE_ROUTES.gouvernanceVerification
              : CADRAGE_GUIDE_ROUTES.validationFinaleStep1,
        { replace: true }
      );
      return;
    }
    const sidRaw = d.existingInterdependancesSubmissionId;
    const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
    if (!d.champVerified || d.politiquePubliqueId == null || Number.isNaN(sidNum)) {
      navigate(CADRAGE_GUIDE_ROUTES.interdepVerification, { replace: true });
      return;
    }

    let cancelled = false;
    setLoading(true);
    getPhase1Submission(BRIDGE_ACTIVITY.INTERDEPENDANCES, sidNum)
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

  const finishInterdep = () => {
    saveCadrageGuideDraft({ interdependancesVerified: true });
    navigate(CADRAGE_GUIDE_ROUTES.validationFinaleStep1);
  };

  const handleDownloadAndContinue = async () => {
    if (!detail) {
      toast.error("Fiche indisponible pour le téléchargement.");
      return;
    }
    setDownloading(true);
    try {
      const { downloadPhase1DetailPdf } = await import("../../../../../../ims/phase1Pdf");
      await downloadPhase1DetailPdf(BRIDGE_ACTIVITY.INTERDEPENDANCES, detail);
      finishInterdep();
    } catch (e) {
      toast.error(e.message || "Téléchargement PDF impossible");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <CadrageGuideShell
      activeStep="interdep-pdf"
      title="Enregistrement confirmé"
      subtitle="La matrice d'interdépendances a été enregistrée. Vous pouvez télécharger le document PDF avant de poursuivre la validation du cadrage."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.interdepForm)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            disabled={loading || downloading}
            onClick={finishInterdep}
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
        messageAfter="le document PDF de la matrice d'interdépendances avant de poursuivre le parcours guidé ?"
        zoneTitle="Télécharger la matrice d'interdépendances"
        zoneHint="Cliquez ici ou sur le lien « télécharger » ci-dessus"
        loadingText="Chargement de la fiche…"
      />
    </CadrageGuideShell>
  );
}

