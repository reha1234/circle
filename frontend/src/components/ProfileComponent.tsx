import { useAuth } from "../hooks/useAuth";

const ProfileComponent = () => {
  const { user, token, logout, isLoading } = useAuth();

  if (isLoading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="profile">
        <h2>Profile</h2>
        <p>Please log in to see your profile</p>
      </div>
    );
  }

  return (
    <div className="profile">
      <h2>User Profile</h2>
      <div className="profile-info">
        <p>
          <strong>ID:</strong> {user.id}
        </p>
        <p>
          <strong>Username:</strong> {user.username}
        </p>
        <p>
          <strong>Email:</strong> {user.email}
        </p>
        <p>
          <strong>Token:</strong>{" "}
          {token ? `${token.substring(0, 20)}...` : "No token"}
        </p>
      </div>
      <button onClick={logout} className="logout-btn">
        Logout
      </button>
    </div>
  );
};

export default ProfileComponent;
