import { create } from "zustand";
import {
  listPolitiquesPubliques,
  restorePolitiquePublique,
  softDeletePolitiquePublique,
} from "../../../../../../ims/phase1Api";
import { isoToFrDate } from "../_shared/phase1Dates";

function mapListItem(it) {
  return {
    id: it.publicId,
    dbId: it.id,
    title: it.title ?? "—",
    author: it.author ?? "—",
    department: it.department ?? "—",
    domain: it.domain_label ?? it.policyMeta?.domainePolitique ?? "—",
    sourceLabel: it.source === "custom" ? "Autre" : "Référentiel",
    createdAt: isoToFrDate(it.created_at),
    updatedAt: it.updated_at ? isoToFrDate(it.updated_at) : null,
    isArchived: Boolean(it.is_archived),
  };
}

export const usePolitiquesPubliquesStore = create((set, get) => ({
  rows: [],
  loading: false,
  error: null,

  async fetchList(archived = false) {
    set({ loading: true, error: null });
    try {
      const { items } = await listPolitiquesPubliques(archived);
      set({ rows: (items || []).map(mapListItem), loading: false });
    } catch (e) {
      set({ error: e.message || String(e), loading: false, rows: [] });
    }
  },

  async softDelete(dbId) {
    await softDeletePolitiquePublique(dbId);
    await get().fetchList(false);
  },

  async restore(dbId) {
    await restorePolitiquePublique(dbId);
  },
}));
