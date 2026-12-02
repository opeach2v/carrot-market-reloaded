"use client";

import { useEffect, useRef } from "react";
import { useFormState } from "react-dom";
import Link from "next/link";
import Button from "@/components/button";
import Input from "@/components/input";
import { completeGithubSignup } from "./actions";

export default function UsernameModal({ username }: { username: string }) {
  const [state, action] = useFormState(completeGithubSignup, { errors: [] });
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="username-title"
      aria-describedby="username-description"
      onCancel={(event) => event.preventDefault()}
      className="m-auto w-[calc(100%-3rem)] max-w-sm rounded-2xl bg-neutral-800 p-6 text-white backdrop:bg-black/70"
    >
      <h1 id="username-title" className="text-xl font-semibold">
        사용자명을 변경해 주세요
      </h1>
      <p
        id="username-description"
        className="mt-3 mb-6 text-sm text-neutral-300"
      >
        깃헙 사용자명 <strong>{username}</strong>은 이미 사용 중이에요. 가입에
        사용할 다른 이름을 입력해 주세요.
      </p>
      <form action={action} className="flex flex-col gap-4">
        <label htmlFor="github-username">새 사용자명</label>
        <Input
          id="github-username"
          name="username"
          type="text"
          placeholder="새 사용자명 (3~15자)"
          defaultValue={username}
          minLength={3}
          maxLength={15}
          autoComplete="username"
          autoFocus
          required
          errors={state?.errors || []}
        />
        <Button text="가입 완료" />
        <Link href="/login" className="text-center text-sm text-neutral-400">
          취소하고 로그인으로 돌아가기
        </Link>
      </form>
    </dialog>
  );
}
