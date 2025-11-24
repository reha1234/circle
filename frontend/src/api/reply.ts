// src/api/reply.ts
import api from "../lib/axios";
import type { Reply, ReplyResponse } from "../types/Reply";

// Standard return type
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

export const replyAPI = {
  // ---------------------------------------------------------------
  // GET REPLIES BY THREAD
  // ---------------------------------------------------------------
  async getRepliesByThread(
    threadId: number,
    page = 1,
    limit = 25
  ): Promise<ReplyResponse> {
    const response = await api.get(
      `/replies/thread/${threadId}?page=${page}&limit=${limit}`
    );
    return response.data;
  },

  // ---------------------------------------------------------------
  // UPDATE REPLY
  // ---------------------------------------------------------------
  async updateReply(
    replyId: number,
    content: string
  ): Promise<{ ok: boolean; data?: Reply; message?: string }> {
    const res = await api.put(`/replies/${replyId}`, { content });
    return res.data;
  },

  // ---------------------------------------------------------------
  // DELETE REPLY
  // ---------------------------------------------------------------
  async deleteReply(
    replyId: number
  ): Promise<{ ok: boolean; message?: string }> {
    const res = await api.delete(`/replies/${replyId}`);
    return res.data;
  },

  // ---------------------------------------------------------------
  // CREATE REPLY — TEXT ONLY
  // ---------------------------------------------------------------
  async createReplyText(
    threadId: number,
    content: string
  ): Promise<ApiResult<Reply>> {
    try {
      console.log("📤 Creating text reply for thread:", threadId);

      const res = await api.post(`/replies/thread/${threadId}`, {
        content,
      });

      return {
        ok: true,
        data: res.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      console.error("❌ createReplyText error:", error);

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  // ---------------------------------------------------------------
  // UPLOAD IMAGE SEPARATELY
  // ---------------------------------------------------------------
  async uploadImage(imageFile: File): Promise<ApiResult<{ url: string }>> {
    try {
      console.log("📤 Uploading image to /uploads endpoint...");

      const formData = new FormData();
      formData.append("image", imageFile);

      const res = await api.post("/uploads", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("✅ Image upload success:", res.data);
      return {
        ok: true,
        data: res.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      console.error("❌ Image upload error:", error);

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  // ---------------------------------------------------------------
  // CREATE REPLY WITH IMAGE (FIXED - NO BASE64)
  // ---------------------------------------------------------------
  async createReplyWithImage(
    threadId: number,
    content: string,
    imageFile: File
  ): Promise<ApiResult<Reply>> {
    try {
      console.log("📤 Creating reply with image...");

      // 1. Upload image terpisah dulu
      const uploadResult = await this.uploadImage(imageFile);
      if (!uploadResult.ok || !uploadResult.data) {
        throw new Error(uploadResult.error || "Failed to upload image");
      }

      // Dapatkan image URL dari response
      const imageUrl = uploadResult.data.url;

      // 2. Create reply dengan image URL
      console.log("📤 Creating reply with image URL:", imageUrl);
      const res = await api.post(`/replies/thread/${threadId}`, {
        content,
        image: imageUrl, // Kirim URL saja
      });

      return {
        ok: true,
        data: res.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      console.error("❌ createReplyWithImage error:", error);

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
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
      console.log("📤 Getting replies by user:", userId);

      const response = await api.get(`/replies/user/${userId}`);

      return {
        ok: true,
        data: response.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      console.error("❌ getRepliesByUser error:", error);

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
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
      console.error("🔗 Connection test failed");
      return false;
    }
  },

  // ---------------------------------------------------------------
  // TEST UPLOAD ENDPOINT
  // ---------------------------------------------------------------
  async testUploadEndpoint(): Promise<boolean> {
    try {
      // Test jika endpoint /uploads exists
      await api.get("/uploads");
      return true;
    } catch {
      console.log(
        "❌ /uploads endpoint not available, testing alternatives..."
      );

      // Coba endpoint alternatif
      const endpoints = ["/upload", "/api/uploads", "/api/upload"];
      for (const endpoint of endpoints) {
        try {
          await api.get(endpoint);
          console.log(`✅ Found working endpoint: ${endpoint}`);
          return true;
        } catch {
          console.log(`❌ ${endpoint} not available`);
        }
      }
      return false;
    }
  },
};
