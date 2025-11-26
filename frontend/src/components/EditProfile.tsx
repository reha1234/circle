// src/components/EditProfile.tsx
import React, { useState, useRef } from "react";
import type { User } from "../types/User";
import { userAPI } from "../api/user";

interface EditProfileProps {
  user: User;
  onProfileUpdated: (updatedUser: User) => void;
  onClose: () => void;
}

const EditProfile: React.FC<EditProfileProps> = ({
  user,
  onProfileUpdated,
  onClose,
}) => {
  const [formData, setFormData] = useState({
    full_name: user.name,
    bio: user.bio || "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(user.avatar || "");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validasi file type
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }

      // Validasi file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      console.log(
        "📁 [FRONTEND] File selected:",
        file.name,
        file.type,
        file.size
      );
      setSelectedFile(file);
      const objectUrl = URL.createObjectURL(file);
      console.log("🖼️ [FRONTEND] Preview URL created:", objectUrl);
      setPreviewUrl(objectUrl);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append("full_name", formData.full_name);
      submitData.append("bio", formData.bio);

      // DEBUG: Log FormData sebelum append file
      console.log("📦 [FRONTEND] FormData before file:");
      for (const [key, value] of submitData.entries()) {
        console.log(`  ${key}:`, value);
      }

      // Append file jika ada - INI YANG PERLU DIPERBAIKI
      if (selectedFile) {
        submitData.append("avatar", selectedFile); // Field name 'avatar' harus match dengan backend
        console.log(
          "📁 [FRONTEND] File appended to FormData:",
          selectedFile.name
        );

        // DEBUG: Log FormData setelah append file
        console.log("📦 [FRONTEND] FormData after file:");
        for (const [key, value] of submitData.entries()) {
          console.log(`  ${key}:`, value);
        }
      } else {
        console.log("📁 [FRONTEND] No file selected");
      }

      console.log("🟡 [FRONTEND] Calling real API...");

      // PAKAI REAL API CALL
      const response = await userAPI.updateUserProfile(user.id, submitData);
      console.log("✅ [FRONTEND] Real update success:", response);

      if (response.data) {
        // Map response data ke User type
        const updatedUser: User = {
          id: String(response.data.id),
          name: response.data.full_name,
          username: response.data.username,
          email: response.data.email,
          avatar: response.data.photo_profile
            ? `http://localhost:5000${response.data.photo_profile}` // TAMBAHKAN BASE URL
            : "",
          bio: response.data.bio || "",
          followersCount: response.data._count?.followers || 0,
          followingCount: response.data._count?.following || 0,
          postsCount: response.data._count?.threads || 0,
          createdAt: response.data.created_at,
          updatedAt: response.data.updated_at,
        };

        console.log("🔄 [FRONTEND] Updated user:", updatedUser);
        onProfileUpdated(updatedUser);
      }
      onClose();
    } catch (error) {
      console.error("❌ [FRONTEND] Update failed:", error);
      alert("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  // Clear preview URL ketika component unmount
  React.useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-white mb-4">Edit Profile</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Avatar Upload */}
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div
                className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center text-white text-2xl font-bold cursor-pointer overflow-hidden"
                onClick={triggerFileInput}
              >
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-full rounded-full object-cover"
                    onError={(e) => {
                      console.error(
                        "❌ [FRONTEND] Image load error:",
                        previewUrl
                      );
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <span>{user.name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <button
                type="button"
                onClick={triggerFileInput}
                className="absolute -bottom-2 -right-2 bg-green-500 text-white rounded-full p-2 text-sm hover:bg-green-600 transition-colors"
              >
                📷
              </button>
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageSelect}
              accept="image/*"
              className="hidden"
            />

            <p className="text-gray-400 text-sm text-center">
              {selectedFile
                ? `Selected: ${selectedFile.name}`
                : "Click avatar to upload new photo (max 5MB)"}
            </p>
          </div>

          {/* Name Field */}
          <div>
            <label className="block text-gray-400 text-sm mb-2">Name</label>
            <input
              type="text"
              value={formData.full_name}
              onChange={(e) =>
                setFormData({ ...formData, full_name: e.target.value })
              }
              className="w-full p-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white focus:outline-none focus:border-green-500"
              placeholder="Your name"
              required
            />
          </div>

          {/* Bio Field */}
          <div>
            <label className="block text-gray-400 text-sm mb-2">Bio</label>
            <textarea
              value={formData.bio}
              onChange={(e) =>
                setFormData({ ...formData, bio: e.target.value })
              }
              className="w-full p-3 bg-neutral-800 border border-neutral-700 rounded-lg text-white focus:outline-none focus:border-green-500 resize-none"
              placeholder="Tell us about yourself"
              rows={3}
            />
          </div>

          {/* Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-3 bg-neutral-800 text-white rounded-lg hover:bg-neutral-700 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
