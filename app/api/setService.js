import api from "./client";

export const getSets = async () => (await api.get("sets")).data;
export const addSet = async (set) => (await api.post("sets", set)).data;
export const updateSet = async (id, set) =>
  (await api.put(`sets/${id}`, set)).data;
export const deleteSet = async (id) =>
  (await api.delete(`sets/${id}`)).data;
