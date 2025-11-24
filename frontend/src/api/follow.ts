// src/api/follow.ts
import api from "../lib/axios";
import type {
  Follow,
  FollowResponse,
  FollowStatsResponse,
  FollowListResponse,
} from "../types/Follow";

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

export const followAPI = {
  // ---------------------------------------------------------------
  // FOLLOW USER
  // ---------------------------------------------------------------
  async followUser(userId: number): Promise<ApiResult<Follow>> {
    try {
      console.log("📤 Following user:", userId);

      const response = await api.post(`/follow/${userId}`);

      return {
        ok: true,
        data: response.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      console.error("❌ followUser error:", error);

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  // ---------------------------------------------------------------
  // UNFOLLOW USER
  // ---------------------------------------------------------------
  async unfollowUser(userId: number): Promise<ApiResult<{ message: string }>> {
    try {
      console.log("📤 Unfollowing user:", userId);

      const response = await api.delete(`/follow/${userId}`);

      return {
        ok: true,
        data: response.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      console.error("❌ unfollowUser error:", error);

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  // ---------------------------------------------------------------
  // GET FOLLOW STATS
  // ---------------------------------------------------------------
  async getFollowStats(
    userId: number
  ): Promise<ApiResult<FollowStatsResponse["data"]>> {
    try {
      console.log("📤 Getting follow stats for user:", userId);

      const response = await api.get(`/follow/stats/${userId}`);

      return {
        ok: true,
        data: response.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      console.error("❌ getFollowStats error:", error);

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  // ---------------------------------------------------------------
  // GET FOLLOWERS LIST
  // ---------------------------------------------------------------
  async getFollowers(
    userId: number,
    page = 1,
    limit = 20
  ): Promise<ApiResult<FollowListResponse["data"]>> {
    try {
      console.log("📤 Getting followers for user:", userId);

      const response = await api.get(
        `/follow/followers/${userId}?page=${page}&limit=${limit}`
      );

      return {
        ok: true,
        data: response.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      console.error("❌ getFollowers error:", error);

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  // ---------------------------------------------------------------
  // GET FOLLOWING LIST
  // ---------------------------------------------------------------
  async getFollowing(
    userId: number,
    page = 1,
    limit = 20
  ): Promise<ApiResult<FollowListResponse["data"]>> {
    try {
      console.log("📤 Getting following for user:", userId);

      const response = await api.get(
        `/follow/following/${userId}?page=${page}&limit=${limit}`
      );

      return {
        ok: true,
        data: response.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      console.error("❌ getFollowing error:", error);

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },

  // ---------------------------------------------------------------
  // CHECK IF FOLLOWING
  // ---------------------------------------------------------------
  async checkFollowing(
    userId: number
  ): Promise<ApiResult<{ isFollowing: boolean }>> {
    try {
      console.log("📤 Checking if following user:", userId);

      const response = await api.get(`/follow/check/${userId}`);

      return {
        ok: true,
        data: response.data.data,
        error: null,
      };
    } catch (err) {
      const error = err as ApiError;
      console.error("❌ checkFollowing error:", error);

      return {
        ok: false,
        data: null,
        error: error.response?.data?.message || error.message,
      };
    }
  },
};
