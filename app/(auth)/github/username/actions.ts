"use server";

import {
  createGithubUser,
  findUserByEmail,
  findUserByGithubId,
  isUniqueConstraintError,
} from "@/lib/users";
import { redirectGithubEmailConflict } from "@/lib/github";
import getSession, { getUserFromSessionSave } from "@/lib/session";
import { redirect } from "next/navigation";
import { z } from "zod";

const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "사용자명은 3자 이상 입력해 주세요.")
  .max(15, "사용자명은 15자 이하로 입력해 주세요.");

export async function completeGithubSignup(
  _previousState: { errors: string[] },
  formData: FormData,
) {
  const session = await getSession();
  const pending = session.pendingGithub;
  if (!pending || pending.expiresAt <= Date.now()) {
    delete session.pendingGithub;
    await session.save();
    redirect("/github/start");
  }

  const result = usernameSchema.safeParse(formData.get("username"));
  if (!result.success) {
    return { errors: result.error.issues.map((issue) => issue.message) };
  }

  const existingUser = await findUserByGithubId(pending.id);
  if (existingUser) {
    await getUserFromSessionSave(existingUser.id);
    redirect("/profile");
  }

  let user;
  try {
    user = await createGithubUser({ ...pending, username: result.data });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      if (pending.email && await findUserByEmail(pending.email)) {
        return redirectGithubEmailConflict(pending.email);
      }
      return {
        errors: ["이미 사용 중인 사용자명입니다. 다른 이름을 입력해 주세요."],
      };
    }
    throw error;
  }
  await getUserFromSessionSave(user.id);
  redirect("/profile");
}
