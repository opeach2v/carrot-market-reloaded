import db from "@/lib/db";
import { Prisma } from "@prisma/client";

export function findUserByEmail(email: string) {
  return db.user.findUnique({ where: { email }, select: { id: true } });
}

export function findUserByUsername(username: string) {
  return db.user.findUnique({ where: { username }, select: { id: true } });
}

export function findUserByGithubId(githubId: string) {
  return db.user.findUnique({
    where: { github_id: githubId },
    select: { id: true },
  });
}

export function createGithubUser(profile: {
  id: string;
  username: string;
  avatar: string;
  email?: string | null;
}) {
  return db.user.create({
    data: {
      github_id: profile.id,
      username: profile.username,
      avatar: profile.avatar,
      email: profile.email,
    },
    select: { id: true },
  });
}

export function isUniqueConstraintError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}
