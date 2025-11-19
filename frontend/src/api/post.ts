export async function getFollowingFeed(token: string) {
  const res = await fetch("http://localhost:5000/api/posts/following", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.json();
}
