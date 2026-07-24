import { useCallback, useRef, useState } from "react";
import ObsDeleteModal from "./ObsDeleteModal";

const INITIAL = {
  open: false,
  mode: "confirm",
  title: "",
  message: "",
  policyList: [],
  confirmLabel: "Supprimer définitivement",
  busy: false,
};

export function useObsDeleteModal() {
  const [dialog, setDialog] = useState(INITIAL);
  const pendingRef = useRef(null);

  const close = useCallback(() => {
    pendingRef.current = null;
    setDialog(INITIAL);
  }, []);

  const cancel = useCallback(() => {
    pendingRef.current?.onCancel?.();
    close();
  }, [close]);

  const confirm = useCallback(async () => {
    await pendingRef.current?.onConfirm?.();
  }, []);

  const runDelete = useCallback(
    async ({
      usage,
      usageTotal,
      blockedMessage,
      blockedTitle = "Suppression impossible",
      confirmTitle = "Confirmer la suppression",
      confirmLabel = "Supprimer définitivement",
      confirmLabelText,
      deleteRequest,
      onSuccess,
    }) => {
      if (usageTotal > 0) {
        setDialog({
          open: true,
          mode: "blocked",
          title: blockedTitle,
          message: blockedMessage(usage),
          policyList: usage?.policy_list || [],
          confirmLabel,
          busy: false,
        });
        pendingRef.current = { onCancel: () => {} };
        return false;
      }

      const label = confirmLabelText || confirmLabel;

      return new Promise((resolve) => {
        pendingRef.current = {
          onCancel: () => resolve(false),
          onConfirm: async () => {
            setDialog((d) => ({ ...d, busy: true }));
            try {
              await deleteRequest();
              close();
              onSuccess?.();
              resolve(true);
            } catch (err) {
              setDialog((d) => ({ ...d, busy: false }));
              resolve(false);
              throw err;
            }
          },
        };

        setDialog({
          open: true,
          mode: "confirm",
          title: confirmTitle,
          message: `Vous allez supprimer définitivement ${label}.`,
          policyList: [],
          confirmLabel,
          busy: false,
        });
      });
    },
    [close],
  );

  const DeleteModal = (
    <ObsDeleteModal
      open={dialog.open}
      mode={dialog.mode}
      title={dialog.title}
      message={dialog.message}
      policyList={dialog.policyList}
      confirmLabel={dialog.confirmLabel}
      busy={dialog.busy}
      onConfirm={confirm}
      onCancel={cancel}
    />
  );

  return { runDelete, DeleteModal };
}
