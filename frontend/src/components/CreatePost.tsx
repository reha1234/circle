// src/components/CreatePost.tsx
import { useState } from "react";
import api from "../lib/axios";

export default function CreatePost({
  onPostCreated,
}: {
  onPostCreated: () => void;
}) {
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  // Toggle untuk show/hide form
  const [open, setOpen] = useState(false);

  const handleCreate = async () => {
    if (!content && !image) return;
    setLoading(true);

    const form = new FormData();
    form.append("content", content);
    if (image) form.append("image", image);

    try {
      await api.post("/posts", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setContent("");
      setImage(null);
      setOpen(false); // Tutup form setelah post
      onPostCreated();
    } catch (err) {
      console.error(err);
    }

    setLoading(false);
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl mb-4">
      {/* BUTTON OPEN FORM */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="w-full text-left p-3 bg-neutral-800 rounded-xl text-gray-300 hover:bg-neutral-700"
        >
          ✏️ Buat Postingan
        </button>
      )}

      {/* FORM INPUT (hanya muncul jika open = true) */}
      {open && (
        <div className="space-y-3">
          <textarea
            className="w-full border border-neutral-700 rounded-lg p-3 bg-neutral-800 text-gray-200"
            placeholder="Apa yang kamu pikirkan?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
          />

          {image && (
            <img
              src={URL.createObjectURL(image)}
              alt=""
              className="w-full mt-2 rounded-lg"
            />
          )}

          <div className="flex justify-between mt-3 items-center">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="text-gray-300"
            />

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setOpen(false);
                  setContent("");
                  setImage(null);
                }}
                className="px-4 py-2 rounded-lg bg-neutral-700 hover:bg-neutral-600"
              >
                Batal
              </button>

              <button
                onClick={handleCreate}
                disabled={loading}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-500"
              >
                {loading ? "Posting..." : "Post"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
