import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * Mode édition sur fiche CNCPP (?edit=1). Réservé admin / créateur.
 */
export function useCncppDetailEditing(canEdit) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [editing, setEditing] = useState(false);

  const clearEditQuery = useCallback(() => {
    if (!searchParams.has("edit")) return;
    const next = new URLSearchParams(searchParams);
    next.delete("edit");
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (searchParams.get("edit") !== "1") return;
    if (canEdit) {
      setEditing(true);
    } else {
      clearEditQuery();
    }
  }, [searchParams, canEdit, clearEditQuery]);

  const stopEditing = useCallback(() => {
    setEditing(false);
    clearEditQuery();
  }, [clearEditQuery]);

  const startEditing = useCallback(() => {
    if (canEdit) setEditing(true);
  }, [canEdit]);

  return {
    isEditing: editing && canEdit,
    setEditing,
    startEditing,
    stopEditing,
    clearEditQuery,
  };
}
