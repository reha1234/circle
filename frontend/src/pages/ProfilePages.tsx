import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import FollowButton from "../components/FollowButton";

export default function ProfilePage() {
  const { id } = useParams(); // id user yang sedang dilihat
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    fetch(`http://localhost:4000/api/users/${id}`)
      .then((res) => res.json())
      .then((data) => setProfile(data));
  }, [id]);

  if (!profile) return <div>Loading...</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">{profile.name}</h1>
      <p>@{profile.username}</p>

      {/* 👇 Letakkan tombol Follow di sini */}
      <FollowButton userId={profile.id} />

      <div className="mt-4">
        <p>{profile.bio}</p>
      </div>
    </div>
  );
}
