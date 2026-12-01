import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

interface SessionContent {
  id?: number;
  githubEmailConflict?: { email: string; expiresAt: number };
  pendingGithub?: {
    id: string;
    username: string;
    avatar: string;
    email?: string | null;
    expiresAt: number;
  };
}

export default async function getSession() {
  return getIronSession<SessionContent>(await cookies(), {
    cookieName: "delicious-karrot",
    password: process.env.COOKIE_PASSWORD!,
  });
}

export async function getUserFromSessionSave(userId: number) {
  const session = await getSession();
  session.id = userId;
  await session.save();
}
