"use server";

import { z } from "zod";
import validater from "validator";
import { redirect } from "next/navigation";

const phoneSchema = z
  .string()
  .trim()
  .refine(
    (phone) => validater.isMobilePhone(phone, "ko-KR"),
    "Wrong phone format",
  );
const codeSchema = z.coerce.number().min(100000).max(999999);

interface ActionState {
  code: boolean;
}

export async function smsLogin(prevState: ActionState, formData: FormData) {
  const phone = formData.get("phone");
  const code = formData.get("code");
  if (!prevState?.code) {
    const result = phoneSchema.safeParse(phone);
    if (!result.success) {
      return {
        code: false,
        error: result.error.flatten(),
      };
    } else {
      return {
        code: true,
      };
    }
  } else {
    const result = codeSchema.safeParse(code);
    if (!result.success) {
      return {
        code: true,
        error: result.error.flatten(),
      };
    } else {
      redirect("/");
    }
  }
}
