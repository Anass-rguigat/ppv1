import { useCallback, useRef, useState } from "react";
import {
  emptyMatrixPayloadForActivity,
  resolveStandaloneMatrixFromPolitiqueContext,
  stablePhase1MatrixPayloadSignature,
} from "./validationProblematiquesBridge";

/**
 * Liaison PolitiquePubliqueBlock ↔ matrice Step3 (risques, interdépendances, parties prenantes).
 * Réinitialise le formulaire à vide sur « Autre » / changement, charge les données de la politique sélectionnée.
 */
export function usePhase1MatrixPolitiqueBinding(activityApiKey, { fromValidation = false } = {}) {
  const [matrice, setMatrice] = useState(null);
  const [matriceKey, setMatriceKey] = useState(0);
  const existingSubmissionIdRef = useRef(null);
  const saveBaselineSigRef = useRef(null);
  const politiqueRef = useRef(null);

  const listKey =
    activityApiKey === "interdependances"
      ? "entries"
      : activityApiKey === "parties-prenantes"
        ? "parties"
        : "risques";

  const resetToEmpty = useCallback(() => {
    existingSubmissionIdRef.current = null;
    saveBaselineSigRef.current = null;
    setMatrice(emptyMatrixPayloadForActivity(activityApiKey));
    setMatriceKey((k) => k + 1);
  }, [activityApiKey]);

  const applyContext = useCallback(
    (data) => {
      if (fromValidation) return;
      if (data == null) {
        resetToEmpty();
        return;
      }
      const { matrice: nextMatrice, existingSubmissionId } =
        resolveStandaloneMatrixFromPolitiqueContext(activityApiKey, data);
      existingSubmissionIdRef.current = existingSubmissionId;
      setMatrice(nextMatrice);
      setMatriceKey((k) => k + 1);
      requestAnimationFrame(() => {
        const pidNow = politiqueRef.current?.getPolitiquePubliqueId?.();
        const rows = nextMatrice?.[listKey] ?? [];
        saveBaselineSigRef.current = stablePhase1MatrixPayloadSignature(
          activityApiKey,
          { [listKey]: rows },
          pidNow
        );
      });
    },
    [activityApiKey, fromValidation, listKey, resetToEmpty]
  );

  const onPolitiqueIdChange = useCallback(
    (id) => {
      if (fromValidation) return;
      if (id == null) resetToEmpty();
    },
    [fromValidation, resetToEmpty]
  );

  return {
    matrice,
    matriceKey,
    politiqueRef,
    existingSubmissionIdRef,
    saveBaselineSigRef,
    onPolitiqueIdChange,
    onPolitiqueContext: applyContext,
    resetToEmpty,
  };
}
