// src/api/user.ts - FIXED WITH CORRECT ENDPOINTS
import api from "../lib/axios";

export const userAPI = {
  // Get user by ID - ENDPOINT YANG BENAR
  getUserProfile: async (userId: string) => {
    try {
      console.log(`📞 [API] Calling GET /users/profile/user/${userId}`);
      const response = await api.get(`/users/profile/user/${userId}`);
      console.log(`✅ [API] Response:`, response.data);
      return response.data;
    } catch (error) {
      console.error(`❌ [API] Error:`, error);
      throw error;
    }
  },

  // Get current user profile - ENDPOINT YANG BENAR
  getCurrentUser: async () => {
    try {
      console.log("📞 [API] Calling GET /users/profile/me");
      const response = await api.get("/users/profile/me");
      console.log("✅ [API] Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ [API] Error:", error);
      throw error;
    }
  },

  // Get user by username - ENDPOINT YANG BENAR
  getUserByUsername: async (username: string) => {
    try {
      console.log(`📞 [API] Calling GET /users/profile/username/${username}`);
      const response = await api.get(`/users/profile/username/${username}`);
      console.log(`✅ [API] Response:`, response.data);
      return response.data;
    } catch (error) {
      console.error(`❌ [API] Error:`, error);
      throw error;
    }
  },

  // Update profile - ENDPOINT YANG BENAR
  updateUserProfile: async (userId: string, formData: FormData) => {
    try {
      console.log(`📞 [API] Calling PUT /users/profile/me`);
      const response = await api.put("/users/profile/me", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      console.log(`✅ [API] Update response:`, response.data);
      return response.data;
    } catch (error) {
      console.error(`❌ [API] Update error:`, error);
      throw error;
    }
  },

  // ✅ FOLLOW/UNFOLLOW - ENDPOINT YANG BENAR (toggle)
  toggleFollow: async (userId: string) => {
    try {
      console.log(`📞 [API] Calling POST /follow/user/${userId}/toggle`);
      const response = await api.post(`/follow/user/${userId}/toggle`);

      console.log(`✅ [API] Toggle Follow Full Response:`, response.data);
      console.log(`✅ [API] Following status:`, response.data?.data?.following);
      console.log(`✅ [API] Message:`, response.data?.data?.message);

      return response.data;
    } catch (error) {
      console.error(`❌ [API] Toggle Follow Error:`, error);
      throw error;
    }
  },

  // ✅ CHECK FOLLOW STATUS - ENDPOINT YANG BENAR
  checkFollowStatus: async (userId: string) => {
    try {
      console.log(`📞 [API] Calling GET /follow/user/${userId}/check`);
      const response = await api.get(`/follow/user/${userId}/check`);

      console.log(`✅ [API] Check Follow Status Response:`, response.data);
      console.log(`✅ [API] Following status:`, response.data?.following);

      return response.data;
    } catch (error) {
      console.error(`❌ [API] Check Follow Status Error:`, error);
      throw error;
    }
  },

  // ✅ GET ALL USERS
  getAllUsers: async () => {
    try {
      console.log("📞 [API] Calling GET /users");
      const response = await api.get("/users");
      console.log("✅ [API] Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ [API] Error:", error);
      throw error;
    }
  },

  // ✅ GET SUGGESTED USERS
  getSuggestedUsers: async () => {
    try {
      console.log("📞 [API] Calling GET /follow/profile/suggested");
      const response = await api.get("/follow/profile/suggested");
      console.log("✅ [API] Response:", response.data);
      return response.data;
    } catch (error) {
      console.error("❌ [API] Error:", error);
      throw error;
    }
  },
};

// Individual exports
export const {
  getUserProfile,
  getCurrentUser,
  getUserByUsername,
  updateUserProfile,
  toggleFollow,
  checkFollowStatus,
  getAllUsers,
  getSuggestedUsers,
} = userAPI;
