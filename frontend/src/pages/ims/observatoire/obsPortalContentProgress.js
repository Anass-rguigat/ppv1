function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function fieldsProgress(values) {
  const filled = values.filter(hasText).length;
  if (filled === 0) return "empty";
  if (filled === values.length) return "done";
  return "partial";
}

function cardsProgress(cards, requiredFields = ["title"]) {
  if (!Array.isArray(cards) || cards.length === 0) return "empty";
  const complete = cards.some((card) => requiredFields.every((field) => hasText(card?.[field])));
  if (complete) return "done";
  const partial = cards.some((card) => requiredFields.some((field) => hasText(card?.[field])));
  return partial ? "partial" : "empty";
}

function combineProgress(...statuses) {
  const active = statuses.filter((status) => status !== "empty");
  if (active.length === 0) return "empty";
  if (active.every((status) => status === "done")) return "done";
  return "partial";
}

function sectionFields(section, requiredKeys, optionalKeys = []) {
  const required = fieldsProgress(requiredKeys.map((key) => section?.[key]));
  if (required !== "empty") return required;
  return optionalKeys.some((key) => hasText(section?.[key])) ? "partial" : "empty";
}

/** Retourne "done" | "partial" | "empty" pour une section CMS portail. */
export function portalSectionProgress(pageKey, sectionId, content) {
  if (!content || typeof content !== "object") return "empty";

  switch (pageKey) {
    case "navbar":
      return fieldsProgress([content.brand_title, content.brand_subtitle, content.logo_path]);

    case "home":
      switch (sectionId) {
        case 0: {
          const titleLines = (content.hero?.title_lines || []).some((line) => hasText(line));
          const desc = hasText(content.hero?.description);
          if (titleLines && desc) return "done";
          if (titleLines || desc || hasText(content.hero?.background_image)) return "partial";
          return "empty";
        }
        case 1:
          return sectionFields(content.domains, ["title", "description"]);
        case 2:
          return sectionFields(content.vision, ["title", "description"]);
        case 3:
          return combineProgress(
            sectionFields(content.how_it_works, ["title"], ["subtitle"]),
            cardsProgress(content.how_it_works?.cards, ["title", "description"]),
          );
        case 4:
          return combineProgress(
            sectionFields(content.strategic_tools, ["title", "description"]),
            cardsProgress(content.strategic_tools?.cards, ["title", "href"]),
          );
        case 5:
          return sectionFields(content.elearning, ["title", "description"], [
            "button_label",
            "background_image",
          ]);
        case 6:
          return sectionFields(content.news, ["title", "description"]);
        default:
          return "empty";
      }

    case "domaines":
    case "ministeres":
      return sectionFields(content, ["scope_title", "scope_lead"], ["scope_title_accent"]);

    case "cartographie":
      switch (sectionId) {
        case 0:
          return fieldsProgress([content.hero_title, content.hero_description]);
        case 1:
          return fieldsProgress([content.map_title, content.map_description]);
        case 2: {
          const title = hasText(content.guide?.title);
          const items = cardsProgress(content.guide?.items, ["title", "description"]);
          if (title && items === "done") return "done";
          if (title || items !== "empty") return "partial";
          return "empty";
        }
        default:
          return "empty";
      }

    case "interdependances":
      if (sectionId === 0) return fieldsProgress([content.hero_title, content.hero_description]);
      if (sectionId === 1) return fieldsProgress([content.matrix_title, content.matrix_description]);
      return "empty";

    case "parties-prenantes":
      switch (sectionId) {
        case 0:
          return fieldsProgress([content.hero_title, content.hero_description]);
        case 1:
          return fieldsProgress([content.chart_title, content.chart_description]);
        case 2: {
          const title = hasText(content.intervention_levels?.title);
          const levels = cardsProgress(content.intervention_levels?.levels, ["label"]);
          if (title && levels === "done") return "done";
          if (title || levels !== "empty") return "partial";
          return "empty";
        }
        case 3:
          return combineProgress(
            fieldsProgress([content.interpretation?.title, content.interpretation?.intro]),
            cardsProgress(content.interpretation?.steps, ["label", "description"]),
            hasText(content.interpretation?.tip) ? "partial" : "empty",
          );
        default:
          return "empty";
      }

    case "risques":
      return fieldsProgress([content.hero_title, content.hero_description]);

    default:
      return "empty";
  }
}
