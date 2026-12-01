"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function EmailConflictModal({ email }: { email: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="email-conflict-title"
      aria-describedby="email-conflict-description email-conflict-address"
      onCancel={(event) => {
        event.preventDefault();
        router.replace("/");
      }}
      className="m-auto w-[calc(100%-3rem)] max-w-sm rounded-2xl bg-neutral-800 p-6 text-white backdrop:bg-black/70"
    >
      <h1 id="email-conflict-title" className="text-xl font-semibold">
        이미 가입된 이메일입니다
      </h1>
      <p
        id="email-conflict-description"
        className="mt-3 text-sm text-neutral-300"
      >
        이 깃헙 계정의 이메일로 가입된 계정이 있어요. 기존 계정으로 로그인해
        주세요.
      </p>

      <div className="bg-neutral-500 px-3 py-1.5 rounded-md text-center text-white mt-3 mb-5">
        {email}
      </div>

      <button
        type="button"
        onClick={() => router.replace("/")}
        className="primary-btn h-10 w-full"
        autoFocus
      >
        확인
      </button>
    </dialog>
  );
}
