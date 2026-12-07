"use client";

import { useOptimistic, useRef, useState } from "react";
import Input from "./input";
import Comment from "./comment";
import Button from "./button";
import { addComment } from "@/app/posts/[id]/actions";

interface CommentData {
  id: number | string;
  payload: string;
  created_at: string;
  user: { username: string; avatar: string | null };
}

interface CommentInputProps {
  postId: number;
  comments: CommentData[];
  currentUser: CommentData["user"];
}

export default function CommentInput({ postId, comments, currentUser }: CommentInputProps) {
  const [optimisticComments, addOptimisticComment] = useOptimistic(
    comments,
    (previous: CommentData[], comment: CommentData) => [...previous, comment],
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");

  const onSubmit = async (formData: FormData) => {
    const comment = formData.get("comment");
    if (typeof comment !== "string" || !comment.trim()) {
      setError("댓글을 입력해 주세요.");
      return;
    }
    setError("");
    addOptimisticComment({
      id: crypto.randomUUID(),
      payload: comment.trim(),
      created_at: new Date().toISOString(),
      user: currentUser,
    });
    try {
      await addComment(postId, comment);
      formRef.current?.reset();
    } catch {
      setError("댓글을 저장하지 못했습니다. 다시 시도해 주세요.");
    }
  };
  return (
    <>
      {optimisticComments.map((comment) => (
        <Comment
          key={comment.id}
          payload={comment.payload}
          created_at={comment.created_at}
          photo={comment.user.avatar}
          username={comment.user.username}
        />
      ))}
    <form
      ref={formRef}
      action={onSubmit}
      className="fixed bottom-0 left-1/2 z-10 flex w-full max-w-screen-sm -translate-x-1/2 items-center gap-3 border-t border-neutral-700 bg-neutral-900 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]"
    >
      <div className="min-w-0 flex-1">
        <Input
          name="comment"
          errors={error ? [error] : []}
          type="text"
          placeholder="댓글 입력"
          required={true}
          className="h-10 w-full rounded-full border border-neutral-600 bg-neutral-800 px-4 py-2 outline-none focus:border-orange-500"
        />
      </div>
      <Button text="작성완료" className="w-auto rounded-full shrink-0 px-4" />
    </form>
    </>
  );
}
