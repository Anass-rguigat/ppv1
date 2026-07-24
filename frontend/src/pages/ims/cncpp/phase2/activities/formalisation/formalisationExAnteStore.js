import { create } from "zustand";
import {
  listPhase2FormalisationExAnte,
  restorePhase2FormalisationExAnte,
  softDeletePhase2FormalisationExAnte,
} from "../../../../../../ims/phase2Api";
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

export const useFormalisationExAnteStore = create((set, get) => ({
  rows: [],
  loading: false,
  error: null,

  async fetchList(archived = false) {
    set({ loading: true, error: null });
    try {
      const { items } = await listPhase2FormalisationExAnte(archived);
      set({ rows: items.map(mapListItem), loading: false });
    } catch (e) {
      set({ error: e.message || String(e), loading: false, rows: [] });
    }
  },

  async softDelete(publicId) {
    await softDeletePhase2FormalisationExAnte(publicId);
    await get().fetchList(false);
  },

  async restore(publicId) {
    await restorePhase2FormalisationExAnte(publicId);
    await get().fetchList(true);
  },
}));
