import { ChatBubbleOvalLeftEllipsisIcon } from "@heroicons/react/24/solid";
import { FaGithub } from "react-icons/fa";
import Link from "next/link";

export default function SocialLogin() {
  return (
    <>
      <div className="w-full bg-neutral-500 h-px" />
      <div className="flex flex-col gap-3">
        <Link
          href="/sms"
          className="primary-btn flex h-10 items-center justify-center gap-3"
        >
          <span>
            <ChatBubbleOvalLeftEllipsisIcon className="h-6 w-6" />
          </span>
          <span>Continue with SMS</span>
        </Link>
        <Link
          href="/github/start"
          className="primary-btn flex h-10 items-center justify-center gap-3"
        >
          <span>
            <FaGithub className="h-6 w-6" />
          </span>
          <span>Continue with Github</span>
        </Link>
      </div>
    </>
  );
}
