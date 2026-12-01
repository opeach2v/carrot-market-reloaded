import {
  getGithubAccessToken,
  getGithubProfile,
  getGithubPrimaryEmail,
} from "@/lib/github-api";
import {
  createGithubUser,
  findUserByEmail,
  findUserByGithubId,
  findUserByUsername,
  isUniqueConstraintError,
} from "@/lib/users";
import getSession, { getUserFromSessionSave } from "@/lib/session";
import { redirect } from "next/navigation";

export async function redirectGithubEmailConflict(email: string): Promise<never> {
  const session = await getSession();
  delete session.pendingGithub;
  session.githubEmailConflict = { email, expiresAt: Date.now() + 15 * 60 * 1000 };
  await session.save();
  redirect("/github/email-conflict");
}

export async function completeGithubLogin(code: string) {
  const accessToken = await getGithubAccessToken(code);
  const profile = await getGithubProfile(accessToken);
  const { id, avatar_url, login } = profile;
  const user = await findUserByGithubId(String(id));

  if (user) {
    await getUserFromSessionSave(user.id);
    return redirect("/profile");
  }

  const email = await getGithubPrimaryEmail(accessToken);
  if (email && await findUserByEmail(email)) {
    return redirectGithubEmailConflict(email);
  }

  const session = await getSession();
  session.pendingGithub = {
    id: String(id),
    username: login,
    avatar: avatar_url,
    email,
    expiresAt: Date.now() + 15 * 60 * 1000,
  };
  const usernameExists = await findUserByUsername(login);
  if (usernameExists) {
    await session.save();
    return redirect("/github/username");
  }

  let newUser;
  try {
    newUser = await createGithubUser(session.pendingGithub);
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      if (email && await findUserByEmail(email)) {
        return redirectGithubEmailConflict(email);
      }
      await session.save();
      return redirect("/github/username");
    }
    throw error;
  }
  await getUserFromSessionSave(newUser.id);
  return redirect("/profile");
}
