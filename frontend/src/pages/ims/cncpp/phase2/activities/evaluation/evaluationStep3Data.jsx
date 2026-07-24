import React from "react";
import {
  Sun,
  CheckCircle2,
  Route,
  Compass,
  FileText,
} from "lucide-react";

export const WRITING_PRINCIPLES = [
  {
    id: "brievete",
    title: "Brièveté",
    icon: Sun,
    watermark: null,
    bullets: [
      <>
        Utiliser des <strong>phrases courtes</strong> (1-2 lignes) et des{" "}
        <strong>paragraphes courts</strong> pour présenter les informations
      </>,
      <>
        Communiquer les idées complexes de manière <strong>simple</strong> pour favoriser
        l&apos;engagement du lecteur
      </>,
    ],
  },
  {
    id: "clarte",
    title: "Clarté",
    icon: CheckCircle2,
    watermark: null,
    bullets: [
      <>
        Utiliser un <strong>langage factuel et objectif</strong> (et non subjectif)
      </>,
      <>
        Minimiser le <strong>vocabulaire technique</strong> et les acronymes
      </>,
      <>
        Utiliser des <strong>représentations visuelles/schématisation</strong> pour simplifier les
        informations dans la mesure du possible (tableaux, graphiques, etc.)
      </>,
    ],
  },
  {
    id: "navigabilite",
    title: "Navigabilité",
    icon: Route,
    watermark: null,
    bullets: [
      <>
        Structurer la note autour de <strong>sections bien numérotées</strong>
      </>,
      <>
        <strong>Numéroter les paragraphes</strong>
      </>,
      <>
        Les points / informations essentiels <strong>en début de sections, parties et phrases</strong> avant de finir les illustrations
      </>
    ],
  },
  {
    id: "guidelines",
    title: "Guidelines de rédaction par section du guide",
    icon: Compass,
    watermark: FileText,
    bullets: [
      <>
        <strong>Clarification de l&apos;objectif de chaque section</strong> de la note, le type de
        contenu attendu, le niveau de détail et la longueur par section
      </>,
      <>
        <strong>Style de rédaction :</strong> tableaux, graphiques,
      </>,
      <>
        <strong>Exemples illustratifs</strong> de certaines politiques
      </>,
      <>
        <strong>Autres points d&apos;attentions</strong>
      </>,
    ],
    footer: {
      lines: [
        "Détaillé dans le modèle Word fourni",
        "« modèle de note de politique publique »",
      ],
    },
  },
];
