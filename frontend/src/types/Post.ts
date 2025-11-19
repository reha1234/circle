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
