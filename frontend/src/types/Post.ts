// src/types/Post.ts
export interface Post {
  id: string;
  content: string;
  image?: string | null;

  author: {
    id: string;
    username: string;
    name: string;
    avatar?: string | null;
  };

  createdAt: string;
  likes: number;
  comments: number;
}

export interface ThreadAPIResponse {
  id: number;
  content: string;
  image?: string;
  created_at: string;
  user?: {
    id: number;
    username: string;
    full_name: string;
    photo_profile?: string;
  };
  likes: { id: number; user_id: number }[];
  replies: { id: number }[];
}
