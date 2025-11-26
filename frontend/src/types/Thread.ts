// FE/src/types/Thread.ts
import type { Reply } from "./Reply";
import type { Like } from "./Like";

export interface Thread {
  id: number;
  content: string;
  image?: string | null;
  created_at: string;
  created_by?: number;
  updated_at?: string;
  number_of_replies?: number;

  user_id: number;
  user: {
    id: number;
    username: string;
    full_name: string;
    photo_profile?: string | null;
    bio?: string | null;
  };

  likes: Like[];
  replies: Reply[];

  _count: {
    likes: number;
    replies: number;
  };
}

export interface ThreadResponse {
  ok: boolean;
  data: Thread[];
  message?: string;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalThreads: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface CreateThreadResponse {
  ok: boolean;
  data: Thread;
  message?: string;
}
