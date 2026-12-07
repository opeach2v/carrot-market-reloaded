import Image from "next/image";
import { UserIcon } from "@heroicons/react/24/solid";
import { formatToTimeAgo } from "@/lib/utils";

interface CommentProps {
  payload: string;
  created_at: string;
  photo: string | null;
  username: string;
}

export default function Comment({
  payload,
  created_at,
  photo,
  username,
}: CommentProps) {
  return (
    <div className="flex items-start gap-3 py-3">
      <div className="relative size-9 shrink-0 overflow-hidden rounded-full bg-neutral-700">
        {photo ? (
          <Image
            fill
            sizes="32px"
            src={photo}
            alt={`${username} 프로필`}
            className="object-cover"
          />
        ) : (
          <UserIcon
            className="size-full p-1.5 text-neutral-300"
            aria-label={`${username} 프로필`}
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-sm">
          <span className="truncate font-semibold text-white">{username}</span>
          <span className="text-neutral-500" aria-hidden="true">
            ·
          </span>
          <time
            dateTime={created_at.toString()}
            className="shrink-0 text-xs text-neutral-400"
          >
            {formatToTimeAgo(created_at.toString())}
          </time>
        </div>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-neutral-200">
          {payload}
        </p>
        <div className="mt-4 h-px w-16 bg-neutral-300/15" aria-hidden="true" />
      </div>
    </div>
  );
}
