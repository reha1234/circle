// src/api/user.ts
import api from "../lib/axios";

export const getUserProfile = async (userId: string) => {
  const response = await api.get(`/users/${userId}`);
  return response.data.data; // Sesuaikan dengan response structure BE
};
