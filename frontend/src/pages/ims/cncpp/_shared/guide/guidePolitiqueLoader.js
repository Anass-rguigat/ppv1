import { getPolitiqueCadrageContext, getPolitiquePublique } from "../../../../../ims/phase1Api";
import { emptyPolicyMeta, normalizePolicyMeta, resolveIntitulePolitique } from "../../phase1/activities/policyMetaConstants";

function politiqueFromDraft(draft) {
  if (draft?.politiquePubliqueId == null) return null;

  const pid = Number(draft.politiquePubliqueId);
  const pm =
    draft.policyMeta && typeof draft.policyMeta === "object"
      ? normalizePolicyMeta(draft.policyMeta)
      : null;
  const title =
    String(draft.catalogTitle ?? "").trim() ||
    (pm ? resolveIntitulePolitique(pm) : "") ||
    "";

  if (!pm && !title) return null;

  return {
    id: pid,
    title,
    policyMeta:
      pm ??
      normalizePolicyMeta({
        ...emptyPolicyMeta(),
        intitulePolitique: title,
      }),
  };
}

function politiqueFromApiRow(row) {
  if (!row || row.id == null) return null;
  return {
    id: row.id,
    title: String(row.title ?? "").trim() || resolveIntitulePolitique(row.policyMeta),
    policyMeta:
      row.policyMeta && typeof row.policyMeta === "object"
        ? row.policyMeta
        : emptyPolicyMeta(),
  };
}

function politiqueFromCadrageContext(ctx) {
  const pol = ctx?.politique;
  if (!pol || pol.id == null) return null;
  return {
    id: pol.id,
    title: String(pol.title ?? "").trim() || resolveIntitulePolitique(pol.policyMeta),
    policyMeta:
      pol.policyMeta && typeof pol.policyMeta === "object" ? pol.policyMeta : emptyPolicyMeta(),
  };
}

function isRetryableNetworkError(err) {
  const msg = String(err?.message ?? err ?? "").toLowerCase();
  return (
    msg.includes("network") ||
    msg.includes("failed to fetch") ||
    msg.includes("load failed") ||
    err?.name === "TypeError"
  );
}

async function fetchPolitiquePubliqueWithRetry(politiqueId) {
  try {
    return await getPolitiquePublique(politiqueId);
  } catch (first) {
    if (!isRetryableNetworkError(first)) throw first;
    await new Promise((r) => setTimeout(r, 400));
    return getPolitiquePublique(politiqueId);
  }
}

export async function loadGuidePolitiqueForDisplay(draft) {
  const cached = politiqueFromDraft(draft);
  const pid = draft?.politiquePubliqueId;
  if (pid == null) return { politique: null, usedFallback: true };

  try {
    const row = await fetchPolitiquePubliqueWithRetry(pid);
    return { politique: politiqueFromApiRow(row), usedFallback: false };
  } catch {
    try {
      const ctx = await getPolitiqueCadrageContext(pid);
      const fromCtx = politiqueFromCadrageContext(ctx);
      if (fromCtx) return { politique: fromCtx, usedFallback: true };
    } catch {
      /* ignore */
    }
    if (cached) return { politique: cached, usedFallback: true };
    return { politique: null, usedFallback: true };
  }
}

export function patchDraftPolitiqueCache(politique) {
  if (!politique) return {};
  const pm = normalizePolicyMeta(politique.policyMeta);
  return {
    policyMeta: pm,
    catalogTitle: String(politique.title ?? "").trim() || resolveIntitulePolitique(pm),
  };
}

export function submissionIdFromCadrageContext(data, activityKey) {
  const sub = data?.submissions?.[activityKey];
  const raw = sub?.id;
  if (raw === undefined || raw === null || raw === "") return null;
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}
