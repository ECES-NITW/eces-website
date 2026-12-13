import { env } from "cloudflare:workers";
import { base64url, createRemoteJWKSet, EncryptJWT, jwtDecrypt, jwtVerify } from "jose";
import { recruitmentCohort, recruitmentEmailError, recruitmentStudentDomain, rollFromInstituteEmail } from "@/lib/recruitment-format";

export const recruitmentChallengeCookie = "__Host-eces-recruitment-challenge";
export const recruitmentSessionCookie = "__Host-eces-recruitment";
export const recruitmentChallengeSeconds = 10 * 60;
export const recruitmentSessionSeconds = 2 * 60 * 60;

const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export function getRecruitmentAuthConfig() {
  const { RECRUITMENT_ORIGIN: origin, RECRUITMENT_GOOGLE_CLIENT_ID: clientId, RECRUITMENT_COOKIE_KEY: encodedKey } = env;
  if (!origin || !clientId || !encodedKey || !/^[A-Za-z0-9_-]{43}$/.test(encodedKey)) return null;
  const key = base64url.decode(encodedKey);
  const hostedDomain = env.RECRUITMENT_GOOGLE_HOSTED_DOMAIN?.trim().toLowerCase() || recruitmentStudentDomain;
  return { origin, clientId, key, hostedDomain };
}

type AuthConfig = NonNullable<ReturnType<typeof getRecruitmentAuthConfig>>;

export function recruitmentCookie(name: string, value: string, lifetime: number) {
  return `${name}=${value}; Max-Age=${lifetime}; Path=/; Secure; HttpOnly; SameSite=Lax`;
}

export function encryptRecruitmentCookie(config: AuthConfig, name: string, value: string, lifetime: number) {
  return new EncryptJWT({ value, cohort: recruitmentCohort })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuer(config.origin).setAudience(name).setIssuedAt().setExpirationTime(`${lifetime}s`)
    .encrypt(config.key);
}

export async function readRecruitmentCookie(config: AuthConfig, headers: Pick<Headers, "get">, name: string) {
  const prefix = `${name}=`;
  const token = headers.get("cookie")?.split(";").map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(prefix))?.slice(prefix.length);
  if (!token) return null;

  try {
    const { payload } = await jwtDecrypt(token, config.key, {
      issuer: config.origin, audience: name, requiredClaims: ["exp"],
      keyManagementAlgorithms: ["dir"], contentEncryptionAlgorithms: ["A256GCM"],
    });
    return payload.cohort === recruitmentCohort && typeof payload.value === "string" ? payload.value : null;
  } catch {
    return null;
  }
}

export async function getRecruitmentSession(config: AuthConfig, headers: Pick<Headers, "get">) {
  const email = await readRecruitmentCookie(config, headers, recruitmentSessionCookie);
  return email && !recruitmentEmailError(email) ? { email, rollNumber: rollFromInstituteEmail(email) } : null;
}

export async function verifyRecruitmentGoogleToken(config: AuthConfig, credential: string, nonce: string) {
  const { payload } = await jwtVerify(credential, googleKeys, {
    audience: config.clientId,
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    algorithms: ["RS256"],
    requiredClaims: ["exp", "nonce"],
  });
  if (payload.nonce !== nonce) return { error: "This sign-in has expired. Try again." };
  if (payload.email_verified !== true || payload.hd !== config.hostedDomain || typeof payload.email !== "string") {
    return { error: "Choose your NITW student Google account and try again." };
  }

  const email = payload.email.trim().toLowerCase();
  const error = recruitmentEmailError(email);
  if (error) return { error };
  return { email, rollNumber: rollFromInstituteEmail(email) };
}
