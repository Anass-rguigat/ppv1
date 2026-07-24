import React, { useCallback, useEffect, useState } from "react";
import { ArrowRight, Download, FileStack } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import CadrageGuideShell from "./CadrageGuideShell";
import GuidePdfDownloadPanel from "./GuidePdfDownloadPanel";
import { loadCadrageGuideCompletPdfBundle } from "./cadrageGuideCompletPdfLoader";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideDocumentCadragePdfPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [bundle, setBundle] = useState(null);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (d.documentCadrageVerified) {
      navigate(CADRAGE_GUIDE_ROUTES.termine, { replace: true });
      return;
    }
    if (!d.risquesVerified) {
      navigate(CADRAGE_GUIDE_ROUTES.risquesPdf, { replace: true });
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

  const finish = () => {
    saveCadrageGuideDraft({ documentCadrageVerified: true });
    navigate(CADRAGE_GUIDE_ROUTES.termine);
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
      const { downloadCadrageGuideCompletPdf } = await import("../../../../../../ims/phase1Pdf");
      await downloadCadrageGuideCompletPdf(bundle);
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
    <CadrageGuideShell
      activeStep="document-cadrage-pdf"
      title="Document de cadrage complet"
      subtitle="Synthèse intégrée : politique publique, problématiques, champ d'application, interdépendances, gouvernance, parties prenantes et risques."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.risquesPdf)}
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
        messageAfter="le document de cadrage complet (politique, problématiques, champ, interdépendances, gouvernance, parties prenantes et risques) avant de terminer ?"
        zoneTitle="Télécharger le document de cadrage"
        zoneHint="Cliquez ici ou sur le lien « télécharger » ci-dessus"
        loadingText="Préparation du document…"
        warningMessage={warningMessage}
      />
    </CadrageGuideShell>
  );
}
