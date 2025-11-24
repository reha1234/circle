// FE/src/components/CreatePost.tsx - FIXED VERSION
import { useState } from "react";

interface CreatePostProps {
  onPostCreated: (content: string, image: File | null) => void; // ✅ WAJIB ADA
  onClose: () => void;
}

export default function CreatePost({
  onPostCreated,
  onClose,
}: CreatePostProps) {
  const [content, setContent] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(true);

  const handleCreate = async () => {
    if (!content && !image) return;

    console.log("🔵 [CreatePost] handleCreate TRIGGERED");
    console.log("📝 [CreatePost] Content:", content);
    console.log("🖼️ [CreatePost] Image file:", image);
    console.log("📊 [CreatePost] Image details:", {
      name: image?.name,
      type: image?.type,
      size: image?.size,
    });

    setLoading(true);

    try {
      console.log("🎯 [CreatePost] Calling onPostCreated...");

      await onPostCreated(content, image);

      console.log("✅ [CreatePost] onPostCompleted completed");

      setContent("");
      setImage(null);
      handleClose();
    } catch (err) {
      console.error("❌ [CreatePost] Error in handleCreate:", err);
      alert("Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl w-full max-w-md">
        <div className="p-4 border-b border-neutral-800">
          <h3 className="text-lg font-semibold">Create Post</h3>
        </div>

        <div className="p-4 space-y-3">
          <textarea
            className="w-full border border-neutral-700 rounded-lg p-3 bg-neutral-800 text-gray-200 resize-none"
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
          />

          {image && (
            <div className="relative">
              <img
                src={URL.createObjectURL(image)}
                alt="Preview"
                className="w-full mt-2 rounded-lg max-h-60 object-cover"
              />
              <button
                onClick={() => setImage(null)}
                className="absolute top-2 right-2 bg-black/70 text-white rounded-full w-6 h-6 flex items-center justify-center"
              >
                ×
              </button>
            </div>
          )}

          <div className="flex justify-between items-center">
            <div className="flex space-x-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files?.[0] || null)}
                className="hidden"
                id="file-input"
              />
              <label
                htmlFor="file-input"
                className="px-3 py-2 bg-neutral-700 hover:bg-neutral-600 rounded-lg cursor-pointer text-sm"
              >
                📷 Add Image
              </label>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={handleClose}
                className="px-4 py-2 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-sm"
              >
                Cancel
              </button>

              <button
                onClick={handleCreate}
                disabled={loading || (!content && !image)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {loading ? "Posting..." : "Post"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
