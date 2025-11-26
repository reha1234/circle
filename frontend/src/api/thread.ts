// src/api/thread.ts
import api from "../lib/axios";
import type { Thread, ThreadResponse } from "../types/Thread";

// Standard return structure
interface ApiResult<T> {
  ok: boolean;
  data: T | null;
  error: string | null;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
  message: string;
}

export const threadAPI = {
  // ---------------------------------------------------------------
  // GET THREADS
  // ---------------------------------------------------------------
  async getThreads(page = 1, limit = 25): Promise<ThreadResponse> {
    const response = await api.get(`/threads?page=${page}&limit=${limit}`);
    return response.data;
  },

  // ---------------------------------------------------------------
  // GET THREAD BY ID
  // ---------------------------------------------------------------
  async getThreadById(threadId: number): Promise<ApiResult<Thread>> {
    try {
      const response = await api.get(`/threads/${threadId}`);
      return {
        ok: true,
        data: response.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  // ---------------------------------------------------------------
  // CREATE THREAD
  // ---------------------------------------------------------------
  async createThread(
    content: string,
    image?: File
  ): Promise<ApiResult<Thread>> {
    try {
      let response;

      if (image) {
        const formData = new FormData();
        formData.append("content", content);
        formData.append("image", image);

        response = await api.post("/threads", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        response = await api.post("/threads", { content });
      }

      return {
        ok: true,
        data: response.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  // ---------------------------------------------------------------
  // GET THREADS BY USER
  // ---------------------------------------------------------------
  async getUserThreads(userId: number): Promise<ApiResult<Thread[]>> {
    try {
      const response = await api.get(`/threads/user/${userId}`);

      return {
        ok: true,
        data: response.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  // ---------------------------------------------------------------
  // UPDATE THREAD
  // ---------------------------------------------------------------
  async updateThread(
    threadId: number,
    content: string
  ): Promise<{ ok: boolean; data?: Thread; message?: string }> {
    const res = await api.put(`/threads/${threadId}`, { content });
    return res.data;
  },

  // ---------------------------------------------------------------
  // DELETE THREAD
  // ---------------------------------------------------------------
  async deleteThread(
    threadId: number
  ): Promise<{ ok: boolean; message?: string }> {
    const res = await api.delete(`/threads/${threadId}`);
    return res.data;
  },

  // ---------------------------------------------------------------
  // LIKE THREAD
  // ---------------------------------------------------------------
  async likeThread(
    threadId: number
  ): Promise<{ ok: boolean; message?: string }> {
    const { data } = await api.post(`/threads/${threadId}/like`);
    return data;
  },

  // ---------------------------------------------------------------
  // UNLIKE THREAD
  // ---------------------------------------------------------------
  async unlikeThread(
    threadId: number
  ): Promise<{ ok: boolean; message?: string }> {
    const { data } = await api.post(`/threads/${threadId}/unlike`);
    return data;
  },
};
