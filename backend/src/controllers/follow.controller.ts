import { Request, Response } from "express";
import { prisma } from "../lib/prisma";

export const followUser = async (req: Request, res: Response) => {
  const followerId = req.user!.id;
  const followingId = Number(req.params.userId);

  if (followerId === followingId)
    return res.status(400).json({ message: "You cannot follow yourself" });

  const exist = await prisma.follow.findFirst({
    where: { follower_id: followerId, following_id: followingId },
  });

  if (exist) return res.json({ message: "Already following" });

  const follow = await prisma.follow.create({
    data: {
      follower_id: followerId,
      following_id: followingId,
    },
  });

  res.json(follow);
};

export const unfollowUser = async (req: Request, res: Response) => {
  const followerId = req.user!.id;
  const followingId = Number(req.params.userId);

  await prisma.follow.deleteMany({
    where: { follower_id: followerId, following_id: followingId },
  });

  res.json({ message: "Unfollowed" });
};

export const getFollowers = async (req: Request, res: Response) => {
  const userId = Number(req.params.userId);

  const followers = await prisma.follow.findMany({
    where: { following_id: userId },
    include: { follower: true },
  });

  res.json(followers);
};

export const getFollowing = async (req: Request, res: Response) => {
  const userId = Number(req.params.userId);

  const following = await prisma.follow.findMany({
    where: { follower_id: userId },
    include: { following: true },
  });

  res.json(following);
};
