// FE/src/types/Reply.ts
export interface Reply {
  id: number;
  content: string;
  image?: string | null;
  created_at: string;
  user_id: number;
  thread_id: number;
  user: {
    id: number;
    username: string;
    full_name: string;
    photo_profile?: string | null;
  };
}

export interface ReplyResponse {
  ok: boolean;
  data: Reply[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalReplies: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface CreateReplyResponse {
  ok: boolean;
  data: Reply;
  message?: string;
}
