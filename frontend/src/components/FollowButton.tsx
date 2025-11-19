import { useState, useEffect } from "react";
import api from "../lib/axios";

export default function FollowButton({ userId }: { userId: number }) {
  const [isFollowed, setIsFollowed] = useState(false);

  const checkFollowStatus = async () => {
    const res = await api.get(`/follow/${userId}/followers`);
    const me = JSON.parse(localStorage.getItem("user")!);

    setIsFollowed(res.data.some((f: any) => f.follower.id === me.id));
  };

  useEffect(() => {
    checkFollowStatus();
  }, []);

  const follow = async () => {
    await api.post(`/follow/${userId}`);
    setIsFollowed(true);
  };

  const unfollow = async () => {
    await api.delete(`/follow/${userId}`);
    setIsFollowed(false);
  };

  if (isFollowed)
    return (
      <button className="bg-gray-300 px-4 py-2 rounded-lg" onClick={unfollow}>
        Unfollow
      </button>
    );

  return (
    <button
      className="bg-blue-600 text-white px-4 py-2 rounded-lg"
      onClick={follow}
    >
      Follow
    </button>
  );
}
