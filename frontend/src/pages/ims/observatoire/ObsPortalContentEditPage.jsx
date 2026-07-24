import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ExternalLink, Save } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch, obsAdminUploadPortalAsset } from "../../../ims/obsApi";
import { invalidatePortalPageContentCache, notifyPortalContentUpdated, resolvePortalAssetUrl } from "../../../ims/usePortalPageContent";
import PortalLinkSelect from "../../../ims/PortalLinkSelect";
import { IMS_CADRAGE_DETAIL_STYLES } from "../administration/_shared/imsCadrageDetailStyles";
import ObsPolicyPanelIntro from "./ObsPolicyPanelIntro";
import ObsIconPicker from "./ObsIconPicker";
import { PORTAL_CONTENT_SECTIONS, PORTAL_PREVIEW_URLS } from "./obsPortalContentSteps";
import { portalSectionProgress } from "./obsPortalContentProgress";
import "./obsPolicyEditPage.css";
import "./obsPortalContentEditPage.css";
import defaultHeroImage from "../../../assets/hero.webp";
import defaultElearningImage from "../../../assets/elearning.webp";

const HOW_IT_WORKS_ICON_DEFAULTS = ["travel_explore", "analytics", "task_alt"];

const PAGE_META = {
  navbar: { label: "Barre de navigation", back: "/ims/dashboard", backLabel: "Tableau de bord" },
  home: { label: "Page d'accueil", back: "/ims/dashboard", backLabel: "Tableau de bord" },
  domaines: { label: "Page domaines", back: "/ims/observatoire/domaines", backLabel: "Domaines" },
  ministeres: { label: "Page ministères", back: "/ims/observatoire/ministeres", backLabel: "Ministères" },
  cartographie: {
    label: "Outil cartographie",
    back: "/ims/observatoire/cartographie/domaines",
    backLabel: "Cartographie",
  },
  interdependances: {
    label: "Outil interdépendances",
    back: "/ims/cncpp/phase1/interdependances/list",
    backLabel: "Interdépendances (cadrage)",
  },
  "parties-prenantes": {
    label: "Outil parties prenantes",
    back: "/ims/cncpp/phase1/parties-prenantes/list",
    backLabel: "Parties prenantes (cadrage)",
  },
  risques: {
    label: "Outil matrice risques",
    back: "/ims/cncpp/phase1/risques/list",
    backLabel: "Risques (cadrage)",
  },
};

function Field({ label, children, hint, full = false }) {
  return (
    <div className={`ind-field${full ? " ind-field-full" : ""}`}>
      <label>{label}</label>
      {children}
      {hint ? <p className="ind-field-help">{hint}</p> : null}
    </div>
  );
}

function TextInput({ value, onChange, placeholder, multiline = false, rows = 3 }) {
  if (multiline) {
    return (
      <textarea
        rows={rows}
        value={value || ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  return (
    <input
      value={value || ""}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function NestedCard({ index, label, children }) {
  return (
    <div className="obs-policy-edit__strategy-card">
      <div className="obs-policy-edit__strategy-head">
        <span className="obs-policy-edit__strategy-index">{label || `Élément ${index + 1}`}</span>
      </div>
      <div className="ind-form-grid">{children}</div>
    </div>
  );
}

function ButtonLinkRow({ index, label, href, onLabelChange, onHrefChange, idPrefix }) {
  return (
    <div className="ppc-button-row">
      <div className="ppc-button-row__title">Bouton {index}</div>
      <div className="ppc-button-row__fields">
        <Field label="Libellé">
          <TextInput value={label} onChange={onLabelChange} />
        </Field>
        <PortalLinkSelect
          id={`${idPrefix}-link`}
          label="Page de destination"
          value={href}
          onChange={onHrefChange}
          fullWidth={false}
          compact
        />
      </div>
    </div>
  );
}

function ImageUploadField({
  pageKey,
  assetKey,
  label,
  path,
  fileName,
  onContentReplace,
  defaultPreviewSrc,
  defaultPreviewLabel,
}) {
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState("");

  useEffect(() => {
    return () => {
      if (localPreview?.startsWith("blob:")) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  const hasUploaded = Boolean(path);
  const hasDefault = Boolean(defaultPreviewSrc) && !hasUploaded;
  const previewUrl =
    localPreview || (path ? resolvePortalAssetUrl(path) : hasDefault ? defaultPreviewSrc : "");
  const showPreview = Boolean(previewUrl);

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    setLocalPreview(blobUrl);
    setUploading(true);
    try {
      const data = await obsAdminUploadPortalAsset(pageKey, assetKey, file);
      invalidatePortalPageContentCache();
      notifyPortalContentUpdated(pageKey);
      onContentReplace(data.content);
      setLocalPreview("");
      imsSuccess("Image enregistrée.");
    } catch (err) {
      imsError(err);
      setLocalPreview("");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <Field
      label={label}
      hint="JPG, PNG, WEBP ou GIF — max 8 Mo. L'image est enregistrée dès la sélection."
      full
    >
      <p className="obs-portal-content-edit__upload-status">
        {hasUploaded
          ? `Image actuelle${fileName ? ` : ${fileName}` : ""}`
          : hasDefault
            ? `Image par défaut du site${defaultPreviewLabel ? ` : ${defaultPreviewLabel}` : ""}`
            : "Aucune image personnalisée — l'image par défaut du site sera utilisée."}
      </p>
      {showPreview ? (
        <img src={previewUrl} alt="" className="obs-portal-content-edit__preview-image" />
      ) : null}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        disabled={uploading}
        onChange={handleFile}
      />
      {uploading ? <p className="ind-field-help">Téléversement en cours…</p> : null}
    </Field>
  );
}

function NavbarSection({ step, pageKey, content, onChange }) {
  if (step !== 0) return null;
  return (
    <>
      <ObsPolicyPanelIntro
        title="Logo et titre"
        lead="Textes et logo affichés dans la barre de navigation du portail public."
      />
      <section className="ind-card ind-form-grid">
        <Field label="Titre principal" full>
          <TextInput value={content.brand_title} onChange={(v) => onChange({ ...content, brand_title: v })} />
        </Field>
        <Field label="Sous-titre" full>
          <TextInput value={content.brand_subtitle} onChange={(v) => onChange({ ...content, brand_subtitle: v })} />
        </Field>
        <ImageUploadField
          pageKey={pageKey}
          assetKey="logo"
          label="Logo"
          path={content.logo_path}
          fileName={content.logo_file_name}
          onContentReplace={onChange}
        />
      </section>
    </>
  );
}

function ScopeSection({ step, content, onChange }) {
  if (step !== 0) return null;
  return (
    <>
      <ObsPolicyPanelIntro
        title="En-tête de page"
        lead="Titre, accent coloré et texte d'introduction affichés en haut de la page publique."
      />
      <section className="ind-card ind-form-grid">
        <Field label="Titre">
          <TextInput value={content.scope_title} onChange={(v) => onChange({ ...content, scope_title: v })} />
        </Field>
        <Field label="Accent du titre">
          <TextInput value={content.scope_title_accent} onChange={(v) => onChange({ ...content, scope_title_accent: v })} />
        </Field>
        <Field label="Description" full>
          <TextInput multiline rows={4} value={content.scope_lead} onChange={(v) => onChange({ ...content, scope_lead: v })} />
        </Field>
      </section>
    </>
  );
}

function HeroToolSections({ step, content, onChange, withMatrix = false }) {
  if (step === 0) {
    return (
      <>
        <ObsPolicyPanelIntro title="Hero" lead="Bloc d'introduction en haut de l'outil public." />
        <section className="ind-card ind-form-grid">
          <Field label="Titre" full>
            <TextInput value={content.hero_title} onChange={(v) => onChange({ ...content, hero_title: v })} />
          </Field>
          <Field label="Description" full>
            <TextInput
              multiline
              rows={4}
              value={content.hero_description}
              onChange={(v) => onChange({ ...content, hero_description: v })}
            />
          </Field>
        </section>
      </>
    );
  }
  if (withMatrix && step === 1) {
    return (
      <>
        <ObsPolicyPanelIntro title="Matrice" lead="Titre et description de la matrice interactive." />
        <section className="ind-card ind-form-grid">
          <Field label="Titre" full>
            <TextInput value={content.matrix_title} onChange={(v) => onChange({ ...content, matrix_title: v })} />
          </Field>
          <Field label="Description" full>
            <TextInput
              multiline
              rows={4}
              value={content.matrix_description}
              onChange={(v) => onChange({ ...content, matrix_description: v })}
            />
          </Field>
        </section>
      </>
    );
  }
  return null;
}

function HomeSections({ step, pageKey, content, onChange }) {
  const patch = (key, value) => onChange({ ...content, [key]: value });
  const patchNested = (key, subKey, value) =>
    onChange({ ...content, [key]: { ...(content[key] || {}), [subKey]: value } });
  const hero = content.hero || {};
  const buttons = hero.buttons || [{}, {}];
  const setButton = (index, field, value) => {
    const next = buttons.map((b, i) => (i === index ? { ...b, [field]: value } : b));
    patchNested("hero", "buttons", next);
  };
  const patchCards = (sectionKey, cards) => patch(sectionKey, { ...(content[sectionKey] || {}), cards });

  if (step === 0) {
    return (
      <>
        <ObsPolicyPanelIntro
          title="Hero"
          lead="Bannière principale de la page d'accueil : titres, description, boutons et image de fond."
        />
        <section className="ind-card ind-form-grid">
          <Field label="Lignes du titre (une par ligne)" full>
            <TextInput
              multiline
              rows={4}
              value={(hero.title_lines || []).join("\n")}
              onChange={(v) =>
                patchNested(
                  "hero",
                  "title_lines",
                  v
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                )
              }
            />
          </Field>
          <Field label="Description" full>
            <TextInput
              multiline
              rows={4}
              value={hero.description}
              onChange={(v) => patchNested("hero", "description", v)}
            />
          </Field>
          <div className="ppc-button-rows">
            <ButtonLinkRow
              index={1}
              idPrefix="hero-btn-0"
              label={buttons[0]?.label}
              href={buttons[0]?.href}
              onLabelChange={(v) => setButton(0, "label", v)}
              onHrefChange={(v) => setButton(0, "href", v)}
            />
            <ButtonLinkRow
              index={2}
              idPrefix="hero-btn-1"
              label={buttons[1]?.label}
              href={buttons[1]?.href}
              onLabelChange={(v) => setButton(1, "label", v)}
              onHrefChange={(v) => setButton(1, "href", v)}
            />
          </div>
          <ImageUploadField
            pageKey={pageKey}
            assetKey="hero_background"
            label="Image de fond"
            path={hero.background_image}
            fileName={hero.background_file_name}
            onContentReplace={onChange}
            defaultPreviewSrc={defaultHeroImage}
            defaultPreviewLabel="hero.webp"
          />
        </section>
      </>
    );
  }

  if (step === 1) {
    return (
      <>
        <ObsPolicyPanelIntro title="Domaines" lead="Bloc présentant les domaines d'action sur la page d'accueil." />
        <section className="ind-card ind-form-grid">
          <Field label="Titre">
            <TextInput value={content.domains?.title} onChange={(v) => patchNested("domains", "title", v)} />
          </Field>
          <Field label="Accent du titre">
            <TextInput value={content.domains?.title_accent} onChange={(v) => patchNested("domains", "title_accent", v)} />
          </Field>
          <Field label="Description" hint="Utilisez {count} pour le nombre de domaines" full>
            <TextInput
              multiline
              rows={3}
              value={content.domains?.description}
              onChange={(v) => patchNested("domains", "description", v)}
            />
          </Field>
        </section>
      </>
    );
  }

  if (step === 2) {
    return (
      <>
        <ObsPolicyPanelIntro title="Vision" lead="Message institutionnel et vision stratégique." />
        <section className="ind-card ind-form-grid">
          <Field label="Sous-titre">
            <TextInput value={content.vision?.subtitle} onChange={(v) => patchNested("vision", "subtitle", v)} />
          </Field>
          <Field label="Titre">
            <TextInput value={content.vision?.title} onChange={(v) => patchNested("vision", "title", v)} />
          </Field>
          <Field label="Accent du titre">
            <TextInput value={content.vision?.title_accent} onChange={(v) => patchNested("vision", "title_accent", v)} />
          </Field>
          <Field label="Description" full>
            <TextInput
              multiline
              rows={4}
              value={content.vision?.description}
              onChange={(v) => patchNested("vision", "description", v)}
            />
          </Field>
        </section>
      </>
    );
  }

  if (step === 3) {
    return (
      <>
        <ObsPolicyPanelIntro
          title="Comment ça fonctionne"
          lead="Jusqu'à 3 cartes expliquant le fonctionnement du portail."
        />
        <section className="ind-card ind-form-grid">
          <Field label="Sous-titre">
            <TextInput value={content.how_it_works?.subtitle} onChange={(v) => patchNested("how_it_works", "subtitle", v)} />
          </Field>
          <Field label="Titre" full>
            <TextInput value={content.how_it_works?.title} onChange={(v) => patchNested("how_it_works", "title", v)} />
          </Field>
          {(content.how_it_works?.cards || []).slice(0, 3).map((card, i) => (
            <NestedCard key={card.id || i} index={i} label={`Carte ${i + 1}`}>
              <Field label="Titre" full>
                <TextInput
                  value={card.title}
                  onChange={(v) => {
                    const cards = [...(content.how_it_works?.cards || [])];
                    cards[i] = { ...cards[i], title: v };
                    patchCards("how_it_works", cards);
                  }}
                />
              </Field>
              <Field label="Description" full>
                <TextInput
                  multiline
                  rows={2}
                  value={card.description}
                  onChange={(v) => {
                    const cards = [...(content.how_it_works?.cards || [])];
                    cards[i] = { ...cards[i], description: v };
                    patchCards("how_it_works", cards);
                  }}
                />
              </Field>
              <div className="ind-field ind-field-full">
                <ObsIconPicker
                  label="Icône"
                  value={card.icon_key || card.icon || ""}
                  defaultIcon={HOW_IT_WORKS_ICON_DEFAULTS[i] || "insights"}
                  onChange={(icon_key) => {
                    const cards = [...(content.how_it_works?.cards || [])];
                    const { icon: _legacyIcon, ...rest } = cards[i] || {};
                    cards[i] = { ...rest, icon_key };
                    patchCards("how_it_works", cards);
                  }}
                />
              </div>
            </NestedCard>
          ))}
        </section>
      </>
    );
  }

  if (step === 4) {
    return (
      <>
        <ObsPolicyPanelIntro
          title="Outils stratégiques"
          lead="Jusqu'à 4 cartes renvoyant vers les outils du portail."
        />
        <section className="ind-card ind-form-grid">
          <Field label="Sous-titre">
            <TextInput
              value={content.strategic_tools?.subtitle}
              onChange={(v) => patchNested("strategic_tools", "subtitle", v)}
            />
          </Field>
          <Field label="Titre">
            <TextInput value={content.strategic_tools?.title} onChange={(v) => patchNested("strategic_tools", "title", v)} />
          </Field>
          <Field label="Description" full>
            <TextInput
              multiline
              rows={3}
              value={content.strategic_tools?.description}
              onChange={(v) => patchNested("strategic_tools", "description", v)}
            />
          </Field>
          {(content.strategic_tools?.cards || []).slice(0, 4).map((card, i) => (
            <NestedCard key={card.id || i} index={i} label={`Carte ${i + 1}`}>
              <Field label="Titre" full>
                <TextInput
                  value={card.title}
                  onChange={(v) => {
                    const cards = [...(content.strategic_tools?.cards || [])];
                    cards[i] = { ...cards[i], title: v };
                    patchCards("strategic_tools", cards);
                  }}
                />
              </Field>
              <Field label="Description" full>
                <TextInput
                  multiline
                  rows={2}
                  value={card.description}
                  onChange={(v) => {
                    const cards = [...(content.strategic_tools?.cards || [])];
                    cards[i] = { ...cards[i], description: v };
                    patchCards("strategic_tools", cards);
                  }}
                />
              </Field>
              <PortalLinkSelect
                id={`strategic-tool-${i}-link`}
                label="Page de destination"
                value={card.href}
                onChange={(v) => {
                  const cards = [...(content.strategic_tools?.cards || [])];
                  cards[i] = { ...cards[i], href: v };
                  patchCards("strategic_tools", cards);
                }}
              />
            </NestedCard>
          ))}
        </section>
      </>
    );
  }

  if (step === 5) {
    return (
      <>
        <ObsPolicyPanelIntro title="E-learning" lead="Bloc de promotion de la formation en ligne." />
        <section className="ind-card ind-form-grid">
          <Field label="Titre" full>
            <TextInput value={content.elearning?.title} onChange={(v) => patchNested("elearning", "title", v)} />
          </Field>
          <Field label="Description" full>
            <TextInput
              multiline
              rows={3}
              value={content.elearning?.description}
              onChange={(v) => patchNested("elearning", "description", v)}
            />
          </Field>
          <div className="ppc-button-rows">
            <ButtonLinkRow
              index={1}
              idPrefix="elearning-btn"
              label={content.elearning?.button_label}
              href={content.elearning?.button_href}
              onLabelChange={(v) => patchNested("elearning", "button_label", v)}
              onHrefChange={(v) => patchNested("elearning", "button_href", v)}
            />
          </div>
          <ImageUploadField
            pageKey={pageKey}
            assetKey="elearning_background"
            label="Image de fond"
            path={content.elearning?.background_image}
            fileName={content.elearning?.background_file_name}
            onContentReplace={onChange}
            defaultPreviewSrc={defaultElearningImage}
            defaultPreviewLabel="elearning.webp"
          />
        </section>
      </>
    );
  }

  if (step === 6) {
    return (
      <>
        <ObsPolicyPanelIntro title="Actualités" lead="Titre et introduction de la section actualités." />
        <section className="ind-card ind-form-grid">
          <Field label="Titre" full>
            <TextInput value={content.news?.title} onChange={(v) => patchNested("news", "title", v)} />
          </Field>
          <Field label="Description" full>
            <TextInput
              multiline
              rows={3}
              value={content.news?.description}
              onChange={(v) => patchNested("news", "description", v)}
            />
          </Field>
        </section>
      </>
    );
  }

  return null;
}

function CartographieSections({ step, content, onChange }) {
  const patchGuideItem = (index, field, value) => {
    const items = [...(content.guide?.items || [])];
    items[index] = { ...items[index], [field]: value };
    onChange({ ...content, guide: { ...(content.guide || {}), items } });
  };

  if (step === 0) return <HeroToolSections step={0} content={content} onChange={onChange} />;

  if (step === 1) {
    return (
      <>
        <ObsPolicyPanelIntro title="Carte" lead="Titre et description au-dessus de la carte interactive." />
        <section className="ind-card ind-form-grid">
          <Field label="Titre" full>
            <TextInput value={content.map_title} onChange={(v) => onChange({ ...content, map_title: v })} />
          </Field>
          <Field label="Description" full>
            <TextInput
              multiline
              rows={3}
              value={content.map_description}
              onChange={(v) => onChange({ ...content, map_description: v })}
            />
          </Field>
        </section>
      </>
    );
  }

  if (step === 2) {
    return (
      <>
        <ObsPolicyPanelIntro title="Guide" lead="Étapes du guide d'utilisation de la cartographie." />
        <section className="ind-card ind-form-grid">
          <Field label="Titre du guide" full>
            <TextInput
              value={content.guide?.title}
              onChange={(v) => onChange({ ...content, guide: { ...(content.guide || {}), title: v } })}
            />
          </Field>
          {(content.guide?.items || []).map((item, i) => (
            <NestedCard key={i} index={i} label={`Étape ${i + 1}`}>
              <Field label="Titre" full>
                <TextInput value={item.title} onChange={(v) => patchGuideItem(i, "title", v)} />
              </Field>
              <Field label="Description" full>
                <TextInput multiline rows={2} value={item.description} onChange={(v) => patchGuideItem(i, "description", v)} />
              </Field>
            </NestedCard>
          ))}
        </section>
      </>
    );
  }

  return null;
}

function PartiesPrenantesSections({ step, content, onChange }) {
  const patchLevels = (levels) =>
    onChange({ ...content, intervention_levels: { ...(content.intervention_levels || {}), levels } });
  const patchSteps = (steps) =>
    onChange({ ...content, interpretation: { ...(content.interpretation || {}), steps } });

  if (step === 0) {
    return (
      <>
        <ObsPolicyPanelIntro title="Hero" lead="Bloc d'introduction de l'outil parties prenantes." />
        <section className="ind-card ind-form-grid">
          <Field label="Titre" full>
            <TextInput value={content.hero_title} onChange={(v) => onChange({ ...content, hero_title: v })} />
          </Field>
          <Field label="Description" full>
            <TextInput
              multiline
              rows={4}
              value={content.hero_description}
              onChange={(v) => onChange({ ...content, hero_description: v })}
            />
          </Field>
        </section>
      </>
    );
  }

  if (step === 1) {
    return (
      <>
        <ObsPolicyPanelIntro title="Cartographie" lead="Titre et description du graphique radial." />
        <section className="ind-card ind-form-grid">
          <Field label="Titre" full>
            <TextInput value={content.chart_title} onChange={(v) => onChange({ ...content, chart_title: v })} />
          </Field>
          <Field label="Description" full>
            <TextInput
              multiline
              rows={3}
              value={content.chart_description}
              onChange={(v) => onChange({ ...content, chart_description: v })}
            />
          </Field>
        </section>
      </>
    );
  }

  if (step === 2) {
    return (
      <>
        <ObsPolicyPanelIntro title="Niveaux d'intervention" lead="Légende des anneaux du graphique radial." />
        <section className="ind-card ind-form-grid">
          <Field label="Titre de section" full>
            <TextInput
              value={content.intervention_levels?.title}
              onChange={(v) =>
                onChange({ ...content, intervention_levels: { ...(content.intervention_levels || {}), title: v } })
              }
            />
          </Field>
          {(content.intervention_levels?.levels || []).map((level, i) => (
            <NestedCard key={level.id || i} index={i} label={`Niveau ${i + 1}`}>
              <Field label="Libellé du niveau" full>
                <TextInput
                  value={level.label}
                  onChange={(v) => {
                    const levels = [...(content.intervention_levels?.levels || [])];
                    levels[i] = { ...levels[i], label: v };
                    patchLevels(levels);
                  }}
                />
              </Field>
              <Field label="Sous-libellé" full>
                <TextInput
                  value={level.sublabel}
                  onChange={(v) => {
                    const levels = [...(content.intervention_levels?.levels || [])];
                    levels[i] = { ...levels[i], sublabel: v };
                    patchLevels(levels);
                  }}
                />
              </Field>
            </NestedCard>
          ))}
        </section>
      </>
    );
  }

  if (step === 3) {
    return (
      <>
        <ObsPolicyPanelIntro
          title="Comment interpréter cette visualisation"
          lead="Texte d'aide et étapes de lecture du graphique."
        />
        <section className="ind-card ind-form-grid">
          <Field label="Titre" full>
            <TextInput
              value={content.interpretation?.title}
              onChange={(v) => onChange({ ...content, interpretation: { ...(content.interpretation || {}), title: v } })}
            />
          </Field>
          <Field label="Introduction" full>
            <TextInput
              multiline
              rows={3}
              value={content.interpretation?.intro}
              onChange={(v) => onChange({ ...content, interpretation: { ...(content.interpretation || {}), intro: v } })}
            />
          </Field>
          <Field label="Astuce" full>
            <TextInput
              value={content.interpretation?.tip}
              onChange={(v) => onChange({ ...content, interpretation: { ...(content.interpretation || {}), tip: v } })}
            />
          </Field>
          {(content.interpretation?.steps || []).map((interpretStep, i) => (
            <NestedCard key={i} index={i} label={`Niveau ${i + 1}`}>
              <Field label="Titre" full>
                <TextInput
                  value={interpretStep.label}
                  onChange={(v) => {
                    const steps = [...(content.interpretation?.steps || [])];
                    steps[i] = { ...steps[i], label: v };
                    patchSteps(steps);
                  }}
                />
              </Field>
              <Field label="Description" full>
                <TextInput
                  multiline
                  rows={2}
                  value={interpretStep.description}
                  onChange={(v) => {
                    const steps = [...(content.interpretation?.steps || [])];
                    steps[i] = { ...steps[i], description: v };
                    patchSteps(steps);
                  }}
                />
              </Field>
            </NestedCard>
          ))}
        </section>
      </>
    );
  }

  return null;
}

function ContentSection({ pageKey, step, content, onChange }) {
  if (pageKey === "navbar") return <NavbarSection step={step} pageKey={pageKey} content={content} onChange={onChange} />;
  if (pageKey === "home") return <HomeSections step={step} pageKey={pageKey} content={content} onChange={onChange} />;
  if (pageKey === "domaines" || pageKey === "ministeres") {
    return <ScopeSection step={step} content={content} onChange={onChange} />;
  }
  if (pageKey === "cartographie") {
    return <CartographieSections step={step} content={content} onChange={onChange} />;
  }
  if (pageKey === "interdependances") {
    return <HeroToolSections step={step} content={content} onChange={onChange} withMatrix />;
  }
  if (pageKey === "parties-prenantes") {
    return <PartiesPrenantesSections step={step} content={content} onChange={onChange} />;
  }
  if (pageKey === "risques") return <HeroToolSections step={step} content={content} onChange={onChange} />;
  return <p>Page inconnue.</p>;
}

export default function ObsPortalContentEditPage() {
  const { pageKey } = useParams();
  const meta = PAGE_META[pageKey];
  const sections = PORTAL_CONTENT_SECTIONS[pageKey] || [];
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await obsAdminFetch(`/page-content/${pageKey}`);
      setContent(data.content || {});
    } catch (e) {
      imsError(e);
    } finally {
      setLoading(false);
    }
  }, [pageKey]);

  useEffect(() => {
    if (!can(user, "obs:manage") || !meta) return;
    setStep(0);
    load();
  }, [load, user, meta, pageKey]);

  const currentSection = sections[step] || sections[0];
  const previewUrl = PORTAL_PREVIEW_URLS[pageKey] || "/";

  const completedSteps = useMemo(
    () => sections.filter((s) => portalSectionProgress(pageKey, s.id, content) === "done").length,
    [sections, pageKey, content],
  );
  const progressPct = sections.length ? Math.round((completedSteps / sections.length) * 100) : 0;

  const goStep = (next) => {
    setStep(Math.max(0, Math.min(sections.length - 1, next)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = async () => {
    setSaving(true);
    try {
      await obsAdminFetch(`/page-content/${pageKey}`, {
        method: "PUT",
        body: JSON.stringify({ content }),
      });
      invalidatePortalPageContentCache();
      notifyPortalContentUpdated(pageKey);
      imsSuccess("Contenu enregistré.");
    } catch (e) {
      imsError(e);
    } finally {
      setSaving(false);
    }
  };

  if (!can(user, "obs:manage")) return <p>Accès réservé aux administrateurs.</p>;
  if (!meta) return <p>Page CMS introuvable.</p>;

  return (
    <div className="ind-detail obs-policy-edit">
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>

      <nav className="obs-policy-edit__crumb" aria-label="Fil d'Ariane">
        <Link to={meta.back}>
          <ArrowLeft size={14} aria-hidden />
          {meta.backLabel}
        </Link>
        <span aria-hidden>›</span>
        <span>Contenu portail</span>
        <span aria-hidden>›</span>
        <span>{meta.label}</span>
      </nav>

      <header className="obs-policy-edit__hero">
        <div className="obs-policy-edit__hero-main">
          <div className="obs-policy-edit__eyebrow">Portail public · Contenu éditorial</div>
          <div className="obs-policy-edit__slug">{pageKey}</div>
          <h1 className="obs-policy-edit__title-input" style={{ cursor: "default" }}>
            {meta.label}
          </h1>
          <p className="obs-policy-edit__lead">
            Modifiez les textes et visuels affichés sur le portail public. Les images sont enregistrées dès leur
            sélection ; validez les champs texte avec le bouton Enregistrer.
          </p>
        </div>
        <div className="obs-policy-edit__hero-actions">
          <a href={previewUrl} target="_blank" rel="noreferrer" className="ind-btn ind-btn-ghost">
            <ExternalLink size={15} /> Aperçu portail
          </a>
        </div>
      </header>

      {sections.length > 0 ? (
        <div className="obs-policy-edit__progress" aria-label="Progression du contenu">
          <div className="obs-policy-edit__progress-bar">
            <div
              className="obs-policy-edit__progress-fill"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
          <div className="obs-policy-edit__progress-label">
            {completedSteps} / {sections.length} sections complétées · {progressPct}%
          </div>
        </div>
      ) : null}

      <div className="obs-policy-edit__layout">
        {sections.length > 0 ? (
          <nav className="obs-policy-edit__nav" aria-label="Sections du contenu">
            <p className="obs-policy-edit__nav-title">Sections</p>
            {sections.map((s) => {
              const Icon = s.Icon;
              const status = portalSectionProgress(pageKey, s.id, content);
              return (
                <button
                  key={s.id}
                  type="button"
                  className={`obs-policy-edit__step-btn${step === s.id ? " obs-policy-edit__step-btn--active" : ""}`}
                  onClick={() => goStep(s.id)}
                  aria-current={step === s.id ? "step" : undefined}
                >
                  <span className="obs-policy-edit__step-icon" aria-hidden>
                    <Icon size={18} strokeWidth={2} />
                  </span>
                  <span className="obs-policy-edit__step-text">
                    <span className="obs-policy-edit__step-label">{s.label}</span>
                    <span className="obs-policy-edit__step-desc">{s.desc}</span>
                  </span>
                  <span
                    className={`obs-policy-edit__step-dot${
                      status === "done"
                        ? " obs-policy-edit__step-dot--done"
                        : status === "partial"
                          ? " obs-policy-edit__step-dot--partial"
                          : ""
                    }`}
                    title={
                      status === "done"
                        ? "Section complète"
                        : status === "partial"
                          ? "En cours"
                          : "À compléter"
                    }
                    aria-hidden
                  />
                </button>
              );
            })}
          </nav>
        ) : null}

        <main className="obs-policy-edit__main">
          <div key={step} className="obs-policy-edit__panel">
            {loading || !content ? (
              <p className="obs-portal-content-edit__loading">Chargement du contenu…</p>
            ) : (
              <ContentSection pageKey={pageKey} step={step} content={content} onChange={setContent} />
            )}
          </div>
        </main>
      </div>

      <footer className="obs-policy-edit__dock">
        <div className="obs-policy-edit__dock-inner">
          <div className="obs-policy-edit__dock-left">
            {step > 0 ? (
              <button
                type="button"
                className="ind-btn ind-btn-ghost obs-policy-edit__dock-back"
                onClick={() => goStep(step - 1)}
                aria-label="Section précédente"
              >
                <ChevronLeft size={16} aria-hidden />
                <span className="obs-policy-edit__dock-btn-text">Précédent</span>
              </button>
            ) : null}
            {currentSection ? (
              <span className="obs-policy-edit__dock-step">
                <span className="obs-policy-edit__dock-step-name">{currentSection.label}</span>
                <span className="obs-policy-edit__dock-step-index">
                  {step + 1} / {sections.length}
                </span>
              </span>
            ) : null}
          </div>
          <div className="obs-policy-edit__dock-actions">
            <button
              type="button"
              className="ind-btn ind-btn-ok obs-policy-edit__dock-primary"
              disabled={saving || loading || !content}
              onClick={save}
            >
              <Save size={16} aria-hidden />
              {saving ? (
                "Enregistrement…"
              ) : (
                <>
                  <span className="obs-policy-edit__label-full">Enregistrer les modifications</span>
                  <span className="obs-policy-edit__label-short">Enregistrer</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
