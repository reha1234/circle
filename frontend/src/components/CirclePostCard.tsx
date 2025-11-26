// src/components/CirclePostCard.tsx
import React from "react";
import Post from "./post"; // file existing: src/components/post.tsx
import type { Post as PostType } from "../types/Post";

type Props = {
  post: PostType;
};

export default function CirclePostCard({ post }: Props) {
  return (
    <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
      <Post post={post} />
    </div>
  );
}
