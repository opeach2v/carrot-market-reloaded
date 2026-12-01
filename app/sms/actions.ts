"use server";

import crypto from "crypto";
import { z } from "zod";
import { readFormFields } from "@/lib/form";
import validater from "validator";
import { redirect } from "next/navigation";
import db from "@/lib/db";
import { getUserFromSessionSave } from "@/lib/session";

const phoneSchema = z
  .string()
  .trim()
  .refine(
    (phone) => validater.isMobilePhone(phone, "ko-KR"),
    "Wrong phone format",
  );

async function codeExists(code: number) {
  const exists = await db.sMSCode.findUnique({
    where: {
      code: code.toString(),
    },
    select: {
      id: true,
    },
  });
  return Boolean(exists);
}

const codeSchema = z.coerce
  .number()
  .min(100000)
  .max(999999)
  .refine(codeExists, "이 코드는 유효하지 않습니다.");

interface ActionState {
  code: boolean;
  verificationCode?: string;
  error?: { formErrors: string[]; fieldErrors: Record<string, string[] | undefined> };
}

async function createCode() {
  const code = crypto.randomInt(100000, 999999).toString();
  const exists = await db.sMSCode.findUnique({
    where: {
      code,
    },
    select: {
      id: true,
    },
  });

  if (exists) {
    return createCode();
  } else {
    return code;
  }
}

export async function smsLogin(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const { phone, code } = readFormFields(formData, ["phone", "code"]);
  if (!prevState?.code) {
    const result = phoneSchema.safeParse(phone);
    if (!result.success) {
      return {
        code: false,
        error: result.error.flatten(),
      };
    } else {
      await db.sMSCode.deleteMany({
        where: {
          user: {
            phone: result.data,
          },
        },
      });
      const code = await createCode();
      await db.sMSCode.create({
        data: {
          code,
          user: {
            connectOrCreate: {
              where: {
                phone: result.data,
              },
              create: {
                username: crypto.randomBytes(8).toString("hex"),
                phone: result.data,
              },
            },
          },
        },
      });

      return {
        code: true,
        verificationCode: code,
      };
    }
  } else {
    const result = await codeSchema.safeParseAsync(code);
    if (!result.success) {
      return {
        code: true,
        error: result.error.flatten(),
      };
    } else {
      const code = await db.sMSCode.findUnique({
        where: {
          code: result.data.toString(),
        },
        select: {
          id: true,
          userId: true,
        },
      });
      if (code) {
        await getUserFromSessionSave(code.userId);
        await db.sMSCode.delete({
          where: {
            id: code.id,
          },
        });
        redirect("/profile");
      }
      return {
        code: true,
        error: { formErrors: ["이 코드는 유효하지 않습니다."], fieldErrors: {} },
      };
    }
  }
}
