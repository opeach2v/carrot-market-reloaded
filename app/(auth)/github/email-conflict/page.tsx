import getSession from "@/lib/session";
import { redirect } from "next/navigation";
import EmailConflictModal from "./email-conflict-modal";

export default async function GithubEmailConflict() {
  const session = await getSession();
  const conflict = session.githubEmailConflict;
  if (!conflict || conflict.expiresAt <= Date.now()) {
    redirect("/");
  }
  return <EmailConflictModal email={conflict.email} />;
}
