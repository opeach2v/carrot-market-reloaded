import getSession from "@/lib/session";
import { redirect } from "next/navigation";
import UsernameModal from "./username-modal";

export default async function GithubUsername() {
  const session = await getSession();
  const pending = session.pendingGithub;
  if (!pending || pending.expiresAt <= Date.now()) {
    redirect("/login");
  }
  return <UsernameModal username={pending.username} />;
}
