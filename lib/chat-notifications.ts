export const CHAT_NOTIFICATION_KEY = "chat-unread-rooms";

export function getUnreadRooms(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(CHAT_NOTIFICATION_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function setRoomUnread(roomId: string, unread: boolean) {
  const rooms = new Set(getUnreadRooms());
  if (unread) rooms.add(roomId);
  else rooms.delete(roomId);
  try {
    localStorage.setItem(CHAT_NOTIFICATION_KEY, JSON.stringify(Array.from(rooms)));
  } catch {
    // Keep the current page usable when browser storage is unavailable.
  }
  window.dispatchEvent(new Event("chat-notifications"));
  return Array.from(rooms);
}
