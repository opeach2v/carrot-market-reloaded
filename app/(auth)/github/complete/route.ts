import { completeGithubLogin } from "@/lib/github";
import { GithubApiError } from "@/lib/github-api";
import { notFound } from "next/navigation";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (!code) {
    return notFound();
  }

  try {
    return await completeGithubLogin(code);
  } catch (error) {
    if (error instanceof GithubApiError) {
      return new Response(error.message, { status: error.status });
    }
    throw error;
  }
}
