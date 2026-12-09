"use server";

import db from "@/lib/db";
import getSession from "@/lib/session";
import { revalidatePath } from "next/cache";

async function requireMember(chatRoomId: string) {
  const session = await getSession();
  if (!session.id) throw new Error("로그인이 필요합니다.");
  const room = await db.chatRoom.findFirst({
    where: { id: chatRoomId, users: { some: { id: session.id } } },
    select: { id: true },
  });
  if (!room) throw new Error("채팅방에 접근할 수 없습니다.");
  return session.id;
}

export async function saveMessage(payload: string, chatRoomId: string) {
  const userId = await requireMember(chatRoomId);
  const message = await db.message.create({
    data: {
      payload,
      chatRoomId,
      userId,
    },
    select: {
      id: true,
    },
  });
  revalidatePath("/chats");
  return message;
}
