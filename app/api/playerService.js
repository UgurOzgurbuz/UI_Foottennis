import api from "./client";

export const getPlayers = async () => (await api.get("players")).data;
export const addPlayer = async (player) =>
  (await api.post("players", player)).data;
export const updatePlayer = async (id, player) =>
  (await api.put(`players/${id}`, player)).data;
export const deletePlayer = async (id) =>
  (await api.delete(`players/${id}`)).data;
