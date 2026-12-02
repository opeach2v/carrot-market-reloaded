"use client";

import Button from "@/components/button";
import Input from "@/components/input";
import { useFormState } from "react-dom";
import { useEffect, useState } from "react";
import { smsLogin } from "./actions";

const initalState = { code: false, error: undefined };

export default function SMSLogin() {
  const [state, dispatch] = useFormState(smsLogin, initalState);
  const [toastCode, setToastCode] = useState<string | null>(null);
  const verificationCode = state?.verificationCode;

  useEffect(() => {
    if (!verificationCode) return;

    setToastCode(verificationCode);
    const timeout = window.setTimeout(() => setToastCode(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [verificationCode]);

  return (
    <div className="flex flex-col gap-10 py-8 px-6">
      <div role="status" aria-live="polite" aria-atomic="true">
        {toastCode && (
          <div className="fixed right-4 top-4 z-50 max-w-[calc(100vw-2rem)] rounded-xl border border-orange-400/30 bg-neutral-800 px-5 py-4 text-white shadow-xl">
            코드는{" "}
            <span className="font-bold text-orange-400">{toastCode}</span>입니다
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2 *:font-medium">
        <h1 className="text-2xl">SMS Login</h1>
        <h2 className="text-xl">Verify your phone number</h2>
      </div>
      <form action={dispatch} className="flex flex-col gap-3">
        {state?.code ? (
          <Input
            name="code"
            type="number"
            placeholder="Verification Code"
            min={100000}
            max={999999}
            required
            errors={state.error?.formErrors ?? []}
          />
        ) : (
          <Input
            name="phone"
            type="text"
            placeholder="Phone Number"
            required
            errors={state.error?.formErrors ?? []}
          />
        )}
        <Button text={state?.code ? "Verify Code" : "Send Verification SMS"} />
      </form>
    </div>
  );
}
