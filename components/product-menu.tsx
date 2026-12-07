"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PiListBold } from "react-icons/pi";
import { deleteProduct } from "@/app/products/[id]/actions";
import { useFormStatus } from "react-dom";

const menuItemClassName = "block w-full rounded-md px-3 py-2 text-left text-base hover:bg-neutral-600";

function DeleteButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${menuItemClassName} disabled:opacity-50`}>
      {pending ? "삭제 중…" : "삭제"}
    </button>
  );
}

export default function ProductMenu({ id }: { id: number }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={container} className="relative shrink-0">
      <button type="button" aria-label="상품 관리" aria-expanded={open}
        aria-controls={`product-menu-${id}`} onClick={() => setOpen(!open)}
        className="p-2 text-xl">
        <PiListBold />
      </button>
      {open ? (
        <div id={`product-menu-${id}`} className="absolute right-0 top-full z-10 w-36 rounded-md bg-neutral-700 p-2 shadow-lg">
          <Link href={`/products/${id}/edit`} className={menuItemClassName}>수정</Link>
          <form action={async () => {
            setError("");
            const result = await deleteProduct(String(id));
            if (result) setError(result.error);
          }} onSubmit={(event) => {
            if (!window.confirm("이 상품을 삭제하시겠습니까?")) event.preventDefault();
          }}>
            <DeleteButton />
          </form>
          {error ? <p role="alert" className="text-sm text-red-400">{error}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
