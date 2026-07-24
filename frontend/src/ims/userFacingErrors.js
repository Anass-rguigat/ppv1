/**
 * Messages affichés aux utilisateurs métier : aucun détail technique exploitable.
 * Les erreurs complètes restent réservées à la console en développement.
 */

export const USER_ERROR_COPY = {
  generic:
    "Une difficulté temporaire s’est produite. Veuillez réessayer dans un instant. Si le problème persiste, contactez l’administrateur de la plateforme.",
  session:
    "Votre session n’est plus valide ou a expiré. Veuillez vous reconnecter pour poursuivre en toute sécurité.",
  credentials:
    "Identifiant ou mot de passe incorrect. Vérifiez vos informations ou utilisez la récupération de compte si disponible.",
  permission:
    "Vous n’avez pas l’autorisation d’effectuer cette action. En cas de besoin, demandez les droits appropriés à votre responsable.",
  notFound:
    "L’élément demandé est introuvable ou n’est plus disponible.",
  rateLimit:
    "Trop de tentatives ont été détectées. Pour protéger la plateforme, veuillez patienter quelques minutes avant de réessayer.",
  network:
    "Impossible de joindre le service pour le moment. Vérifiez votre connexion réseau puis réessayez.",
  validation:
    "Certaines informations fournies ne sont pas acceptées. Vérifiez les champs obligatoires et le format attendu.",
  busy:
    "Le service est momentanément saturé. Merci de réessayer dans quelques instants.",
};

const TECH_OR_LEAK_RE =
  /\b(401|403|404|409|413|422|429|500|502|503)\b|unauthorized|forbidden|not\s*found|bad\s*request|internal\s*server|traceback|syntaxerror|typeerror|referenceerror|failed\s*to\s*fetch|request\s+failed|network\s*error|load\s*failed|econnrefused|enotfound|timeout|csrf|jwt|sqlalchemy|mysql|postgres|sqlite|undefined|null\s*is\s*not|at\s+\w+\s*\(|\/api\/|http:\/\/|https:\/\//i;

/** Détecte les chaînes qui ne doivent pas être montrées telles quelles. */
export function looksLikeTechnicalError(text) {
  if (text == null) return true;
  const s = String(text).trim();
  if (s.length === 0) return true;
  if (s.length > 280) return true;
  return TECH_OR_LEAK_RE.test(s);
}

function classifyMessage(raw) {
  const m = String(raw || "").toLowerCase();

  if (
    /invalid credentials|wrong password|bad credentials|mot de passe|identifiant ou mot de passe|incorrect password/i.test(
      raw || ""
    )
  ) {
    return USER_ERROR_COPY.credentials;
  }
  if (
    /unauthorized|jwt|token expired|session expired|csrf|missing jwt|not enough segments/i.test(m) ||
    /session\s*(expir|invalid|termin)|expir[\w]*\s+session/i.test(m)
  ) {
    return USER_ERROR_COPY.session;
  }
  if (/forbidden|missing required permission|not allowed by department|403/.test(m)) {
    return USER_ERROR_COPY.permission;
  }
  if (/not found|introuvable|404/.test(m)) {
    return USER_ERROR_COPY.notFound;
  }
  if (/rate limit|429|too many requests|brute/i.test(m)) {
    return USER_ERROR_COPY.rateLimit;
  }
  if (
    /validation failed|validation error|champs obligatoires|invalid input|duplicate|conflict|\b409\b|already exists|déjà utilisé|existe déjà/i.test(
      m
    )
  ) {
    return USER_ERROR_COPY.validation;
  }
  if (/failed to fetch|network|load failed|econnrefused|enotfound|timeout|503|502|gateway/i.test(m)) {
    return USER_ERROR_COPY.network;
  }
  if (/500|internal server|busy|saturation/i.test(m)) {
    return USER_ERROR_COPY.busy;
  }
  return null;
}

/**
 * @param {unknown} error — Error, chaîne, ou tout jeté par apiFetch
 * @param {string} [fallback] — Message métier si tout le reste est ambigu (ex. titre de l’action)
 */
export function getUserFacingErrorMessage(error, fallback) {
  const fb =
    fallback != null && String(fallback).trim() !== ""
      ? String(fallback).trim()
      : USER_ERROR_COPY.generic;

  const raw =
    typeof error === "string"
      ? error
      : error?.message != null
        ? String(error.message)
        : "";

  const fromClassify = classifyMessage(raw);
  if (fromClassify) return fromClassify;

  const trimmed = raw.trim();
  if (trimmed && !looksLikeTechnicalError(trimmed)) {
    return trimmed.length > 220 ? `${trimmed.slice(0, 217)}…` : trimmed;
  }

  if (fb !== USER_ERROR_COPY.generic && !looksLikeTechnicalError(fb)) {
    return fb;
  }

  return USER_ERROR_COPY.generic;
}

export function logErrorForDevelopers(error, context = "") {
  // Désactivation complète des logs console pour la sécurité et la propreté, 
  // comme demandé. Les erreurs restent gérées via les toasts (IMS notify).
  
  /* 
  if (!import.meta.env.DEV) return;
  const tag = context ? `[IMS ${context}]` : "[IMS]";
  console.warn(tag, error);
  */
}
