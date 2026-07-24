import { create } from "zustand";
import {
  listPhase3ChecklistAdoption,
  restorePhase3ChecklistAdoption,
  softDeletePhase3ChecklistAdoption,
} from "../../../../../../ims/phase3Api";
import { isoToFrDate } from "../../../phase1/activities/_shared/phase1Dates";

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

export const useChecklistAdoptionStore = create((set, get) => ({
  rows: [],
  loading: false,
  error: null,

  async fetchList(archived = false) {
    set({ loading: true, error: null });
    try {
      const { items } = await listPhase3ChecklistAdoption(archived);
      set({ rows: items.map(mapListItem), loading: false });
    } catch (e) {
      set({ error: e.message || String(e), loading: false, rows: [] });
    }
  },

  async softDelete(publicId) {
    await softDeletePhase3ChecklistAdoption(publicId);
    await get().fetchList(false);
  },

  async restore(publicId) {
    await restorePhase3ChecklistAdoption(publicId);
    await get().fetchList(true);
  },
}));
