import api from "./client";

export const getUsers = async () => {
  const res = await api.get("users"); // no slash needed now
  return res.data;
};

export const addUser = async (user) => {
  const res = await api.post("users", user); // no slash needed now
  return res.data;
};
