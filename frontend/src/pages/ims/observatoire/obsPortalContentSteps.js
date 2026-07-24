import {
  AlertTriangle,
  BookOpen,
  GitBranch,
  GraduationCap,
  Image,
  LayoutGrid,
  Map,
  Navigation,
  Newspaper,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";

export const PORTAL_CONTENT_SECTIONS = {
  navbar: [
    { id: 0, label: "Logo et titre", desc: "Identité visuelle de la barre de navigation", Icon: Navigation },
  ],
  home: [
    { id: 0, label: "Hero", desc: "Bannière d'accueil et boutons d'action", Icon: Sparkles },
    { id: 1, label: "Domaines", desc: "Bloc de présentation des domaines", Icon: LayoutGrid },
    { id: 2, label: "Vision", desc: "Message stratégique institutionnel", Icon: BookOpen },
    { id: 3, label: "Fonctionnement", desc: "Étapes « comment ça fonctionne »", Icon: Wrench },
    { id: 4, label: "Outils", desc: "Cartes des outils stratégiques", Icon: GitBranch },
    { id: 5, label: "E-learning", desc: "Bloc formation en ligne", Icon: GraduationCap },
    { id: 6, label: "Actualités", desc: "Titre de la section actualités", Icon: Newspaper },
  ],
  domaines: [
    { id: 0, label: "En-tête", desc: "Titre et introduction de la page domaines", Icon: LayoutGrid },
  ],
  ministeres: [
    { id: 0, label: "En-tête", desc: "Titre et introduction de la page ministères", Icon: LayoutGrid },
  ],
  cartographie: [
    { id: 0, label: "Hero", desc: "Introduction de l'outil cartographie", Icon: Sparkles },
    { id: 1, label: "Carte", desc: "Titre et description de la carte", Icon: Map },
    { id: 2, label: "Guide", desc: "Étapes du guide d'utilisation", Icon: BookOpen },
  ],
  interdependances: [
    { id: 0, label: "Hero", desc: "Introduction de l'outil", Icon: Sparkles },
    { id: 1, label: "Matrice", desc: "Titre et description de la matrice", Icon: GitBranch },
  ],
  "parties-prenantes": [
    { id: 0, label: "Hero", desc: "Introduction de l'outil", Icon: Sparkles },
    { id: 1, label: "Cartographie", desc: "Titre du graphique radial", Icon: Users },
    { id: 2, label: "Niveaux", desc: "Légende des niveaux d'intervention", Icon: LayoutGrid },
    { id: 3, label: "Interprétation", desc: "Guide de lecture de la visualisation", Icon: BookOpen },
  ],
  risques: [
    { id: 0, label: "Hero", desc: "Introduction de la matrice des risques", Icon: AlertTriangle },
  ],
};

export const PORTAL_PREVIEW_URLS = {
  navbar: "/",
  home: "/",
  domaines: "/politiques/domaines",
  ministeres: "/politiques/ministeres",
  cartographie: "/outils/cartographie",
  interdependances: "/outils/interdependances",
  "parties-prenantes": "/outils/matrice",
  risques: "/outils/risques",
};
