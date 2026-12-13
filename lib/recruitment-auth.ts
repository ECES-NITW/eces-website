import { env } from "cloudflare:workers";
import { base64url, createRemoteJWKSet, EncryptJWT, jwtDecrypt, jwtVerify } from "jose";
import { z } from "zod";
import {
  recruitmentCohort, recruitmentEmailError, recruitmentStudentDomain, rollFromInstituteEmail,
  recruitmentSections, sectionFromRecruitmentRoll, type RecruitmentSignInError,
} from "@/lib/recruitment-format";

export const recruitmentChallengeCookie = "__Host-eces-recruitment-challenge";
export const recruitmentSessionCookie = "__Host-eces-recruitment";
export const recruitmentChallengeSeconds = 10 * 60;
export const recruitmentSessionSeconds = 2 * 60 * 60;

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const challengeSchema = z.object({ state: z.string(), nonce: z.string(), verifier: z.string(), rollNumber: z.string() });

export function getRecruitmentAuthConfig() {
  const {
    RECRUITMENT_ORIGIN: origin, RECRUITMENT_GOOGLE_CLIENT_ID: clientId,
    RECRUITMENT_GOOGLE_CLIENT_SECRET: clientSecret, RECRUITMENT_COOKIE_KEY: encodedKey,
  } = env;
  if (!origin || !clientId || !clientSecret || !encodedKey || !/^[A-Za-z0-9_-]{43}$/.test(encodedKey)) return null;
  const key = base64url.decode(encodedKey);
  const hostedDomain = env.RECRUITMENT_GOOGLE_HOSTED_DOMAIN?.trim().toLowerCase() || recruitmentStudentDomain;
  let testAccounts: Partial<Record<string, typeof recruitmentSections[number] | "infer">> = {};
  if (origin === "https://site-updates-eces-website.georgeaaron005.workers.dev" && env.RECRUITMENT_PREVIEW_TEST_ACCOUNTS) {
    try {
      testAccounts = z.record(z.string(), z.enum([...recruitmentSections, "infer"]))
        .parse(JSON.parse(env.RECRUITMENT_PREVIEW_TEST_ACCOUNTS));
    } catch {
      console.error("Invalid recruitment preview test accounts configuration");
    }
  }
  return { origin, clientId, clientSecret, key, hostedDomain, testAccounts, callbackUrl: `${origin}/api/recruitment/verify` };
}

type AuthConfig = NonNullable<ReturnType<typeof getRecruitmentAuthConfig>>;

export function recruitmentCookie(name: string, value: string, lifetime: number) {
  return `${name}=${value}; Max-Age=${lifetime}; Path=/; Secure; HttpOnly; SameSite=Lax`;
}

function encryptRecruitmentCookie(config: AuthConfig, name: string, value: string | z.infer<typeof challengeSchema>, lifetime: number) {
  return new EncryptJWT({ value, cohort: recruitmentCohort })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuer(config.origin).setAudience(name).setIssuedAt().setExpirationTime(`${lifetime}s`)
    .encrypt(config.key);
}

async function readRecruitmentCookie(config: AuthConfig, headers: Pick<Headers, "get">, name: string) {
  const prefix = `${name}=`;
  const token = headers.get("cookie")?.split(";").map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))?.slice(prefix.length);
  if (!token) return null;

  try {
    const { payload } = await jwtDecrypt(token, config.key, {
      issuer: config.origin, audience: name, requiredClaims: ["exp"],
      keyManagementAlgorithms: ["dir"], contentEncryptionAlgorithms: ["A256GCM"],
    });
    return payload.cohort === recruitmentCohort ? payload.value : null;
  } catch {
    return null;
  }
}

function recruitmentIdentity(config: AuthConfig, email: string) {
  const rollNumber = rollFromInstituteEmail(email);
  const exception = Object.hasOwn(config.testAccounts, email) ? config.testAccounts[email] : undefined;
  if (!rollNumber || (!exception && recruitmentEmailError(email))) return null;
  const inferredSection = exception && exception !== "infer" ? exception : sectionFromRecruitmentRoll(rollNumber);
  return { email, rollNumber, inferredSection };
}

export async function getRecruitmentSession(config: AuthConfig, headers: Pick<Headers, "get">) {
  const email = await readRecruitmentCookie(config, headers, recruitmentSessionCookie);
  return typeof email === "string" ? recruitmentIdentity(config, email) : null;
}

export async function startRecruitmentSignIn(config: AuthConfig, rollNumber: string) {
  const challenge = {
    state: crypto.randomUUID(),
    nonce: crypto.randomUUID(),
    verifier: base64url.encode(crypto.getRandomValues(new Uint8Array(32))),
    rollNumber,
  };
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(challenge.verifier));
  const google = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  google.search = new URLSearchParams({
    client_id: config.clientId, redirect_uri: config.callbackUrl, response_type: "code", scope: "openid email",
    prompt: "select_account", hd: config.hostedDomain, state: challenge.state, nonce: challenge.nonce,
    code_challenge: base64url.encode(new Uint8Array(digest)), code_challenge_method: "S256",
  }).toString();

  const cookie = await encryptRecruitmentCookie(config, recruitmentChallengeCookie, challenge, recruitmentChallengeSeconds);
  const response = new Response(null, { status: 303, headers: {
    Location: google.href, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer",
  } });
  response.headers.append("Set-Cookie", recruitmentCookie(recruitmentChallengeCookie, cookie, recruitmentChallengeSeconds));
  response.headers.append("Set-Cookie", recruitmentCookie(recruitmentSessionCookie, "", 0));
  return response;
}

export async function completeRecruitmentSignIn(config: AuthConfig, request: Request): Promise<
  { email: string } | { error: RecruitmentSignInError }
> {
  const params = new URL(request.url).searchParams;
  const challenge = challengeSchema.safeParse(await readRecruitmentCookie(config, request.headers, recruitmentChallengeCookie));
  if (!challenge.success || params.get("state") !== challenge.data.state) return { error: "expired" };
  if (params.get("error") === "access_denied") return { error: "cancelled" };
  const code = params.get("code");
  if (!code) return { error: "unavailable" };

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code, grant_type: "authorization_code", code_verifier: challenge.data.verifier,
      client_id: config.clientId, client_secret: config.clientSecret, redirect_uri: config.callbackUrl,
    }),
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  });
  if (!tokenResponse.ok) return { error: "unavailable" };
  const { id_token } = await tokenResponse.json<{ id_token?: unknown }>();
  if (typeof id_token !== "string") return { error: "unavailable" };
  const { payload } = await jwtVerify(id_token, googleKeys, {
    audience: config.clientId,
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    algorithms: ["RS256"],
    requiredClaims: ["exp", "nonce"],
  });
  if (payload.nonce !== challenge.data.nonce) return { error: "expired" };
  if (payload.email_verified !== true || payload.hd !== config.hostedDomain || typeof payload.email !== "string") {
    return { error: "account" };
  }

  const email = payload.email.trim().toLowerCase();
  const identity = recruitmentIdentity(config, email);
  if (!identity) return { error: "ineligible" };
  if (challenge.data.rollNumber && challenge.data.rollNumber !== identity.rollNumber) {
    return { error: "differentAccount" };
  }
  return { email };
}

export async function returnToRecruitment(origin: string, result: { error: RecruitmentSignInError } | { config: AuthConfig; email: string }) {
  const location = new URL("/recruitment", origin);
  if ("error" in result) location.searchParams.set("signIn", result.error);
  const response = new Response(null, { status: 303, headers: {
    Location: location.href, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer",
  } });
  response.headers.append("Set-Cookie", recruitmentCookie(recruitmentChallengeCookie, "", 0));
  if ("email" in result) {
    const cookie = await encryptRecruitmentCookie(result.config, recruitmentSessionCookie, result.email, recruitmentSessionSeconds);
    response.headers.append("Set-Cookie", recruitmentCookie(recruitmentSessionCookie, cookie, recruitmentSessionSeconds));
  }
  return response;
}
