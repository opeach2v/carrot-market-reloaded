"use server";

import db from "@/lib/db";
import getSession from "@/lib/session";
import { revalidateTag } from "next/cache";

export async function likePost(postId: number) {
  const session = await getSession();
  try {
    await db.like.create({
      data: {
        postId,
        userId: session.id!,
      },
    });
    revalidateTag(`like-status-${postId}`);
  } catch {}
}

export async function dislikePost(postId: number) {
  try {
    const session = await getSession();
    await db.like.delete({
      where: {
        id: {
          postId,
          userId: session.id!,
        },
      },
    });
    revalidateTag(`like-status-${postId}`);
  } catch {}
}

export async function addComment(postId: number, comment: string) {
  const session = await getSession();
  if (!session.id) {
    throw new Error("로그인이 필요합니다.");
  }
  const payload = comment.trim();
  if (!Number.isInteger(postId) || postId <= 0 || !payload) {
    throw new Error("올바른 게시글과 댓글 내용이 필요합니다.");
  }
  await db.comment.create({
    data: {
      payload,
      postId,
      userId: session.id,
    },
  });
  revalidateTag(`post-comment-${postId}`);
}
