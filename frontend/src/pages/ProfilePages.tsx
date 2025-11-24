import React, { useEffect, useState } from "react";
import CircleLayout from "../components/CircleLayout";
import CircleSidebar from "../components/CircleSidebar";
import CircleRightSidebar from "../components/CircleRightSidebar";
import type { User } from "../types/User";
import { getUserProfile } from "../api/user";
import { useAuth } from "../hooks/useAuth";

const ProfilePages: React.FC = () => {
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      setLoading(true);

      // DEBUG: Cek currentUser structure
      console.log("Current User:", currentUser);

      // Gunakan endpoint getMyProfile untuk user yang login
      // Atau jika mau lihat profile user lain, sesuaikan userId
      const userId = currentUser?.id
        ? String(currentUser.id)
        : "current-user-id";

      console.log("Fetching profile for userId:", userId);
      const response = await getUserProfile(userId);

      // DEBUG: Lihat response structure dari backend
      console.log("Raw API Response:", response);

      // Map field names dari backend ke frontend
      const mappedProfile: User = {
        id: String(response.id),
        name: response.full_name || "User Name", // Map full_name -> name
        username: response.username || "username",
        email: response.email || "",
        avatar: response.photo_profile, // Map photo_profile -> avatar
        bio: response.bio,
        followersCount: response.followers_count || 0,
        followingCount: response.following_count || 0,
        postsCount: response.posts_count || 0,
        createdAt: response.created_at,
        updatedAt: response.updated_at,
      };

      console.log("Mapped Profile:", mappedProfile);
      setProfile(mappedProfile);
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <CircleLayout
        left={<CircleSidebar />}
        center={
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-xl">
            <div className="animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-neutral-700 rounded-full"></div>
                <div className="space-y-2">
                  <div className="h-6 bg-neutral-700 rounded w-32"></div>
                  <div className="h-4 bg-neutral-700 rounded w-24"></div>
                  <div className="flex space-x-4">
                    <div className="h-4 bg-neutral-700 rounded w-16"></div>
                    <div className="h-4 bg-neutral-700 rounded w-16"></div>
                    <div className="h-4 bg-neutral-700 rounded w-16"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
        right={<CircleRightSidebar />}
      />
    );
  }

  return (
    <CircleLayout
      left={<CircleSidebar />}
      center={
        <div className="space-y-6">
          {/* Profile Header dengan Data Real dari Database */}
          <div className="p-6 bg-neutral-900 border border-neutral-800 rounded-xl">
            <div className="flex items-center space-x-4">
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                {profile?.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  profile?.name?.charAt(0).toUpperCase() || "U"
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">
                  {profile?.name || "User Name"}
                </h1>
                <p className="text-gray-400">
                  @{profile?.username || "username"}
                </p>
                {profile?.bio && (
                  <p className="text-gray-300 mt-2 text-sm">{profile.bio}</p>
                )}
                <div className="flex space-x-4 mt-2 text-sm">
                  <span className="text-gray-300">
                    <strong className="text-white">
                      {profile?.followersCount || 0}
                    </strong>{" "}
                    Followers
                  </span>
                  <span className="text-gray-300">
                    <strong className="text-white">
                      {profile?.followingCount || 0}
                    </strong>{" "}
                    Following
                  </span>
                  <span className="text-gray-300">
                    <strong className="text-white">
                      {profile?.postsCount || 0}
                    </strong>{" "}
                    Posts
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="p-4 bg-neutral-900 border border-neutral-800 rounded-xl">
            <h3 className="font-semibold mb-3">User Posts</h3>
            <p className="text-gray-400">User posts will appear here...</p>
          </div>
        </div>
      }
      right={<CircleRightSidebar />}
    />
  );
};

export default ProfilePages;
