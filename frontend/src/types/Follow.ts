// src/types/Follow.ts
export interface Follow {
  id: number;
  follower_id: number;
  following_id: number;
  created_at: string;
}

export interface FollowStats {
  followers: number;
  following: number;
  isFollowing: boolean;
  totalThreads?: number; // ✅ ADD THESE
  totalReplies?: number; // ✅ ADD THESE
  totalLikes?: number; // ✅ ADD THESE
}

export interface FollowResponse {
  ok: boolean;
  data?: Follow;
  message?: string;
}

export interface FollowStatsResponse {
  ok: boolean;
  data: FollowStats;
  message?: string;
}

export interface FollowListResponse {
  ok: boolean;
  data: Array<{
    id: number;
    username: string;
    full_name: string;
    photo_profile?: string | null;
    bio?: string | null;
    isFollowing?: boolean;
  }>;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalUsers: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
