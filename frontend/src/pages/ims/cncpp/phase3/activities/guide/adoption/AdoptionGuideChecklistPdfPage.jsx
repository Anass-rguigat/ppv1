import React, { useCallback, useEffect, useState } from "react";
import { ArrowRight, ClipboardCheck, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getPhase3ChecklistAdoption } from "../../../../../../../ims/phase3Api";
import GuidePdfDownloadPanel from "../../../../phase1/activities/guide/GuidePdfDownloadPanel";
import AdoptionGuideShell from "./AdoptionGuideShell";
import { ADOPTION_GUIDE_ROUTES } from "./adoptionGuideConstants";
import { loadAdoptionGuideDraft, saveAdoptionGuideDraft } from "./adoptionGuideDraft";

export default function AdoptionGuideChecklistPdfPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    const d = loadAdoptionGuideDraft();
    if (d.checklistPdfVerified && d.checklistVerified) {
      navigate(ADOPTION_GUIDE_ROUTES.termine, { replace: true });
      return;
    }
    if (!d.checklistVerified) {
      navigate(ADOPTION_GUIDE_ROUTES.checklistForm, { replace: true, state: { adoptionGuide: true } });
      return;
    }

    const sid = d.existingChecklistAdoptionSubmissionId;
    const sidNum = sid == null || sid === "" ? NaN : Number(sid);
    if (Number.isNaN(sidNum)) {
      navigate(ADOPTION_GUIDE_ROUTES.checklistForm, { replace: true, state: { adoptionGuide: true } });
      return;
    }

    let cancelled = false;
    setLoading(true);
    getPhase3ChecklistAdoption(sidNum)
      .then((row) => {
        if (!cancelled) setDetail(row);
      })
      .catch(() => {
        if (!cancelled) toast.error("Impossible de préparer le rapport de la checklist.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const finish = () => {
    saveAdoptionGuideDraft({ checklistPdfVerified: true });
    navigate(ADOPTION_GUIDE_ROUTES.termine);
  };

  const handleDownload = useCallback(async () => {
    if (!detail) {
      toast.error("Rapport indisponible pour le téléchargement.");
      return;
    }
    setDownloading(true);
    try {
      const { downloadPhase3ChecklistAdoptionPdf } = await import("../../../../../../../ims/phase3Pdf");
      await downloadPhase3ChecklistAdoptionPdf(detail);
      finish();
    } catch (e) {
      toast.error(e.message || "Téléchargement PDF impossible");
    } finally {
      setDownloading(false);
    }
  }, [detail]);

  return (
    <AdoptionGuideShell
      activeStep="checklist-pdf"
      title="Rapport de la checklist d'adoption"
      subtitle="Téléchargez le PDF récapitulatif ou poursuivez sans téléchargement pour terminer le parcours."
      backLabel="Retour"
      onBack={() =>
        navigate(ADOPTION_GUIDE_ROUTES.checklistForm, { state: { adoptionGuide: true } })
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
            disabled={loading || downloading || !detail}
            onClick={() => void handleDownload()}
          >
            <Download size={16} />
            {downloading ? "Téléchargement…" : "Télécharger et continuer"}
          </button>
        </>
      }
    >
      <GuidePdfDownloadPanel
        icon={ClipboardCheck}
        loading={loading}
        downloading={downloading}
        canDownload={Boolean(detail)}
        onDownload={() => void handleDownload()}
        messageBefore="Souhaitez-vous"
        downloadWord="télécharger"
        messageAfter="le rapport PDF de la checklist d'adoption avant de terminer le parcours guidé ?"
        zoneTitle="Télécharger le rapport checklist"
        zoneHint="Cliquez ici ou sur le lien « télécharger » ci-dessus"
        loadingText="Préparation du rapport…"
        warningMessage={
          !loading && !detail
            ? "Le rapport n'est pas disponible pour le moment. Vous pouvez terminer sans télécharger."
            : null
        }
      />
    </AdoptionGuideShell>
  );
}
