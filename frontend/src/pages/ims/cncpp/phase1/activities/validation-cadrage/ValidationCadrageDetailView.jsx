import ValidationCadrageVerificationSummary from "./ValidationCadrageVerificationSummary";

/** Fiche détail VCD — même design que interdépendances (verify + repliables). */
export default function ValidationCadrageDetailView({ payload }) {
  return (
    <ValidationCadrageVerificationSummary
      payload={payload}
      politiqueShowHeader={false}
      showProgress
      collapseIdPrefix="vcd"
    />
  );
}
