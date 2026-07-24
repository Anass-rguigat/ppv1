import { toast } from "sonner";
import { getUserFacingErrorMessage, logErrorForDevelopers } from "./userFacingErrors";

export function imsSuccess(message) {
  toast.success(message);
}

/**
 * Affiche uniquement un message compréhensible pour les utilisateurs métier.
 * @param {unknown} error
 * @param {string} [fallbackMessage] — Message contextuel (ex. « Impossible d’enregistrer la fiche »)
 */
export function imsError(error, fallbackMessage = "") {
  logErrorForDevelopers(error, "toast");
  const text = getUserFacingErrorMessage(
    error,
    fallbackMessage?.trim() ? fallbackMessage : undefined
  );
  toast.error(text);
}

export function imsInfo(message) {
  toast.message(message);
}

export function imsPromise(promise, messages = {}) {
  const loading = messages.loading ?? "En cours…";
  const success = messages.success ?? "Terminé";
  const errFallback = messages.error ?? "";

  return toast.promise(promise, {
    loading,
    success,
    error: (err) => {
      logErrorForDevelopers(err, "promise");
      return getUserFacingErrorMessage(
        err,
        errFallback.trim() ? errFallback : undefined
      );
    },
  });
}
