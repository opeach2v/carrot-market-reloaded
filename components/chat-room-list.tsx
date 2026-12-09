"use client";

import type { ChatRooms } from "@/app/(tab)/chats/page";
import { formatToTimeAgo } from "@/lib/utils";
import { ChatBubbleLeftRightIcon, UserIcon } from "@heroicons/react/24/solid";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getUnreadRooms, setRoomUnread } from "@/lib/chat-notifications";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

export default function ChatRoomList({ rooms, userId }: { rooms: ChatRooms; userId: number }) {
  const router = useRouter();
  const [unreadRooms, setUnreadRooms] = useState<string[]>([]);
  const roomIds = JSON.stringify(rooms.map((room) => room.id).sort());

  useEffect(() => {
    const syncUnread = () => setUnreadRooms(getUnreadRooms());
    syncUnread();
    window.addEventListener("storage", syncUnread);
    window.addEventListener("chat-notifications", syncUnread);
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLIC_KEY!,
    );
    let refreshTimer: ReturnType<typeof setTimeout> | undefined;
    const refresh = () => {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => router.refresh(), 100);
    };
    const ids: string[] = JSON.parse(roomIds);
    const channels = ids.map((id) =>
      client
        .channel(`room-${id}`)
        .on("broadcast", { event: "message" }, ({ payload }) => {
          if (payload.userId !== userId) {
            setUnreadRooms(setRoomUnread(id, true));
          }
          refresh();
        })
        .subscribe((status) => {
          // Catch up on messages missed while connecting or reconnecting.
          if (status === "SUBSCRIBED") refresh();
        }),
    );
    window.addEventListener("focus", refresh);

    return () => {
      clearTimeout(refreshTimer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", syncUnread);
      window.removeEventListener("chat-notifications", syncUnread);
      channels.forEach((channel) => void client.removeChannel(channel));
    };
  }, [roomIds, router, userId]);

  if (rooms.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-neutral-400">
        <ChatBubbleLeftRightIcon className="size-12" aria-hidden="true" />
        <p>아직 대화가 없어요.</p>
        <p className="text-sm">관심 있는 상품에서 채팅을 시작해 보세요.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-neutral-700">
      {rooms.map((room) => {
        const user = room.users[0];
        const message = room.messages[0];
        const lastActivity = message?.created_at ?? room.created_at;

        return (
          <li key={room.id}>
            <Link
              href={`/chats/${room.id}`}
              onClick={() => setUnreadRooms(setRoomUnread(room.id, false))}
              className="flex items-center gap-4 rounded-md py-5 transition-colors hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500"
            >
              {user?.avatar ? (
                <Image
                  src={user.avatar}
                  alt={`${user.username} 프로필`}
                  width={56}
                  height={56}
                  className="size-14 shrink-0 rounded-full object-cover"
                />
              ) : (
                <UserIcon
                  className="size-14 shrink-0 rounded-full bg-neutral-700 p-3 text-neutral-300"
                  aria-label="기본 프로필"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <h2 className="min-w-0 flex-1 truncate font-semibold text-white">
                    {user?.username ?? "알 수 없는 사용자"}
                  </h2>
                  <time
                    dateTime={lastActivity.toISOString()}
                    className="shrink-0 text-xs text-neutral-400"
                  >
                    {formatToTimeAgo(lastActivity.toISOString())}
                  </time>
                </div>
                <div className="mt-1 flex items-center gap-3">
                  <p className="min-w-0 flex-1 truncate text-sm font-semibold text-neutral-400">
                    {message?.payload ?? "첫 메시지를 보내보세요."}
                  </p>
                  {unreadRooms.includes(room.id) && (
                    <span className="size-2.5 shrink-0 rounded-full bg-red-500" role="status" aria-label="새 메시지 있음" />
                  )}
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
