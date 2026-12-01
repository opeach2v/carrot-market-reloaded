"use server";

import db from "@/lib/db";
import { readFormFields } from "@/lib/form";
import { findUserByEmail } from "@/lib/users";
import { z } from "zod";
import bcrypt from "bcrypt";
import { getUserFromSessionSave } from "@/lib/session";
import { redirect } from "next/navigation";

const checkEmailExists = async (email: string) => Boolean(await findUserByEmail(email));

const formSchema = z.object({
  email: z
    .string()
    .email()
    .toLowerCase()
    .refine(checkEmailExists, "이 이메일을 사용하는 계정이 존재하지 않습니다"),
  password: z.string(),
});

export async function login(_previousState: unknown, formData: FormData) {
  const data = readFormFields(formData, ["email", "password"]);

  const result = await formSchema.safeParseAsync(data);
  if (!result.success) {
    return result.error.flatten();
  } else {
    const user = await db.user.findUnique({
      where: {
        email: result.data.email,
      },
      select: {
        id: true,
        password: true,
      },
    });
    const ok = await bcrypt.compare(result.data.password, user!.password ?? "");
    if (ok) {
      await getUserFromSessionSave(user!.id);
      redirect("/profile");
    } else {
      return {
        fieldErrors: {
          password: ["잘못된 비밀번호입니다"],
          email: [],
        },
      };
    }
  }
}
