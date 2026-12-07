"use client";

import { useFormStatus } from "react-dom";

interface ButtonProps {
  text: string;
  className?: string;
}

export default function Button({ text, className = "" }: ButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button
      className={`primary-btn h-10 disabled:bg-neutral-400 disabled:text-neutral-300 disabled:cursor-not-allowed ${className}`}
      disabled={pending}
    >
      {pending ? "로딩 중" : text}
    </button>
  );
}
