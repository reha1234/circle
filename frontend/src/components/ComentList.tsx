import { useEffect, useState } from "react";
import api from "../lib/axios";

interface Comment {
  id: number;
  content: string;
  created_at: string;
  user: { id: number; name: string };
}

export default function CommentList({ postId }: { postId: number }) {
  const [comments, setComments] = useState<Comment[]>([]);

  const loadComments = async () => {
    try {
      const res = await api.get(`/comments/${postId}`);
      setComments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadComments();
  }, []);

  return (
    <div className="mt-3">
      {comments.map((c) => (
        <div key={c.id} className="text-sm mb-2 bg-gray-50 p-2 rounded-lg">
          <strong>{c.user.name}</strong>
          <div>{c.content}</div>
        </div>
      ))}
    </div>
  );
}
