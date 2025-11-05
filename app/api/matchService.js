import api from "./client";

export const getMatches = async () => (await api.get("matches")).data;
export const addMatch = async (match) =>
  (await api.post("matches", match)).data;
export const updateMatch = async (id, match) =>
  (await api.put(`matches/${id}`, match)).data;
export const deleteMatch = async (id) =>
  (await api.delete(`matches/${id}`)).data;
