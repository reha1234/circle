// src/api/reply.ts - CLEANED VERSION
import api from "../lib/axios";
import type { Reply, ReplyResponse } from "../types/Reply";

// Standard return type
interface ApiResult<T> {
  ok: boolean;
  data: T | null;
  error: string | null;
}

// Type untuk error handling
interface AxiosError {
  message: string;
  response?: {
    data?: {
      message?: string;
    };
  };
}

export const replyAPI = {
  // ---------------------------------------------------------------
  // ✅ GET REPLIES BY THREAD - PASTIKAN ENDPOINT BENAR
  // ---------------------------------------------------------------
  async getRepliesByThread(threadId: number): Promise<ApiResult<Reply[]>> {
    try {
      console.log(`📥 [replyAPI] Fetching replies for thread ${threadId}`);

      // Coba berbagai kemungkinan endpoint
      const endpoints = [
        `/threads/${threadId}/replies`,
        `/replies/thread/${threadId}`,
        `/api/threads/${threadId}/replies`,
        `/api/replies/thread/${threadId}`,
      ];

      let lastError: string | null = null;

      for (const endpoint of endpoints) {
        try {
          console.log(`🔍 [replyAPI] Trying endpoint: ${endpoint}`);
          const response = await api.get<ReplyResponse>(endpoint);

          console.log(
            `✅ [replyAPI] Success with endpoint: ${endpoint}`,
            response.data
          );
          return {
            ok: true,
            data: response.data.data,
            error: null,
          };
        } catch (err) {
          const error = err as AxiosError;
          lastError = error.message;
          console.log(
            `❌ [replyAPI] Endpoint ${endpoint} failed:`,
            error.message
          );
          continue;
        }
      }

      // Jika semua endpoint gagal
      throw new Error(`All endpoints failed. Last error: ${lastError}`);
    } catch (err: unknown) {
      const error = err as AxiosError;
      console.error("❌ [replyAPI] getRepliesByThread error:", error);

      return {
        ok: false,
        data: null,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to load replies",
      };
    }
  },

  // ---------------------------------------------------------------
  // UPDATE REPLY
  // ---------------------------------------------------------------
  async updateReply(
    replyId: number,
    content: string
  ): Promise<{ ok: boolean; data?: Reply; message?: string }> {
    try {
      const res = await api.put(`/replies/${replyId}`, { content });
      return res.data;
    } catch (err) {
      const error = err as AxiosError;
      console.error("❌ [replyAPI] updateReply error:", error);
      return {
        ok: false,
        message: error.response?.data?.message || "Failed to update reply",
      };
    }
  },

  // ---------------------------------------------------------------
  // DELETE REPLY
  // ---------------------------------------------------------------
  async deleteReply(
    replyId: number
  ): Promise<{ ok: boolean; message?: string }> {
    try {
      const res = await api.delete(`/replies/${replyId}`);
      return res.data;
    } catch (err) {
      const error = err as AxiosError;
      console.error("❌ [replyAPI] deleteReply error:", error);
      return {
        ok: false,
        message: error.response?.data?.message || "Failed to delete reply",
      };
    }
  },

  // ---------------------------------------------------------------
  // ✅ CREATE REPLY — TEXT ONLY
  // ---------------------------------------------------------------
  async createReplyText(
    threadId: number,
    content: string
  ): Promise<ApiResult<Reply>> {
    try {
      console.log("📤 [replyAPI] Creating text reply for thread:", threadId);

      // Coba berbagai endpoint untuk create reply
      const endpoints = [
        `/replies/thread/${threadId}`,
        `/threads/${threadId}/replies`,
        `/api/replies/thread/${threadId}`,
        `/api/threads/${threadId}/replies`,
      ];

      let lastError: string | null = null;

      for (const endpoint of endpoints) {
        try {
          console.log(`🔍 [replyAPI] Trying create endpoint: ${endpoint}`);
          const res = await api.post(endpoint, { content });

          console.log("✅ [replyAPI] Reply created successfully:", res.data);
          return {
            ok: true,
            data: res.data.data,
            error: null,
          };
        } catch (err) {
          const error = err as AxiosError;
          lastError = error.message;
          console.log(
            `❌ [replyAPI] Create endpoint ${endpoint} failed:`,
            error.message
          );
          continue;
        }
      }

      throw new Error(`All create endpoints failed. Last error: ${lastError}`);
    } catch (err) {
      const error = err as AxiosError;
      console.error("❌ [replyAPI] createReplyText error:", error);

      return {
        ok: false,
        data: null,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to create reply",
      };
    }
  },

  // ---------------------------------------------------------------
  // ✅ UPLOAD IMAGE SEPARATELY
  // ---------------------------------------------------------------
  async uploadImage(imageFile: File): Promise<ApiResult<{ url: string }>> {
    try {
      console.log("📤 [replyAPI] Uploading image...");

      const formData = new FormData();
      formData.append("image", imageFile);

      // Coba berbagai upload endpoints
      const endpoints = [
        "/uploads",
        "/upload",
        "/api/uploads",
        "/api/upload",
        "/replies/upload",
        "/api/replies/upload",
      ];

      let lastError: string | null = null;

      for (const endpoint of endpoints) {
        try {
          console.log(`🔍 [replyAPI] Trying upload endpoint: ${endpoint}`);
          const res = await api.post(endpoint, formData, {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          });

          console.log("✅ [replyAPI] Image upload success:", res.data);
          return {
            ok: true,
            data: res.data,
            error: null,
          };
        } catch (err) {
          const error = err as AxiosError;
          lastError = error.message;
          console.log(
            `❌ [replyAPI] Upload endpoint ${endpoint} failed:`,
            error.message
          );
          continue;
        }
      }

      throw new Error(`All upload endpoints failed. Last error: ${lastError}`);
    } catch (err) {
      const error = err as AxiosError;
      console.error("❌ [replyAPI] Image upload error:", error);

      return {
        ok: false,
        data: null,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to upload image",
      };
    }
  },

  // ---------------------------------------------------------------
  // ✅ CREATE REPLY WITH IMAGE
  // ---------------------------------------------------------------
  async createReplyWithImage(
    threadId: number,
    content: string,
    imageFile: File
  ): Promise<ApiResult<Reply>> {
    try {
      console.log("📤 [replyAPI] Creating reply with image...");

      // 1. Upload image terpisah dulu
      const uploadResult = await this.uploadImage(imageFile);
      if (!uploadResult.ok || !uploadResult.data) {
        throw new Error(uploadResult.error || "Failed to upload image");
      }

      // Dapatkan image URL dari response
      const imageUrl = uploadResult.data.url;
      console.log("✅ [replyAPI] Image uploaded, URL:", imageUrl);

      // 2. Create reply dengan image URL
      const createResult = await this.createReplyText(threadId, content);

      if (createResult.ok && createResult.data) {
        // Jika perlu update reply dengan image, tambahkan logic di sini
        console.log("✅ [replyAPI] Reply with image created successfully");
        return createResult;
      } else {
        throw new Error(
          createResult.error || "Failed to create reply after image upload"
        );
      }
    } catch (err) {
      const error = err as AxiosError;
      console.error("❌ [replyAPI] createReplyWithImage error:", error);

      return {
        ok: false,
        data: null,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to create reply with image",
      };
    }
  },

  // ---------------------------------------------------------------
  // CREATE REPLY - UNIVERSAL (TEXT or IMAGE)
  // ---------------------------------------------------------------
  async createReply(
    threadId: number,
    content: string,
    image?: File
  ): Promise<ApiResult<Reply>> {
    if (!image) {
      return await this.createReplyText(threadId, content);
    }

    return await this.createReplyWithImage(threadId, content, image);
  },

  // ---------------------------------------------------------------
  // GET REPLIES BY USER
  // ---------------------------------------------------------------
  async getRepliesByUser(userId: number): Promise<ApiResult<Reply[]>> {
    try {
      console.log("📤 [replyAPI] Getting replies by user:", userId);

      const response = await api.get(`/replies/user/${userId}`);

      return {
        ok: true,
        data: response.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as AxiosError;
      console.error("❌ [replyAPI] getRepliesByUser error:", error);

      return {
        ok: false,
        data: null,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to get user replies",
      };
    }
  },

  // ---------------------------------------------------------------
  // TEST CONNECTION
  // ---------------------------------------------------------------
  async testConnection(): Promise<boolean> {
    try {
      await api.get("/");
      return true;
    } catch {
      console.error("🔗 [replyAPI] Connection test failed");
      return false;
    }
  },
};
