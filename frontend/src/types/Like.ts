// src/types/Like.ts
export interface Like {
  id: number;
  user_id: number;
  thread_id: number;
  created_at: string;
  user?: {
    id: number;
    username: string;
    full_name: string;
    photo_profile?: string | null;
  };
}

// Types untuk WebSocket events
export interface ThreadLikedEvent {
  threadId: number;
  like: Like;
  likesCount: number;
}

export interface ThreadUnlikedEvent {
  threadId: number;
  userId: number;
  likesCount: number;
}
