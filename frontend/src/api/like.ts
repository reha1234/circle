// src/api/like.ts - FIXED VERSION
import api from "../lib/axios";
import type { Thread } from "../types/Thread";
import { socketService } from "../services/socket.service";

// Define types untuk like responses
export interface LikeUser {
  id: number;
  username: string;
  full_name: string;
  photo_profile?: string | null;
}

export interface LikeResponse {
  ok: boolean;
  data: {
    liked: boolean;
    message: string;
  };
}

export interface LikeCheckResponse {
  ok: boolean;
  data: {
    liked: boolean;
  };
}

export interface LikesCountResponse {
  ok: boolean;
  data: {
    likesCount: number;
  };
}

export interface ThreadLikesResponse {
  ok: boolean;
  data: {
    id: number;
    user: LikeUser;
    created_at: string;
  }[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalLikes: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface UserLikedThreadsResponse {
  ok: boolean;
  data: Thread[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalLikes: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export const likeAPI = {
  // Toggle like/unlike - DIPERBAIKI DENGAN SOCKET ID
  toggleLike: async (threadId: number) => {
    console.log("📡 [likeAPI] toggleLike called for thread:", threadId);
    try {
      // ⭐ GET SOCKET ID dan kirim di header
      const socketId = socketService.getSocketId();
      console.log("🔌 [likeAPI] Socket ID:", socketId);

      const response = await api.post(
        `/likes/thread/${threadId}/toggle`,
        {},
        {
          headers: {
            "Socket-Id": socketId || "", // ⭐ KIRIM SOCKET ID DI HEADER
          },
        }
      );

      console.log("✅ [likeAPI] toggleLike response:", response);
      return response.data;
    } catch (error) {
      console.error("❌ [likeAPI] toggleLike error:", error);
      throw error;
    }
  },

  // Check like status
  checkLike: async (threadId: number): Promise<LikeCheckResponse> => {
    const response = await api.get(`/likes/thread/${threadId}/check`);
    return response.data;
  },

  // Get likes count
  getLikesCount: async (threadId: number): Promise<LikesCountResponse> => {
    const response = await api.get(`/likes/thread/${threadId}/count`);
    return response.data;
  },

  // Get users who liked thread
  getThreadLikes: async (
    threadId: number,
    page: number = 1,
    limit: number = 10
  ): Promise<ThreadLikesResponse> => {
    const response = await api.get(
      `/likes/thread/${threadId}/users?page=${page}&limit=${limit}`
    );
    return response.data;
  },

  // Get user's liked threads
  getUserLikedThreads: async (
    userId: number,
    page: number = 1,
    limit: number = 10
  ): Promise<UserLikedThreadsResponse> => {
    const response = await api.get(
      `/likes/user/${userId}/threads?page=${page}&limit=${limit}`
    );
    return response.data;
  },
};
