// src/features/posts/ThreadDetail.tsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import type { Thread } from "../../types/Thread";
import type { Reply } from "../../types/Reply";
import { threadAPI } from "../../api/thread";
import { replyAPI } from "../../api/reply";
import { useAuth } from "../../hooks/useAuth";
import { socketService } from "../../services/socket.service";
import type { NewReplyEvent, ReplyDeletedEvent } from "../../types/ReplyEvents";

// Image compression function - FIX PARAMETER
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
        // > 1MB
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

export default function ThreadDetail() {
  const { threadId } = useParams<{ threadId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [thread, setThread] = useState<Thread | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [newReply, setNewReply] = useState("");
  const [replyImage, setReplyImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ==========================
  // 🔥 FUNCTION FIX IMAGE URL
  // ==========================
  const getImageUrl = (imagePath: string | null | undefined) => {
    if (!imagePath) return null;
    if (imagePath.startsWith("http")) return imagePath;
    return `http://localhost:5000/uploads/${imagePath}`;
  };

  // ==========================
  // 🔥 LOAD THREAD + REPLIES
  // ==========================
  useEffect(() => {
    if (!threadId) return;

    const loadThreadDetail = async () => {
      try {
        setLoading(true);
        setError(null);

        const threadResponse = await threadAPI.getThreadById(
          parseInt(threadId)
        );
        const repliesResponse = await replyAPI.getRepliesByThread(
          parseInt(threadId)
        );

        if (threadResponse.ok && threadResponse.data) {
          const data = threadResponse.data;
          setThread(data);
        } else {
          setError("Thread not found");
        }

        if (repliesResponse.ok) {
          setReplies(repliesResponse.data);
        }
      } catch (err) {
        console.error("Error loading thread:", err);
        setError("Failed to load thread");
      } finally {
        setLoading(false);
      }
    };

    loadThreadDetail();
  }, [threadId]);

  // ==========================
  // 🔥 WEBSOCKET LISTENER
  // ==========================
  useEffect(() => {
    if (!threadId) return;

    const handleNewReply = (data: NewReplyEvent) => {
      if (data.threadId === parseInt(threadId)) {
        setReplies((prev) => {
          if (prev.some((r) => r.id === data.reply.id)) return prev;
          return [...prev, data.reply];
        });

        // Update thread replies count
        setThread((prev) => {
          if (!prev) return null;

          return {
            ...prev,
            _count: {
              ...prev._count,
              replies: (prev._count?.replies || 0) + 1,
              likes: prev._count?.likes || 0,
            },
          };
        });
      }
    };

    const handleReplyDeleted = (data: ReplyDeletedEvent) => {
      if (data.threadId === parseInt(threadId)) {
        setReplies((prev) => prev.filter((r) => r.id !== data.replyId));

        // Update thread replies count
        setThread((prev) => {
          if (!prev) return null;

          return {
            ...prev,
            _count: {
              ...prev._count,
              replies: Math.max(0, (prev._count?.replies || 1) - 1),
              likes: prev._count?.likes || 0,
            },
          };
        });
      }
    };

    socketService.onNewReply(handleNewReply);
    socketService.onReplyDeleted(handleReplyDeleted);

    return () => {
      socketService.offNewReply(handleNewReply);
      socketService.offReplyDeleted(handleReplyDeleted);
    };
  }, [threadId]);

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
  // 🔥 SUBMIT REPLY - FIXED VERSION
  // ==========================
  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newReply.trim() && !replyImage) || !user || !threadId) return;

    // 🔥 PINDAHKAN TEMP REPLY KE LUAR TRY BLOCK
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
        thread_id: parseInt(threadId),
      } as Reply;

      // 🔥 OPTIMISTIC UPDATE: Tambahkan ke state langsung
      setReplies((prev) => [tempReply!, ...prev]);

      // 🔥 OPTIMISTIC UPDATE: Update reply count
      setThread((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          _count: {
            ...prev._count,
            replies: (prev._count?.replies || 0) + 1,
            likes: prev._count?.likes || 0,
          },
        };
      });

      let response;

      if (replyImage) {
        // Check if image is too large even after compression
        if (replyImage.size > 2 * 1024 * 1024) {
          // 2MB limit - ROLLBACK OPTIMISTIC UPDATE
          if (tempReply) {
            setReplies((prev) =>
              prev.filter((reply) => reply.id !== tempReply!.id)
            );
            setThread((prev) => {
              if (!prev) return null;
              return {
                ...prev,
                _count: {
                  ...prev._count,
                  replies: Math.max(0, (prev._count?.replies || 1) - 1),
                  likes: prev._count?.likes || 0,
                },
              };
            });
          }

          alert(
            "Image is too large even after compression. Please choose a smaller image."
          );
          return;
        }

        console.log("📤 Using base64 image approach");
        response = await replyAPI.createReplyWithImage(
          parseInt(threadId),
          newReply,
          replyImage
        );
      } else {
        console.log("📤 Using text-only reply");
        response = await replyAPI.createReplyText(parseInt(threadId), newReply);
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
          setThread((prev) => {
            if (!prev) return null;
            return {
              ...prev,
              _count: {
                ...prev._count,
                replies: Math.max(0, (prev._count?.replies || 1) - 1),
                likes: prev._count?.likes || 0,
              },
            };
          });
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
        setThread((prev) => {
          if (!prev) return null;
          return {
            ...prev,
            _count: {
              ...prev._count,
              replies: Math.max(0, (prev._count?.replies || 1) - 1),
              likes: prev._count?.likes || 0,
            },
          };
        });
      }

      alert(
        "Failed to create reply: " +
          (err instanceof Error ? err.message : "Unknown error")
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================
  // 🔥 UI
  // ==========================

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center text-white">
        Loading thread...
      </div>
    );
  }

  if (error || !thread) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="text-white text-center">
          <h2 className="text-xl font-semibold">Thread Not Found</h2>
          <p className="text-gray-400">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 bg-green-600 px-6 py-2 rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="min-h-screen bg-neutral-950 text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="container mx-auto max-w-2xl py-6 px-4">
        {/* Back Button */}
        <div className="flex items-center mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-400 hover:text-white mr-4"
          >
            ← Back
          </button>
          <h1 className="text-2xl font-bold">Thread</h1>
        </div>

        {/* MAIN THREAD CARD */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 mb-6">
          <div className="flex gap-3 mb-4">
            <img
              src={
                thread.user?.photo_profile ||
                `https://i.pravatar.cc/50?u=${thread.user?.username}`
              }
              className="w-12 h-12 rounded-full"
              alt="Profile"
            />
            <div className="flex-1">
              <div className="font-semibold text-lg">
                {thread.user?.full_name}
              </div>
              <div className="text-gray-400">@{thread.user?.username}</div>
            </div>
            <div className="text-sm text-gray-500">
              {new Date(thread.created_at).toLocaleString()}
            </div>
          </div>

          <p className="text-gray-200 text-lg whitespace-pre-wrap mb-4">
            {thread.content}
          </p>

          {/* THREAD IMAGE */}
          {thread.image && (
            <div className="mb-4">
              <img
                src={getImageUrl(thread.image) || ""}
                className="rounded-xl max-h-96 w-full object-cover"
                alt="Thread image"
              />
            </div>
          )}

          {/* STATS */}
          <div className="flex gap-6 text-sm text-gray-400 pt-4 border-t border-neutral-800">
            <span>❤️ {thread._count?.likes || 0} likes</span>
            <span>💬 {thread._count?.replies || 0} replies</span>
          </div>
        </div>

        {/* REPLY FORM */}
        {user && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 mb-6">
            <form onSubmit={handleSubmitReply} className="flex gap-3">
              <img
                src={
                  user.photo_profile ||
                  `https://i.pravatar.cc/40?u=${user.username}`
                }
                className="w-10 h-10 rounded-full"
                alt="Your profile"
              />
              <div className="flex-1">
                <textarea
                  value={newReply}
                  onChange={(e) => setNewReply(e.target.value)}
                  placeholder="Write a reply..."
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-3 placeholder-gray-500 resize-none focus:outline-none focus:border-green-500"
                  rows={3}
                />

                {/* IMAGE PREVIEW */}
                {imagePreview && (
                  <div className="mt-3 relative inline-block">
                    <img
                      src={imagePreview}
                      className="rounded-lg max-h-48 max-w-full object-cover"
                      alt="Preview"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                )}

                <div className="flex justify-between items-center mt-3">
                  {/* IMAGE UPLOAD BUTTON */}
                  <div className="flex gap-2">
                    <input
                      type="file"
                      id="reply-image"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="reply-image"
                      className="cursor-pointer bg-neutral-700 hover:bg-neutral-600 px-4 py-2 rounded-lg text-sm transition-colors flex items-center gap-2"
                    >
                      📷 Add Image
                    </label>
                    {imagePreview && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>

                  {/* SUBMIT BUTTON */}
                  <button
                    type="submit"
                    disabled={submitting || (!newReply.trim() && !replyImage)}
                    className="bg-green-600 hover:bg-green-700 px-6 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {submitting ? "Posting..." : "Reply"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* REPLIES */}
        <h3 className="text-lg font-semibold mb-4">
          Replies ({replies.length})
        </h3>

        {replies.length === 0 ? (
          <div className="text-center text-gray-400 py-8 bg-neutral-900 border border-neutral-800 rounded-xl">
            💬 No replies yet
          </div>
        ) : (
          replies.map((reply) => (
            <div
              key={reply.id}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 mb-4"
            >
              <div className="flex gap-3">
                <img
                  src={
                    reply.user.photo_profile ||
                    `https://i.pravatar.cc/40?u=${reply.user.username}`
                  }
                  className="w-10 h-10 rounded-full"
                  alt="Profile"
                />
                <div className="flex-1">
                  <div className="flex gap-2 items-baseline">
                    <span className="font-semibold">
                      {reply.user.full_name}
                    </span>
                    <span className="text-sm text-gray-400">
                      @{reply.user.username}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(reply.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-gray-200 mb-2">{reply.content}</p>

                  {/* REPLY IMAGE */}
                  {reply.image && (
                    <div className="mt-2">
                      <img
                        src={getImageUrl(reply.image) || ""}
                        className="rounded-lg max-h-64 w-auto object-cover"
                        alt="Reply image"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
