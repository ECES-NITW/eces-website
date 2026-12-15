import { getRecruitmentAuthConfig, returnToRecruitment, startRecruitmentSignIn } from "@/lib/recruitment-auth";
import { getRecruitmentSettings } from "@/lib/recruitment";
import { isRecruitmentOpen } from "@/lib/recruitment-format";

export async function POST(request: Request) {
  const config = getRecruitmentAuthConfig();
  const origin = new URL(request.url).origin;
  if (!config || origin !== config.origin) return returnToRecruitment(origin, { error: "unavailable" });
  if (request.headers.get("origin") !== config.origin) return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length")) > 128) return new Response(null, { status: 413 });

  try {
    const settings = await getRecruitmentSettings();
    if (!isRecruitmentOpen(settings)) return Response.redirect(`${config.origin}/recruitment`, 303);

    const body = await request.text();
    if (body.length > 128) return new Response(null, { status: 413 });
    const rollNumber = new URLSearchParams(body).get("rollNumber") ?? "";
    if (rollNumber && !/^\d{2}[A-Z]{3}\d[A-Z]\d{2}$/.test(rollNumber)) return new Response(null, { status: 400 });
    return await startRecruitmentSignIn(config, rollNumber);
  } catch {
    return returnToRecruitment(config.origin, { error: "unavailable" });
  }
}
