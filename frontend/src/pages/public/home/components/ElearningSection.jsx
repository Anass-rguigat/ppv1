import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import elearningImage from "../../../../assets/elearning.webp";
import { resolvePortalAssetUrl } from "../../../../ims/usePortalPageContent";
import styles from "./ElearningSection.module.css";

export default function ElearningSection({ content }) {
  const title = content?.title || "E-learning";
  const description = content?.description || "Développez vos compétences en politiques publiques";
  const buttonLabel = content?.button_label || "Découvrir plus";
  const buttonHref = content?.button_href || "/e-learning";
  const bgSrc = resolvePortalAssetUrl(content?.background_image) || elearningImage;

  return (
    <section className={styles.section} aria-labelledby="elearning-title">
      <div className={styles.inner}>
        <div className={styles.banner}>
          <div className={styles.content}>
            <div className={styles.iconBox} aria-hidden="true">
              <GraduationCap size={30} strokeWidth={1.7} />
            </div>

            <div className={styles.copy}>
              <h2 id="elearning-title" className={styles.title}>
                {title}
              </h2>
              <p className={styles.subtitle}>{description}</p>
              <Link to={buttonHref} className={styles.cta}>
                {buttonLabel}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className={styles.media}>
            <img
              src={bgSrc}
              alt=""
              className={styles.mediaImage}
              draggable={false}
              width={1200}
              height={478}
              loading="lazy"
              decoding="async"
            />
            <div className={styles.mediaFade} aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
