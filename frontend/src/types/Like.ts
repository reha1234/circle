// FE/src/types/Like.ts - UPDATE VERSION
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

// Types untuk WebSocket events - UPDATE DENGAN LIKESCOUNT
export interface ThreadLikedEvent {
  threadId: number;
  user: {
    id: number;
    username: string;
    full_name: string;
    photo_profile?: string | null;
  };
  likesCount: number; // ✅ TAMBAHKAN INI
}

export interface ThreadUnlikedEvent {
  threadId: number;
  user: {
    id: number;
    username: string;
    full_name: string;
    photo_profile?: string | null;
  };
  likesCount: number; // ✅ TAMBAHKAN INI
}
