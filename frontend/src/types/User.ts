export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  coverImage?: string;
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  isVerified?: boolean;
  createdAt: string;
  updatedAt: string;
  is_following?: boolean; // tambahkan untuk follow status
}

export interface EditProfileData {
  name?: string;
  bio?: string;
  avatar?: string;
}
