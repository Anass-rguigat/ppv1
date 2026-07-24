import { useAuth } from "./AuthContext";

export const ROLES = Object.freeze({
  ADMIN: "ADMIN",
  CREATOR: "CREATOR",
  VALIDATOR: "VALIDATOR",
});

/** Permissions d'administration (réservées ADMIN). */
const ADMIN_PERMISSIONS = new Set([
  "dashboard:read",
  "users:read",
  "users:create",
  "users:update",
  "departments:read",
  "departments:create",
  "departments:update",
  "archive:read",
  "logs:read",
  "obs:manage",
]);

export function normalizeRole(value) {
  if (value == null) return null;
  const s = String(value).trim();
  if (!s) return null;
  const up = s.toUpperCase();
  if (up === "SUPERADMIN") return ROLES.ADMIN;
  if (up === ROLES.ADMIN || up === ROLES.CREATOR || up === ROLES.VALIDATOR) return up;
  return up;
}

export function userRole(user) {
  return normalizeRole(user?.role);
}

export function isRole(user, ...roles) {
  const r = userRole(user);
  const allowed = roles.map(normalizeRole).filter(Boolean);
  return Boolean(r && allowed.includes(r));
}

export function can(user, permissionCode) {
  if (!user) return false;
  const code = String(permissionCode || "").trim();
  if (!code) return false;

  if (ADMIN_PERMISSIONS.has(code)) {
    return isRole(user, ROLES.ADMIN);
  }

  if (code === "notifications:read") {
    return isRole(user, ROLES.ADMIN, ROLES.VALIDATOR, ROLES.CREATOR);
  }

  if (code === "obs:domaines") {
    return isRole(user, ROLES.ADMIN, ROLES.CREATOR, ROLES.VALIDATOR);
  }

  if (code === "obs:indicateurs") {
    return isRole(user, ROLES.ADMIN, ROLES.CREATOR, ROLES.VALIDATOR);
  }

  if (code === "obs:indicateurs:write") {
    return isRole(user, ROLES.ADMIN, ROLES.CREATOR);
  }

  if (code === "obs:indicateurs:decide") {
    return isRole(user, ROLES.ADMIN, ROLES.VALIDATOR);
  }

  if (code === "obs:indicateurs:publish") {
    return isRole(user, ROLES.ADMIN);
  }

  return isRole(user, ROLES.ADMIN, ROLES.CREATOR, ROLES.VALIDATOR);
}

export function canAny(user, permissionCodes) {
  if (!Array.isArray(permissionCodes)) return can(user, permissionCodes);
  return permissionCodes.some((p) => can(user, p));
}

export function canAll(user, permissionCodes) {
  if (!Array.isArray(permissionCodes)) return can(user, permissionCodes);
  return permissionCodes.every((p) => can(user, p));
}

export function usePermissions(required, all = false) {
  const { user } = useAuth();
  if (Array.isArray(required)) return all ? canAll(user, required) : canAny(user, required);
  return can(user, required);
}

export function Can({ I, all = false, children, fallback = null }) {
  const has = usePermissions(I, all);
  return has ? children : fallback;
}

/** CNCPP — phases 1 à 3 : lecture pour tous les rôles métier. */
export function canAccessCncpp(user) {
  return isRole(user, ROLES.ADMIN, ROLES.CREATOR, ROLES.VALIDATOR);
}

export function canCreateCncppSubmission(user) {
  return isRole(user, ROLES.ADMIN, ROLES.CREATOR);
}

export function canEditCncppSubmission(user, detail = null) {
  if (!isRole(user, ROLES.ADMIN, ROLES.CREATOR)) return false;
  if (!detail) return true;
  if (detail.is_archived) return false;
  // Contenu publié sur le portail public : ne pas modifier (dépublier d'abord)
  if (detail.status === "published") return false;
  if (isRole(user, ROLES.ADMIN)) return true;
  // Créateur : uniquement après rejet
  return detail.status === "rejected";
}

/** Création / modification CNCPP (phases 1–3) — pas le validateur. */
export function canWriteCncppSubmission(user, detail = null) {
  return canEditCncppSubmission(user, detail);
}

/** Parcours guidés CNCPP (cadrage / élaboration / adoption) — créateur et admin uniquement. */
export function canAccessCncppGuidedTour(user) {
  return canCreateCncppSubmission(user);
}

export function canDecideCncppSubmission(user, detail = null) {
  if (!isRole(user, ROLES.ADMIN, ROLES.VALIDATOR)) return false;
  if (!detail) return true;
  return detail.status === "in_review" && !detail.is_archived;
}

export function canPublishCncppSubmission(user, detail = null, activityType = null) {
  if (!isRole(user, ROLES.ADMIN)) return false;
  const publishable = new Set(["interdependances", "parties-prenantes", "risques"]);
  if (activityType && !publishable.has(activityType)) return false;
  if (!detail) return Boolean(activityType && publishable.has(activityType));
  return (
    !detail.is_archived &&
    (detail.status === "validated" || detail.status === "published")
  );
}

export function canCreatePolitique(user) {
  return isRole(user, ROLES.ADMIN, ROLES.CREATOR);
}

export function canEditPolitique(user) {
  return isRole(user, ROLES.ADMIN, ROLES.CREATOR);
}

/** Corbeille CNCPP : validateur et admin uniquement (pas le créateur). */
export function canViewCncppArchive(user) {
  return isRole(user, ROLES.ADMIN, ROLES.VALIDATOR);
}

/** Suppression logique : admin uniquement. */
export function canDeleteCncppSubmission(user) {
  return isRole(user, ROLES.ADMIN);
}

export function canDeletePolitique(user) {
  return isRole(user, ROLES.ADMIN, ROLES.CREATOR);
}

/** Restauration : validateur (même département) et admin — pas le créateur. */
export function canRestorePolitique(user) {
  return isRole(user, ROLES.ADMIN, ROLES.VALIDATOR);
}

export function canRestoreCncppSubmission(user) {
  return isRole(user, ROLES.ADMIN, ROLES.VALIDATOR);
}

export function canAccessArchiveHub(user) {
  return can(user, "archive:read");
}

/** Tableau de bord IMS — administrateurs uniquement. */
export function canAccessProfessionalDashboard(user) {
  return can(user, "dashboard:read");
}

/** Page d'accueil IMS après connexion : admin → tableau de bord, créateur/validateur → CNCPP. */
export function imsHomePath(user) {
  if (canAccessProfessionalDashboard(user)) return "/ims/dashboard";
  return "/ims/cncpp";
}

export function canAccessObsDomaines(user) {
  return can(user, "obs:domaines");
}

/** Indicateurs politique publique (ex-fiches) — lecture workflow. */
export function canAccessObsIndicateurs(user) {
  return can(user, "obs:indicateurs");
}

export function canWriteObsIndicateur(user) {
  return can(user, "obs:indicateurs:write");
}

export function canDecideObsIndicateur(user) {
  return can(user, "obs:indicateurs:decide");
}

export function canPublishObsIndicateur(user) {
  return can(user, "obs:indicateurs:publish");
}

export function canUserSeeNotificationRow(user, _n) {
  return can(user, "notifications:read");
}

export function canOpenNotificationTarget(user, n) {
  if (!can(user, "notifications:read")) return false;
  return Boolean(n?.link_path);
}

export function notificationTargetPath(n) {
  if (n?.link_path) return n.link_path;
  return "/ims/notifications";
}
