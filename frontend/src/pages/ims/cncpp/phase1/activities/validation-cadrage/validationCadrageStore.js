import { create } from "zustand";
import {
  listPhase1Submissions,
  restorePhase1Submission,
  softDeletePhase1Submission,
} from "../../../../../../ims/phase1Api";
import { isoToFrDate } from "../_shared/phase1Dates";

function mapListItem(it) {
  return {
    id: it.publicId,
    dbId: it.id,
    author: it.author,
    department: it.department,
    status: it.status,
    title: it.title,
    createdAt: isoToFrDate(it.created_at),
    updatedAt: it.updated_at ? isoToFrDate(it.updated_at) : null,
  };
}

export const useValidationCadrageStore = create((set, get) => ({
  rows: [],
  loading: false,
  error: null,

  async fetchList(archived = false) {
    set({ loading: true, error: null });
    try {
      const { items } = await listPhase1Submissions("validation-cadrage", archived);
      set({ rows: items.map(mapListItem), loading: false });
    } catch (e) {
      set({ error: e.message || String(e), loading: false, rows: [] });
    }
  },

  async softDelete(publicId) {
    await softDeletePhase1Submission("validation-cadrage", publicId);
    await get().fetchList(false);
  },

  async restore(publicId) {
    await restorePhase1Submission("validation-cadrage", publicId);
    set({ rows: get().rows.filter((r) => r.id !== publicId) });
  },
}));
