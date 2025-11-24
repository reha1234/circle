// src/utils/userMapper.ts
import type { User } from "../types/User";

// Interface untuk response dari backend
interface BackendUser {
  id: number;
  full_name: string;
  username: string;
  email: string;
  photo_profile?: string;
  bio?: string;
  followers_count?: number;
  following_count?: number;
  posts_count?: number;
  created_at: string;
  updated_at: string;
}

export const mapBackendUserToFrontend = (backendUser: BackendUser): User => ({
  id: String(backendUser.id),
  name: backendUser.full_name || "User Name",
  username: backendUser.username || "username",
  email: backendUser.email || "",
  avatar: backendUser.photo_profile,
  bio: backendUser.bio,
  followersCount: backendUser.followers_count || 0,
  followingCount: backendUser.following_count || 0,
  postsCount: backendUser.posts_count || 0,
  createdAt: backendUser.created_at,
  updatedAt: backendUser.updated_at,
});
