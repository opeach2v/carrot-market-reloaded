"use client";

import { InitialChatMessages } from "@/app/chats/[id]/page";
import { formatToTimeAgo } from "@/lib/utils";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { UserIcon } from "@heroicons/react/24/solid";
import { ArrowUpCircleIcon } from "@heroicons/react/24/solid";
import { createClient, RealtimeChannel } from "@supabase/supabase-js";
import { saveMessage } from "@/app/chats/[id]/actions";
import { setRoomUnread } from "@/lib/chat-notifications";

interface ChatMessagesListProps {
  initialMessages: InitialChatMessages;
  userId: number;
  username: string;
  avatar: string | null;
  chatRoomId: string;
}

export default function ChatMessagesList({
  initialMessages,
  userId,
  username,
  avatar,
  chatRoomId,
}: ChatMessagesListProps) {
  const [messages, setMessages] = useState(initialMessages);
  const [message, setMessage] = useState("");
  const channel = useRef<RealtimeChannel>();
  useEffect(() => {
    setRoomUnread(chatRoomId, false);
  }, [chatRoomId]);
  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const {
      target: { value },
    } = event;
    setMessage(value);
  };
  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const newMessage: InitialChatMessages[number] = {
      id: Date.now(),
      payload: message,
      created_at: new Date(),
      userId,
      user: { username, avatar },
    };
    setMessages((prevMsgs) => [...prevMsgs, newMessage]);
    const savedMessage = await saveMessage(message, chatRoomId);
    await channel.current?.send({
      type: "broadcast",
      event: "message",
      payload: { ...newMessage, id: savedMessage.id },
    });
    setMessage("");
  };

  useEffect(() => {
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLIC_KEY!,
    );
    channel.current = client.channel(`room-${chatRoomId}`);
    channel.current
      .on("broadcast", { event: "message" }, (payload) => {
        const receivedMessage = payload.payload;
        setMessages((prevMsgs) => [
          ...prevMsgs,
          {
            ...receivedMessage,
            created_at: new Date(receivedMessage.created_at),
          },
        ]);
      })
      .subscribe();

    return () => {
      channel.current?.unsubscribe();
    };
  }, [chatRoomId]);

  return (
    <div className="p-5 flex flex-col gap-5 min-h-screen justify-end">
      {messages.map((m) => (
        <div
          key={m.id}
          className={`flex gap-2 items-start ${m.userId === userId ? "justify-end" : ""}`}
        >
          {m.userId !== userId &&
            (m.user?.avatar ? (
              <Image
                src={m.user.avatar}
                alt={m.user.username}
                width={32}
                height={32}
                className="size-8 shrink-0 rounded-full object-cover"
              />
            ) : (
              <UserIcon
                className="size-8 shrink-0 rounded-full bg-neutral-700 p-1.5 text-neutral-300"
                aria-label={`${m.user?.username ?? "사용자"} 프로필`}
              />
            ))}
          <div
            className={`flex flex-col gap-1 ${m.userId === userId ? "items-end" : ""}`}
          >
            <span
              className={`${m.userId === userId ? "bg-neutral-500" : "bg-orange-500"} p-2.5 rounded-md`}
            >
              {m.payload}
            </span>
            <span className="text-xs">
              {formatToTimeAgo(m.created_at.toString())}
            </span>
          </div>
        </div>
      ))}
      <form className="flex relative" onSubmit={onSubmit}>
        <input
          required
          onChange={onChange}
          value={message}
          className="bg-transparent rounded-full w-full h-10 focus:outline-none px-5 ring-2 focus:ring-4 transition ring-neutral-200 focus:ring-neutral-50 border-none placeholder:text-neutral-400"
          type="text"
          name="message"
          placeholder="Write a message..."
        />
        <button className="absolute right-0">
          <ArrowUpCircleIcon className="size-10 text-orange-500 transition-colors hover:text-orange-300" />
        </button>
      </form>
    </div>
  );
}
