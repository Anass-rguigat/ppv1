import {
  BarChart3,
  BookOpen,
  FileText,
  FolderOpen,
  Map,
  Sparkles,
} from "lucide-react";

export const OBS_POLICY_STEPS = [
  { id: 0, label: "Identification", desc: "Politique publique, domaine, ministère", Icon: FileText },
  { id: 1, label: "Profil & KPIs", desc: "En-tête et indicateurs nationaux", Icon: Sparkles },
  { id: 2, label: "Contexte", desc: "Textes et axes stratégiques", Icon: BookOpen },
  { id: 3, label: "Graphiques", desc: "Indicateurs nationaux (courbes)", Icon: BarChart3 },
  { id: 4, label: "Régions", desc: "KPIs et graphiques régionaux", Icon: Map },
  { id: 5, label: "Documents", desc: "Liens et PDF officiels", Icon: FolderOpen },
];
