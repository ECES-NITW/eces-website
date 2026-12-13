import { completeRecruitmentSignIn, getRecruitmentAuthConfig, returnToRecruitment } from "@/lib/recruitment-auth";

export async function GET(request: Request) {
  const config = getRecruitmentAuthConfig();
  const origin = new URL(request.url).origin;
  if (!config || origin !== config.origin) return returnToRecruitment(origin, { error: "unavailable" });

  const result = await completeRecruitmentSignIn(config, request).catch(() => ({ error: "unavailable" } as const));
  return returnToRecruitment(origin, "error" in result ? result : { config, email: result.email });
}
