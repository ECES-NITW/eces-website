import { z } from "zod";
import {
  encryptRecruitmentCookie, getRecruitmentAuthConfig, readRecruitmentCookie, recruitmentChallengeCookie,
  recruitmentChallengeSeconds, recruitmentCookie, recruitmentSessionCookie, recruitmentSessionSeconds,
  verifyRecruitmentGoogleToken,
} from "@/lib/recruitment-auth";
import { getRecruitmentSettings, hasRecruitmentApplication, readRecruitmentBody } from "@/lib/recruitment";
import { isRecruitmentOpen } from "@/lib/recruitment-format";

const verificationInput = z.object({ credential: z.string().min(1), rollNumber: z.string().optional() });

function json(body: object, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request) {
  const config = getRecruitmentAuthConfig();
  if (!config || new URL(request.url).origin !== config.origin) {
    return json({ error: "Google sign-in is temporarily unavailable." }, 503);
  }
  const nonce = crypto.randomUUID();
  const token = await encryptRecruitmentCookie(config, recruitmentChallengeCookie, nonce, recruitmentChallengeSeconds);
  const response = json({ nonce });
  response.headers.append("Set-Cookie", recruitmentCookie(recruitmentChallengeCookie, token, recruitmentChallengeSeconds));
  return response;
}

export async function POST(request: Request) {
  const config = getRecruitmentAuthConfig();
  if (!config) return json({ error: "Google sign-in is temporarily unavailable." }, 503);
  if (request.headers.get("origin") !== config.origin || new URL(request.url).origin !== config.origin) {
    return json({ error: "Open the ECES recruitment page to sign in." }, 403);
  }
  const nonce = await readRecruitmentCookie(config, request.headers, recruitmentChallengeCookie);
  if (!nonce) return json({ error: "This sign-in has expired. Try again." }, 401);
  const body = await readRecruitmentBody(request, 16_384, "sign-in request");
  if (body instanceof Response) return body;
  const input = verificationInput.safeParse(body);
  if (!input.success) return json({ error: "Couldn’t read this sign-in request." }, 400);

  const verified = await verifyRecruitmentGoogleToken(config, input.data.credential, nonce).catch(() => ({
    error: "We couldn’t verify your Google sign-in. Try again.",
  }));
  if ("error" in verified) return json({ error: verified.error }, 403);
  if (input.data.rollNumber && input.data.rollNumber !== verified.rollNumber) {
    return json({ error: "Sign in with the same institute account to keep your answers." }, 403);
  }

  try {
    if (!isRecruitmentOpen(await getRecruitmentSettings())) return json({ error: "Applications are closed." }, 409);
    const alreadySubmitted = await hasRecruitmentApplication(verified.rollNumber);
    const token = await encryptRecruitmentCookie(config, recruitmentSessionCookie, verified.email, recruitmentSessionSeconds);
    const response = json({ ...verified, alreadySubmitted });
    response.headers.append("Set-Cookie", recruitmentCookie(recruitmentChallengeCookie, "", 0));
    response.headers.append("Set-Cookie", recruitmentCookie(recruitmentSessionCookie, token, recruitmentSessionSeconds));
    return response;
  } catch (error) {
    console.error("Recruitment verification unavailable", error);
    return json({ error: "We couldn’t verify your application status. Try again shortly." }, 503);
  }
}
