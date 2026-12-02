import { getGithubAuthorizationUrl } from "@/lib/github-api";
import { redirect } from "next/navigation";

export function GET() {
  return redirect(getGithubAuthorizationUrl());
}
