import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, FileStack } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import CadrageGuideShell from "./CadrageGuideShell";
import GuidePdfDownloadPanel from "./GuidePdfDownloadPanel";
import { loadCadrageGuideCompletPdfBundle } from "./cadrageGuideCompletPdfLoader";
import { CADRAGE_GUIDE_PHASE1_HOME, CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { clearCadrageGuideDraft, loadCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideTerminePage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [bundle, setBundle] = useState(null);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.champVerified) {
      navigate(CADRAGE_GUIDE_ROUTES.champApplicationVerification, { replace: true });
      return;
    }
    if (!d.interdependancesVerified) {
      const sidRaw = d.existingInterdependancesSubmissionId;
      const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
      navigate(
        !Number.isNaN(sidNum) ? CADRAGE_GUIDE_ROUTES.interdepPdf : CADRAGE_GUIDE_ROUTES.interdepVerification,
        { replace: true }
      );
      return;
    }
    if (!d.gouvernanceVerified) {
      navigate(
        d.gouvernanceNote ? CADRAGE_GUIDE_ROUTES.gouvernanceVerification : CADRAGE_GUIDE_ROUTES.validationFinaleStep1,
        { replace: true }
      );
      return;
    }
    if (!d.partiesPrenantesVerified) {
      const sidRaw = d.existingPartiesPrenantesSubmissionId;
      const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
      navigate(
        !Number.isNaN(sidNum)
          ? CADRAGE_GUIDE_ROUTES.ppPdf
          : Array.isArray(d.partiesPrenantesParties) && d.partiesPrenantesParties.length > 0
            ? CADRAGE_GUIDE_ROUTES.ppVerification
            : CADRAGE_GUIDE_ROUTES.ppStep1,
        { replace: true }
      );
      return;
    }
    if (!d.risquesVerified) {
      const sidRaw = d.existingRisquesSubmissionId;
      const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
      navigate(
        !Number.isNaN(sidNum)
          ? CADRAGE_GUIDE_ROUTES.risquesPdf
          : Array.isArray(d.risquesMatrice) && d.risquesMatrice.length > 0
            ? CADRAGE_GUIDE_ROUTES.risquesVerification
            : CADRAGE_GUIDE_ROUTES.risquesStep1,
        { replace: true }
      );
      return;
    }
    if (!d.documentCadrageVerified) {
      navigate(CADRAGE_GUIDE_ROUTES.documentCadragePdf, { replace: true });
      return;
    }

    let cancelled = false;
    setLoading(true);
    loadCadrageGuideCompletPdfBundle(d)
      .then((b) => {
        if (!cancelled) setBundle(b);
      })
      .catch(() => {
        if (!cancelled) toast.error("Impossible de préparer le document de cadrage.");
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
      const { downloadCadrageGuideCompletPdf } = await import("../../../../../../ims/phase1Pdf");
      await downloadCadrageGuideCompletPdf(bundle);
    } catch (e) {
      toast.error(e.message || "Téléchargement PDF impossible");
    } finally {
      setDownloading(false);
    }
  }, [bundle]);

  const handleLeave = () => {
    clearCadrageGuideDraft();
    navigate(CADRAGE_GUIDE_PHASE1_HOME);
  };

  const warningMessage =
    bundle && !bundle.ready && !loading
      ? `Certaines sections ne sont pas disponibles (${bundle.missing.join(", ")}).`
      : null;

  return (
    <CadrageGuideShell
      activeStep="termine"
      title="Parcours terminé"
      subtitle="Toutes les étapes du parcours ont été enregistrées avec succès."
      footer={
        <button type="button" className="cg-btn primary" onClick={handleLeave}>
          Retour à la phase 1
        </button>
      }
    >
      <div className="cg-termine-wrap">
        <div className="cg-verify-panel cg-termine-panel">
          <CheckCircle2 size={56} color="#16a34a" strokeWidth={2} style={{ marginBottom: 16 }} />
          <h2>Félicitations, le cadrage est terminé</h2>
          <p>
            Vous avez complété le parcours : politique publique, problématiques et objectifs, champ
            d&apos;application, interdépendances, mise en œuvre et gouvernance, parties prenantes et risques.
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
          messageAfter="le document de cadrage complet (PDF) regroupant l'ensemble des sections."
          zoneTitle="Télécharger le document de cadrage"
          zoneHint="Cliquez ici ou sur le lien « télécharger » ci-dessus"
          loadingText="Préparation du document…"
          warningMessage={warningMessage}
        />
      </div>
    </CadrageGuideShell>
  );
}
