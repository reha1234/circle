import React, { useEffect, useState } from "react";
import PostCard from "../../components/post";
import CreatePost from "../../components/CreatePost";
import type { Post } from "../../types/Post";

export default function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    const response = {
      data: {
        threads: [
          {
            id: 1,
            content: "Ini adalah contoh tweet pertama.",
            user: {
              id: 101,
              username: "user1",
              name: "Nama Pengguna 1",
              profile_picture: "https://example.com/user1.jpg",
            },
            created_at: "2023-07-31T12:34:56Z",
            likes: 10,
            reply: 5,
          },
        ],
      },
    };

    const mapped: Post[] = response.data.threads.map((t) => ({
      id: t.id,
      content: t.content,
      createdAt: t.created_at,
      likes: t.likes,
      comments: t.reply,
      image: null,
      author: {
        id: t.user.id,
        username: t.user.username,
        name: t.user.name,
        avatar: t.user.profile_picture,
      },
    }));

    setPosts(mapped);
  }, []);

  const handleNewPost = (content: string) => {
    const newPost: Post = {
      id: Date.now(),
      content,
      createdAt: new Date().toISOString(),
      likes: 0,
      comments: 0,
      image: null,
      author: {
        id: 999,
        username: "you",
        name: "You",
        avatar: "https://i.pravatar.cc/50",
      },
    };

    setPosts([newPost, ...posts]);
  };

  return (
    <div className="space-y-6">
      <CreatePost onPost={handleNewPost} />

      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
