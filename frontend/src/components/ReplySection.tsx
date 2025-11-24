// FE/src/components/ReplySection.tsx
import React, { useState, useEffect } from "react";
import type { Reply } from "../types/Reply";
import { replyAPI } from "../api/reply";
import { useAuth } from "../hooks/useAuth";
import { socketService } from "../services/socket.service";
import type { NewReplyEvent, ReplyDeletedEvent } from "../types/ReplyEvents";

interface ReplySectionProps {
  threadId: number;
  isOpen: boolean;
  onClose: () => void;
}

// Image compression function
const compressImage = (file: File): Promise<File> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      let { width, height } = img;

      // Calculate new dimensions to reduce size
      const maxDimension = 800;
      if (width > height && width > maxDimension) {
        height = (height * maxDimension) / width;
        width = maxDimension;
      } else if (height > maxDimension) {
        width = (width * maxDimension) / height;
        height = maxDimension;
      }

      canvas.width = width;
      canvas.height = height;

      // Draw and compress
      ctx?.drawImage(img, 0, 0, width, height);

      // Quality adjustment based on file size
      let quality = 0.7;
      if (file.size > 1024 * 1024) {
        quality = 0.5;
      }

      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: "image/jpeg",
              lastModified: Date.now(),
            });
            console.log(
              `📊 Original: ${(file.size / 1024).toFixed(0)}KB, Compressed: ${(
                blob.size / 1024
              ).toFixed(0)}KB`
            );
            resolve(compressedFile);
          } else {
            reject(new Error("Canvas toBlob failed"));
          }
        },
        "image/jpeg",
        quality
      );
    };

    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
};

export default function ReplySection({
  threadId,
  isOpen,
  onClose,
}: ReplySectionProps) {
  const [replies, setReplies] = useState<Reply[]>([]);
  const [newReply, setNewReply] = useState("");
  const [replyImage, setReplyImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();

  // ==========================
  // 🔥 FUNCTION FIX IMAGE URL
  // ==========================
  const getImageUrl = (imagePath: string | null | undefined) => {
    if (!imagePath) return null;

    console.log("🖼️ Image path received:", imagePath); // 🔥 DEBUG

    if (imagePath.startsWith("http")) return imagePath;

    // 🔥 CEK FORMAT IMAGE PATH DARI BACKEND
    const imageUrl = `http://localhost:5000/uploads/${imagePath}`;
    console.log("🖼️ Generated image URL:", imageUrl); // 🔥 DEBUG

    return imageUrl;
  };

  // Load replies ketika modal dibuka
  useEffect(() => {
    if (isOpen) {
      loadReplies();
      socketService.joinThreadRoom(threadId);
    } else {
      socketService.leaveThreadRoom(threadId);
    }
  }, [isOpen, threadId]);

  // WebSocket listeners
  useEffect(() => {
    const handleNewReply = (data: NewReplyEvent) => {
      if (data.threadId === threadId) {
        setReplies((prev) => {
          if (prev.find((r) => r.id === data.reply.id)) return prev;
          return [...prev, data.reply];
        });
      }
    };

    const handleReplyDeleted = (data: ReplyDeletedEvent) => {
      if (data.threadId === threadId) {
        setReplies((prev) => prev.filter((r) => r.id !== data.replyId));
      }
    };

    socketService.onNewReply(handleNewReply);
    socketService.onReplyDeleted(handleReplyDeleted);

    return () => {
      socketService.offNewReply(handleNewReply);
      socketService.offReplyDeleted(handleReplyDeleted);
    };
  }, [threadId]);

  const loadReplies = async () => {
    try {
      setLoading(true);
      const response = await replyAPI.getRepliesByThread(threadId);
      if (response.ok) {
        setReplies(response.data);
      }
    } catch (err) {
      console.error("Failed to load replies:", err);
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // 🔥 HANDLE IMAGE UPLOAD
  // ==========================
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // Validasi tipe file
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }

      console.log("🔄 Compressing image...");
      const compressedFile = await compressImage(file);
      setReplyImage(compressedFile);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error("Error compressing image:", error);
      alert("Error processing image. Please try another image.");
    }
  };

  // ==========================
  // 🔥 REMOVE IMAGE
  // ==========================
  const handleRemoveImage = () => {
    setReplyImage(null);
    setImagePreview(null);
    // Reset file input
    const fileInput = document.getElementById(
      "reply-image"
    ) as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  // ==========================
  // 🔥 SUBMIT REPLY - WITH OPTIMISTIC UPDATE
  // ==========================
  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newReply.trim() && !replyImage) || !user) return;

    // 🔥 OPTIMISTIC UPDATE: Buat temporary reply
    let tempReply: Reply | null = null;

    try {
      setSubmitting(true);

      console.log("🔄 Starting reply submission...");

      // 🔥 OPTIMISTIC UPDATE: Buat temporary reply
      tempReply = {
        id: Date.now(), // Temporary ID
        content: newReply,
        image: null,
        created_at: new Date().toISOString(),
        user_id: user.id,
        user: {
          id: user.id,
          username: user.username,
          full_name: user.full_name,
          photo_profile: user.photo_profile,
        },
        thread_id: threadId,
      } as Reply;

      // 🔥 OPTIMISTIC UPDATE: Tambahkan ke state langsung
      setReplies((prev) => [tempReply!, ...prev]);

      let response;

      if (replyImage) {
        // Check if image is too large even after compression
        if (replyImage.size > 2 * 1024 * 1024) {
          // 2MB limit - ROLLBACK OPTIMISTIC UPDATE
          if (tempReply) {
            setReplies((prev) =>
              prev.filter((reply) => reply.id !== tempReply!.id)
            );
          }

          alert(
            "Image is too large even after compression. Please choose a smaller image."
          );
          return;
        }

        console.log("📤 Using base64 image approach");
        response = await replyAPI.createReplyWithImage(
          threadId,
          newReply,
          replyImage
        );
      } else {
        console.log("📤 Using text-only reply");
        response = await replyAPI.createReplyText(threadId, newReply);
      }

      console.log("📨 API Response:", response);

      if (response.ok && response.data) {
        console.log("✅ Reply posted successfully");

        // 🔥 UPDATE DENGAN DATA ASLI DARI SERVER
        if (tempReply) {
          setReplies((prev) => {
            // Hapus temporary reply dan ganti dengan real data
            const filtered = prev.filter((reply) => reply.id !== tempReply!.id);
            return [response.data!, ...filtered];
          });
        }

        // Reset form
        setNewReply("");
        setReplyImage(null);
        setImagePreview(null);

        // Reset file input
        const fileInput = document.getElementById(
          "reply-image"
        ) as HTMLInputElement;
        if (fileInput) fileInput.value = "";
      } else {
        console.error("❌ Failed to post reply:", response.error);

        // 🔥 ROLLBACK OPTIMISTIC UPDATE JIKA GAGAL
        if (tempReply) {
          setReplies((prev) =>
            prev.filter((reply) => reply.id !== tempReply!.id)
          );
        }

        alert(`Failed to post reply: ${response.error}`);
      }
    } catch (err) {
      console.error("💥 Reply creation error:", err);

      // 🔥 ROLLBACK OPTIMISTIC UPDATE JIKA ERROR
      if (tempReply) {
        setReplies((prev) =>
          prev.filter((reply) => reply.id !== tempReply!.id)
        );
      }

      alert(
        "Failed to create reply: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* HEADER */}
        <div className="p-4 border-b border-neutral-800 flex justify-between items-center">
          <h3 className="text-lg font-semibold">Replies</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-xl"
          >
            ×
          </button>
        </div>

        {/* LIST REPLIES */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="text-center text-gray-400">Loading replies...</div>
          ) : replies.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              No replies yet. Be the first to reply!
            </div>
          ) : (
            replies.map((reply) => (
              <div
                key={reply.id}
                className={`flex space-x-3 p-3 rounded-lg ${
                  // 🔥 TAMBAHKAN STYLE UNTUK TEMPORARY REPLY
                  reply.id > 1000000
                    ? "bg-yellow-500/10 border border-yellow-500/30"
                    : "bg-neutral-800"
                }`}
              >
                <img
                  src={
                    reply.user.photo_profile ||
                    `https://i.pravatar.cc/40?u=${reply.user.username}`
                  }
                  alt={reply.user.username}
                  className="w-8 h-8 rounded-full"
                />
                <div className="flex-1">
                  <div className="flex items-baseline space-x-2">
                    <span className="font-semibold text-sm">
                      {reply.user.full_name}
                    </span>
                    <span className="text-xs text-gray-400">
                      @{reply.user.username}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(reply.created_at).toLocaleString()}
                    </span>
                    {/* 🔥 TAMBAHKAN LOADING INDICATOR UNTUK TEMPORARY REPLY */}
                    {reply.id > 1000000 && (
                      <span className="text-xs text-yellow-500 animate-pulse">
                        • Posting...
                      </span>
                    )}
                  </div>
                  <p className="text-gray-200 text-sm mt-1">{reply.content}</p>

                  {/* REPLY IMAGE */}
                  {reply.image && (
                    <div className="mt-2">
                      <img
                        src={getImageUrl(reply.image) || ""}
                        className="rounded-lg max-h-48 max-w-full object-cover"
                        alt="Reply image"
                        onLoad={() =>
                          console.log(
                            "✅ Image loaded:",
                            getImageUrl(reply.image)
                          )
                        }
                        onError={(e) => {
                          console.error(
                            "❌ Image failed to load:",
                            getImageUrl(reply.image)
                          );
                          console.error("❌ Image element:", e.target);
                        }}
                      />
                      {/* 🔥 DEBUG INFO */}
                      <div className="text-xs text-gray-500 mt-1">
                        Image: {reply.image}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* FORM */}
        <div className="p-4 border-t border-neutral-800">
          <form
            onSubmit={handleSubmitReply}
            className="flex flex-col space-y-3"
          >
            <textarea
              value={newReply}
              onChange={(e) => setNewReply(e.target.value)}
              placeholder="Write a reply..."
              className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-green-500 resize-none disabled:opacity-50"
              rows={3}
              disabled={submitting}
            />

            {/* IMAGE PREVIEW */}
            {imagePreview && (
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="preview"
                  className="w-32 h-32 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs disabled:opacity-50"
                  disabled={submitting}
                >
                  ×
                </button>
              </div>
            )}

            <div className="flex justify-between items-center">
              {/* IMAGE UPLOAD BUTTON */}
              <div className="flex gap-2">
                <input
                  id="reply-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={submitting}
                />
                <label
                  htmlFor="reply-image"
                  className={`cursor-pointer px-3 py-1 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                    submitting
                      ? "bg-neutral-600 text-gray-400 cursor-not-allowed"
                      : "bg-neutral-700 hover:bg-neutral-600"
                  }`}
                >
                  📷 Add Image
                </label>
                {imagePreview && (
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="text-red-400 hover:text-red-300 text-sm disabled:opacity-50"
                    disabled={submitting}
                  >
                    Remove
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || (!newReply.trim() && !replyImage)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {submitting ? "Posting..." : "Reply"}
              </button>
            </div>

            {/* 🔥 TAMBAHKAN OPTIMISTIC UPDATE INDICATOR */}
            {submitting && (
              <div className="text-xs text-yellow-500 animate-pulse">
                ⚡ Posting your reply...
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
