import ChatRoomList from "@/components/chat-room-list";
import db from "@/lib/db";
import getSession from "@/lib/session";
import { redirect } from "next/navigation";

export const metadata = {
  title: "채팅",
};

async function getChatRooms(userId: number) {
  const rooms = await db.chatRoom.findMany({
    where: { users: { some: { id: userId } } },
    select: {
      id: true,
      created_at: true,
      users: {
        where: { id: { not: userId } },
        select: { id: true, username: true, avatar: true },
      },
      messages: {
        orderBy: [{ created_at: "desc" }, { id: "desc" }],
        take: 1,
        select: { payload: true, created_at: true },
      },
    },
  });

  return rooms.sort((a, b) => {
    const aTime = a.messages[0]?.created_at ?? a.created_at;
    const bTime = b.messages[0]?.created_at ?? b.created_at;
    return bTime.getTime() - aTime.getTime();
  });
}

export type ChatRooms = Awaited<ReturnType<typeof getChatRooms>>;

export default async function Chat() {
  const session = await getSession();
  if (!session.id) redirect("/login");
  const rooms = await getChatRooms(session.id);

  return (
    <div className="px-5 pb-24">
      <h1 className="py-5 text-xl font-semibold">채팅</h1>
      <ChatRoomList rooms={rooms} userId={session.id} />
    </div>
  );
}
