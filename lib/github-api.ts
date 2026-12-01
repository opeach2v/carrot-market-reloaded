import { z } from "zod";

const tokenSchema = z.object({ access_token: z.string().min(1) });
const profileSchema = z.object({
  id: z.number(),
  avatar_url: z.string(),
  login: z.string(),
});
const emailsSchema = z.array(
  z.object({ email: z.string(), primary: z.boolean(), verified: z.boolean() }),
);

export class GithubApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "GithubApiError";
  }
}

async function requestGithub<T>(
  url: string,
  options: RequestInit,
  schema: z.ZodType<T>,
  message: string,
  status = 502,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new GithubApiError(message, status);
  }
  if (!response.ok) {
    throw new GithubApiError(message, status);
  }
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new GithubApiError(message, status);
  }
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new GithubApiError(message, status);
  }
  return result.data;
}

export function getGithubAuthorizationUrl() {
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    scope: "read:user,user:email",
    allow_signup: "true",
  });
  return `https://github.com/login/oauth/authorize?${params}`;
}

export async function getGithubAccessToken(code: string) {
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    client_secret: process.env.GITHUB_CLIENT_SECRET!,
    code,
  });
  const { access_token } = await requestGithub(
    `https://github.com/login/oauth/access_token?${params}`,
    { method: "POST", headers: { Accept: "application/json" }, cache: "no-store" },
    tokenSchema,
    "깃헙 인증에 실패했습니다. 다시 로그인해 주세요.",
    400,
  );
  return access_token;
}

function githubHeaders(accessToken: string) {
  return {
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/vnd.github+json",
  };
}

export function getGithubProfile(accessToken: string) {
  return requestGithub(
    "https://api.github.com/user",
    { headers: githubHeaders(accessToken), cache: "no-cache" },
    profileSchema,
    "깃헙 프로필을 가져오지 못했습니다. 다시 로그인해 주세요.",
  );
}

export async function getGithubPrimaryEmail(accessToken: string) {
  const emails = await requestGithub(
    "https://api.github.com/user/emails",
    { headers: githubHeaders(accessToken), cache: "no-store" },
    emailsSchema,
    "깃헙 이메일을 가져오지 못했습니다. 다시 로그인해 주세요.",
  );
  return emails.find((email) => email.primary && email.verified)
    ?.email.trim().toLowerCase() ?? null;
}
