//PostCard, Comments
// src/components/post.tsx
import React from "react";
import type { Post } from "../types/Post";

interface Props {
  post: Post;
}

export default function PostCard({ post }: Props) {
  return (
    <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl space-y-3">
      {/* Header */}
      <div className="flex items-center gap-3">
        <img
          src={
            post.author.avatar || `https://i.pravatar.cc/50?u=${post.author.id}`
          }
          alt={post.author.username}
          className="w-10 h-10 rounded-full"
        />

        <div>
          <div className="font-semibold">{post.author.name}</div>
          <div className="text-sm text-gray-400">@{post.author.username}</div>
        </div>

        <div className="ml-auto text-xs text-gray-500">
          {new Date(post.createdAt).toLocaleString()}
        </div>
      </div>

      {/* Content */}
      <p className="text-gray-200 whitespace-pre-wrap">{post.content}</p>

      {/* Image */}
      {post.image && (
        <img
          src={post.image}
          className="rounded-xl max-h-80 w-full object-cover"
        />
      )}

      {/* Interactions */}
      <div className="flex justify-between text-sm text-gray-400 pt-2 border-t border-neutral-800">
        <button className="hover:text-green-300">❤️ {post.likes}</button>
        <button className="hover:text-green-300">💬 {post.comments}</button>
        <button className="hover:text-green-300">↗ Share</button>
      </div>
    </div>
  );
}
