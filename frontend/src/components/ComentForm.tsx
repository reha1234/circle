import { useState } from "react";
import api from "../lib/axios";

export default function CommentForm({
  postId,
  onCommentAdded,
}: {
  postId: number;
  onCommentAdded: () => void;
}) {
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!comment) return;
    setLoading(true);

    try {
      await api.post("/comments", {
        content: comment,
        post_id: postId,
      });

      setComment("");
      onCommentAdded();
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  return (
    <div className="mt-3 flex gap-2">
      <input
        className="flex-1 border p-2 rounded-lg"
        placeholder="Tulis komentar..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      <button
        onClick={submit}
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded-lg"
      >
        Kirim
      </button>
    </div>
  );
}
