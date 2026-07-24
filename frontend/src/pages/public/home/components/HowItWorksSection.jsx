import { Fragment } from "react";
import { resolveMaterialIconId } from "../../../../ims/observatoire/materialIconCatalog";
import styles from "./HowItWorksSection.module.css";

const DEFAULT_STEPS = [
  {
    id: "explorer",
    number: "1",
    title: "Explorer",
    description:
      "Accédez à l'ensemble des politiques publiques par ministère, domaine et thématique.",
    icon_key: "travel_explore",
  },
  {
    id: "analyser",
    number: "2",
    title: "Analyser",
    description:
      "Utilisez nos outils avancés pour comprendre les impacts, les liens et les risques.",
    icon_key: "analytics",
  },
  {
    id: "decider",
    number: "3",
    title: "Décider",
    description:
      "Prenez des décisions éclairées et pilotez des politiques plus efficaces et durables.",
    icon_key: "task_alt",
  },
];

const LEGACY_ICON_KEYS = {
  explorer: "travel_explore",
  analyser: "analytics",
  decider: "task_alt",
};

function resolveStepIconKey(step, index) {
  const raw = step?.icon_key || step?.icon;
  return resolveMaterialIconId(raw || LEGACY_ICON_KEYS[step?.icon] || DEFAULT_STEPS[index]?.icon_key, "insights");
}

function StepConnector() {
  return (
    <div className={styles.connector} aria-hidden="true">
      <span className={styles.connectorLine} />
      <span className={styles.connectorArrow} />
    </div>
  );
}

export default function HowItWorksSection({ content }) {
  const subtitle = content?.subtitle || "Comment ça fonctionne ?";
  const title = content?.title || "3 étapes pour des politiques publiques plus impactantes";
  const steps = (content?.cards?.length ? content.cards : DEFAULT_STEPS).slice(0, 3).map((step, index) => ({
    ...DEFAULT_STEPS[index],
    ...step,
    icon_key: resolveStepIconKey(step, index),
  }));

  return (
    <section className={styles.section} aria-labelledby="how-it-works-title">
      <div className={styles.inner}>
        <p className={styles.subtitle}>{subtitle}</p>
        <h2 id="how-it-works-title" className={styles.title}>
          {title}
        </h2>

        <div className={styles.stepsRow}>
          {steps.map((step, index) => (
            <Fragment key={step.id || index}>
              <article className={styles.stepCard}>
                <span className={styles.stepBadge}>{step.number || String(index + 1)}</span>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <div className={styles.stepArt}>
                  <span className={`material-symbols-outlined ${styles.stepIcon}`} aria-hidden="true">
                    {step.icon_key}
                  </span>
                </div>
                <p className={styles.stepDesc}>{step.description}</p>
              </article>
              {index < steps.length - 1 && <StepConnector />}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}
