"use client";

import Button from "@/components/button";
import Input from "@/components/input";
import { useFormState } from "react-dom";
import { smsLogin } from "./actions";

const initalState = { code: false, error: undefined };

export default function SMSLogin() {
  const [state, dispatch] = useFormState(smsLogin, initalState);

  return (
    <div className="flex flex-col gap-10 py-8 px-6">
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
        <Button text={state.code ? "Verify Code" : "Send Verification SMS"} />
      </form>
    </div>
  );
}
