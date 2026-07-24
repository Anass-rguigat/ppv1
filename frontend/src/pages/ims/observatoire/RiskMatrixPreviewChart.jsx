import { useEffect, useState } from "react";
import { Matrix3D } from "../../public/outils/matrice-risques/MatriceRisques";

export default function RiskMatrixPreviewChart({ data }) {
  const risks = data?.risks || [];
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    if (!risks.some((r) => r.id === selectedId)) {
      setSelectedId(risks[0]?.id || null);
    }
  }, [risks, selectedId]);

  if (!risks.length) return null;

  return (
    <div className="obs-risk-preview-matrix">
      <Matrix3D risks={risks} selectedId={selectedId} onSelect={setSelectedId} />
    </div>
  );
}
