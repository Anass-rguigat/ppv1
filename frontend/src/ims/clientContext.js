/**
 * Informations que le navigateur peut transmettre légalement au serveur lors de la connexion.
 * (Pas d'adresse MAC — non accessible depuis le Web.)
 */
export function buildImsClientContext() {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return {};
  }
  const nav = navigator;
  const scr = typeof screen !== "undefined" ? screen : {};
  let conn = null;
  try {
    conn = nav.connection || nav.mozConnection || nav.webkitConnection;
  } catch {
    conn = null;
  }

  const langs = Array.isArray(nav.languages) && nav.languages.length > 0
    ? nav.languages.join(", ")
    : nav.language || "";

  let tz = "";
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    tz = "";
  }

  const ctx = {
    timezone: tz,
    languages: langs,
    screen_width: scr.width,
    screen_height: scr.height,
    viewport_width: window.innerWidth,
    viewport_height: window.innerHeight,
    color_depth: scr.colorDepth,
    hardware_concurrency: typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : undefined,
    platform: nav.platform || "",
    referrer: typeof document !== "undefined" ? document.referrer || "" : "",
  };

  if (conn && typeof conn.effectiveType === "string") {
    ctx.connection_effective_type = conn.effectiveType;
  }
  if (typeof nav.deviceMemory === "number") {
    ctx.device_memory = nav.deviceMemory;
  }

  return Object.fromEntries(
    Object.entries(ctx).filter(([, v]) => v !== undefined && v !== null && v !== "")
  );
}
