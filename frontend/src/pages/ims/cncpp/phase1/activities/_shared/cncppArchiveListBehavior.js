import { useEffect } from "react";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canViewCncppArchive } from "../../../../../../ims/access";

/** Réinitialise le mode archive si le rôle ne peut pas voir la corbeille. */
export function useCncppArchiveGuard(listMode, setListMode) {
  const { user } = useAuth();
  const showArchiveTab = canViewCncppArchive(user);

  useEffect(() => {
    if (!showArchiveTab && listMode === "archive") {
      setListMode("active");
    }
  }, [showArchiveTab, listMode, setListMode]);

  return { user, showArchiveTab };
}

/** Après suppression logique : créateur reste sur actif ; validateur/admin vont aux archives. */
export async function notifyAfterCncppDelete({ showArchiveTab, setListMode, fetchList }) {
  if (showArchiveTab) {
    setListMode("archive");
    await fetchList(true);
    toast.success("Élément archivé — consultez l’onglet Archives pour le restaurer.");
  } else {
    await fetchList(false);
    toast.success(
      "Élément archivé. Un validateur pourra le restaurer depuis les archives."
    );
  }
}
